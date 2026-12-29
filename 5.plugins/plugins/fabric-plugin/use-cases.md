---
title: "Fabric Plugin: Use Cases"
---

# Fabric Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the operations involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

The Fabric plugin has no node types, so every fragment maps an operation onto a node's `dell.interfaces.lifecycle`. All fragments share one SSH connection, defined once with a YAML anchor:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:fabric-plugin?version=>=3.4.5.2,<4.0.0.0

dsl_definitions:
  ssh: &ssh
    host_string: 192.0.2.21
    user: ubuntu
    key: { get_secret: linux_ssh_private_key }
```

Every fragment passes `fabric_env`. Keep it even when you rely on the fallback to the containing compute host: pass at least `fabric_env: {}`, because the operation fails if the input is missing.

| # | Use case | Operations |
|---|---|---|
| 1 | [Bootstrap a new VM with a script](#1-bootstrap-a-new-vm-with-a-script) | `run_script` |
| 2 | [Run a short command sequence with sudo](#2-run-a-short-command-sequence-with-sudo) | `run_commands` |
| 3 | [Reusable node type with Fabric lifecycle operations](#3-reusable-node-type-with-fabric-lifecycle-operations) | `run_script`, `run_task`, `run_commands` |
| 4 | [Render configuration files and report values back](#4-render-configuration-files-and-report-values-back) | `run_script` with `ctx` |
| 5 | [Python task with the SSH connection](#5-python-task-with-the-ssh-connection) | `run_task` |
| 6 | [Reach a host through the platform proxy](#6-reach-a-host-through-the-platform-proxy) | any, with `proxy_settings` |

---

## 1. Bootstrap a new VM with a script

**Goal:** As soon as an infrastructure plugin has created a VM, run a bootstrap script on it as root: install packages, set the hostname, register with a service.

**Flow:**
1. The [vSphere](../vsphere-plugin/content.md) plugin creates the VM and waits for its IP address.
2. A `dell.nodes.Root` node depends on the VM, and maps `run_script` to its `create` step.
3. The plugin uploads `scripts/bootstrap.sh` and runs it with `sudo`, exporting `process.env`.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> VS[vSphere plugin]
        O --> F[Fabric plugin<br/>run_script]
        F -.->|depends_on| VS
    end
    U -->|deploy| O
    VS -->|create VM| VM[New VM]
    VS -.->|ip attribute| F
    F -->|SSH: upload and<br/>run bootstrap.sh| VM
```

```yaml
node_templates:
  app_vm:
    type: dell.nodes.vsphere.Server
    properties:
      wait_ip: true
      # connection_config, server, networking: see the vSphere plugin

  bootstrap:
    type: dell.nodes.Root
    interfaces:
      dell.interfaces.lifecycle:
        create:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_script
          inputs:
            script_path: scripts/bootstrap.sh
            use_sudo: true
            process:
              env:
                APP_ENV: production
                NTP_SERVER: 192.0.2.123
            fabric_env:
              host_string: { get_attribute: [app_vm, ip] }
              user: ubuntu
              key: { get_secret: linux_ssh_private_key }
    relationships:
      - type: dell.relationships.depends_on
        target: app_vm
```

**Outputs:** none by default. The script output is in the execution log. Use `ctx instance runtime-properties` in the script to publish values (see use case 4).

**Watch for:**
- The VM may report an IP address before SSH is ready. Make the first step tolerant, or let the orchestrator retry the operation.
- With `use_sudo: true`, the script runs through `sudo` in a `bash` login shell. If `sudo` asks for a password, set `fabric_env.sudo_password` from a secret.
- The uploaded script stays in the host's temporary directory under `nativeedge-ctx`.
- Write the script so that it is safe to run twice.

---

## 2. Run a short command sequence with sudo

**Goal:** Apply a few one-line changes, such as firewall rules or a service restart, without writing a script file.

**Flow:**
1. `run_commands` opens one SSH connection.
2. Each command runs in its own shell with a pseudo-terminal, through `sudo` when `use_sudo` is `true`.
3. The first failing command stops the operation.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> F[Fabric plugin<br/>run_commands]
        S[Secrets] -.->|SSH key,<br/>sudo password| F
    end
    U -->|deploy| O
    F -->|1 ufw allow 443<br/>2 ufw reload<br/>3 systemctl restart| H[Target host]
```

```yaml
node_templates:
  firewall:
    type: dell.nodes.Root
    interfaces:
      dell.interfaces.lifecycle:
        start:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_commands
          inputs:
            commands:
              - ufw allow 443/tcp
              - ufw reload
              - systemctl restart nginx
            use_sudo: true
            hide_output: [stdout]
            non_recoverable_error_exit_codes: [127]
            fabric_env:
              <<: *ssh
              sudo_password: { get_secret: linux_sudo_password }
```

**Outputs:** none. stderr stays in the execution log because only stdout is hidden.

**Watch for:**
- Each command is logged at info level before it runs. Keep secrets out of command text.
- `cd` and `export` do not carry over between commands. Chain with `&&` when one depends on another.
- Do not combine `fabric_env.shell_env` with `use_sudo: true` here. Use `run_script` with `process.env` instead.
- `hide_output` must be a list, for example `[stdout]` or `[both]`.
- Exit code 127 (command not found) is listed so that a typo fails at once rather than being retried.

---

## 3. Reusable node type with Fabric lifecycle operations

**Goal:** Package host setup, start and cleanup steps as one reusable node type, so each node template only supplies the host and credentials.

**Flow:**
1. Declare a node type in the blueprint with properties for the host, user and key.
2. Map `run_script` to `create`, `run_task` to `start` and `run_commands` to `delete`. The inputs read the properties with `get_property`.
3. Each node template of that type configures one host. Uninstall runs the cleanup command.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> T[Custom node type<br/>example.nodes.AppHost]
        T -->|create| C[run_script<br/>install.sh]
        T -->|start| S[run_task<br/>start_service]
        T -->|delete| D[run_commands<br/>cleanup]
    end
    U -->|install / uninstall| O
    C -->|SSH| H[Target host]
    S -->|SSH| H
    D -->|SSH| H
```

```yaml
node_types:
  example.nodes.AppHost:
    derived_from: dell.nodes.Root
    properties:
      host_ip: { type: string }
      user: { type: string, default: ubuntu }
      key: { type: string }
    interfaces:
      dell.interfaces.lifecycle:
        create:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_script
          inputs:
            script_path: { default: scripts/install.sh }
            use_sudo: { default: true }
            fabric_env:
              default: &app_env
                host_string: { get_property: [SELF, host_ip] }
                user: { get_property: [SELF, user] }
                key: { get_property: [SELF, key] }
        start:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_task
          inputs:
            tasks_file: { default: scripts/tasks.py }
            task_name: { default: start_service }
            fabric_env: { default: *app_env }
        delete:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_commands
          inputs:
            commands: { default: ['sudo rm -rf /opt/app'] }
            fabric_env: { default: *app_env }

node_templates:
  app01:
    type: example.nodes.AppHost
    properties:
      host_ip: 192.0.2.21
      key: { get_secret: linux_ssh_private_key }
```

**Outputs:** whatever the scripts and tasks publish. The plugin adds none.

**Watch for:**
- The orchestrator runs only the lifecycle steps you map. There is no automatic undo. Map a cleanup to `delete` if uninstall should remove anything.
- Each operation opens its own SSH connection.
- If you prefer the [Ansible](../ansible-plugin/content.md) plugin for the heavy configuration, keep Fabric for the small steps around it.

---

## 4. Render configuration files and report values back

**Goal:** Generate a configuration file from a blueprint template with deployment values, install it on the host, and publish a value from the host back to the deployment.

**Flow:**
1. `run_script` uploads the script and opens a reverse SSH tunnel for `ctx` calls.
2. The script calls `ctx download-resource-and-render` to render `templates/app.conf.j2` on the orchestrator and copy it to the host.
3. The script calls `ctx instance runtime-properties` to store a value on the node instance.
4. Blueprint `outputs` or later nodes read the value with `get_attribute`.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> F[Fabric plugin<br/>run_script + ctx proxy]
        B[Blueprint<br/>templates/app.conf.j2] -.-> F
        RP[Node instance<br/>runtime properties] 
        F -->|set app_version| RP
    end
    U -->|deploy| O
    F -->|reverse SSH tunnel| H[Target host<br/>configure.sh]
    H -->|ctx calls| F
    F -->|rendered app.conf| H
```

```yaml
node_templates:
  app_config:
    type: dell.nodes.Root
    interfaces:
      dell.interfaces.lifecycle:
        configure:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_script
          inputs:
            script_path: scripts/configure.sh
            use_sudo: true
            fabric_env: *ssh

outputs:
  app_version:
    value: { get_attribute: [app_config, app_version] }
```

`scripts/configure.sh`:

```bash
#!/bin/bash
set -e
ctx logger info "Rendering configuration"
ctx download-resource-and-render templates/app.conf.j2 /etc/app/app.conf '{"port": 8080}'
systemctl restart app
ctx instance runtime-properties app_version "$(app --version)"
```

**Outputs:** `app_version`, set by the script. Any runtime property the script sets is readable with `get_attribute`.

**Watch for:**
- `ctx` calls need `python` or `python3` on the host.
- `ctx abort-operation "<message>"` fails the operation with your message. Use it for clear failure reasons. `ctx returns <value>` sets the operation result and `ctx retry-operation "<message>"` asks for a retry. A script can call only one of these three, once.
- Rendering happens on the orchestrator. Only the rendered file is copied to the host.

---

## 5. Python task with the SSH connection

**Goal:** Use Python logic to decide what to run on the host, for example checking a version before upgrading, and return the result to the operation.

**Flow:**
1. `run_task` loads `scripts/tasks.py` from the blueprint on the orchestrator.
2. A function decorated with Fabric `@task` receives the open connection as its first argument, and `task_properties` as keyword arguments.
3. Calls such as `connection.run()` and `connection.sudo()` act on the host. Everything else runs on the orchestrator.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> F[Fabric plugin<br/>run_task]
        T[tasks.py<br/>runs on orchestrator] --> F
    end
    U -->|deploy| O
    F -->|connection.run<br/>connection.sudo| H[Target host]
```

```yaml
node_templates:
  agent_upgrade:
    type: dell.nodes.Root
    interfaces:
      dell.interfaces.lifecycle:
        start:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_task
          inputs:
            tasks_file: scripts/tasks.py
            task_name: upgrade_agent
            task_properties:
              wanted_version: '2.4.1'
            fabric_env: *ssh
```

`scripts/tasks.py`:

```python
from fabric2 import task


@task
def upgrade_agent(connection, wanted_version):
    current = connection.run('agent --version', hide=True).stdout.strip()
    if current != wanted_version:
        connection.sudo(f'/opt/agent/upgrade.sh {wanted_version}')
    return current
```

**Outputs:** the function's return value is the operation result.

**Watch for:**
- Without `@task`, the function is called **without** the connection.
- The task file runs with the plugin's Python on the orchestrator. Import only what that environment provides.
- `run_module_task` is similar but calls an existing module function by name. A function such as `os.system` then runs on the orchestrator, not on the host.
- `hide_output` is ignored for `run_task`. Use `hide=True` on individual calls instead.

---

## 6. Reach a host through the platform proxy

**Goal:** Run commands or scripts on a host that the orchestrator cannot reach directly, such as an onboarded edge or vCenter-hosted VM.

**Flow:**
1. Set `proxy_settings` on the operation.
2. The plugin resolves the proxy for the target and opens the SSH session through a SOCKS5 socket.
3. The operation runs as usual.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> F[Fabric plugin]
        F -->|resolve proxy for target| PX[Platform proxy<br/>service]
    end
    U -->|deploy| O
    F -->|SSH over SOCKS5| PX
    PX --> H[Remote host<br/>192.0.2.40]
```

```yaml
node_templates:
  remote_fix:
    type: dell.nodes.Root
    interfaces:
      dell.interfaces.lifecycle:
        start:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_commands
          inputs:
            commands:
              - uptime
            proxy_settings:
              disable: false
              interface_type: OOB
              enable_socks5: true
              auto_resolve: false
              target_id: { get_input: target_deployment_id }
            fabric_env:
              <<: *ssh
              host_string: 192.0.2.40
```

**Outputs:** none.

**Watch for:**
- The plugin passes `proxy_settings` to the platform SDK's proxy resolver, which is not part of the plugin source. The keys shown follow the platform's common proxy settings. Check the SDK documentation for your platform version for their exact meaning and defaults.
- With `auto_resolve: false`, set `target_id` for an onboarded target, or `oxy_id` for an unmanaged endpoint.
- When `proxy_settings` is omitted, the plugin passes `{auto_resolve: true}`. Set `disable: true` to force a direct connection.
- Raise `fabric_env.connect_timeout` (default 10 seconds) for slow proxied links.
