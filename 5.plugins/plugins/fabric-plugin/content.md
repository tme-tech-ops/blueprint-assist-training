---
title: "Fabric Plugin"
---

# Fabric Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Fabric plugin runs shell commands, scripts and Python tasks on a remote host over SSH. It is built on the Fabric 2 and Paramiko libraries. It does not define node types. Instead, you map one of its four operations onto a lifecycle operation of any node in your blueprint, for example `create` or `start` of a `dell.nodes.Root` node. When the orchestrator runs that lifecycle step, the plugin opens an SSH connection, runs the work, and returns.

| Item | Value |
|---|---|
| Package name | `fabric-plugin` |
| Version documented | **3.4.5.2** |
| Executor | `central_deployment_agent` (the SSH client runs on the orchestrator) |
| Targets | Any host with an SSH server. The plugin publishes no support matrix. `run_script` also needs `bash` on the host, and Python for `ctx` calls from the script |
| Library pins | `fabric2==2.5.0`, `paramiko>=2.7`, `PySocks>=1.7.1` |
| Connection | SSH with a key or password, direct or through a platform proxy (SOCKS5) |
| Node types | None. Used through operation mappings |
| Operations | 4: `run_commands`, `run_script`, `run_task`, `run_module_task` |
| Day-2 workflows | None of its own |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

> The generated reference pages say "no node types" and "no operations" because the plugin's definition declares none. The operation inputs that you pass instead are documented on this page.

---

## When to use this plugin

Use the Fabric plugin for **small, direct actions on a host** that already exists:

- Run a bootstrap script on a VM created by the [vSphere](../vsphere-plugin/content.md) or [Terraform](../terraform-plugin/content.md) plugin: install packages, register the host, open firewall ports.
- Run a short list of shell commands with or without `sudo`.
- Copy files from the blueprint to the host, rendering templates on the way.
- Let a script report values back to the deployment as runtime properties.
- Add SSH-based steps to the lifecycle of a node created by another plugin, such as a cleanup command in `delete`.

For multi-host configuration, reusable roles, idempotent modules or drift detection, use the [Ansible](../ansible-plugin/content.md) plugin. See [Fabric vs Ansible](#fabric-vs-ansible-which-to-use).

---

## How it works

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] -->|lifecycle step mapped<br/>to a Fabric operation| F[Fabric plugin]
        S[Secrets] -.->|key or password| O
        B[Blueprint resources<br/>scripts · templates · tasks.py] -.-> F
    end
    U -->|deploy blueprint| O
    F -->|SSH, direct or SOCKS5| H[Target host]
    H -.->|ctx calls over a<br/>reverse SSH tunnel| F
```

### The operation-mapping model

The plugin adds no types to the blueprint. You reference its operations by their full implementation name in a node's `interfaces` block, and pass the connection and the work as operation `inputs`:

```yaml
node_templates:
  open_ports:
    type: dell.nodes.Root
    interfaces:
      dell.interfaces.lifecycle:
        start:
          executor: central_deployment_agent
          implementation: fabric.fabric_plugin.tasks.run_commands
          inputs:
            commands:
              - ufw allow 443/tcp
            use_sudo: true
            fabric_env:
              host_string: 192.0.2.21
              user: ubuntu
              key: { get_secret: linux_ssh_private_key }
```

You can map different operations to different lifecycle steps of the same node, for example a script in `create`, a task in `start` and a cleanup command in `delete`. To reuse the same mapping, declare your own node type in the blueprint with properties for the host and credentials, and point the inputs at them with `get_property: [SELF, ...]`. See [use case 3](use-cases.md#3-reusable-node-type-with-fabric-lifecycle-operations).

### The four operations

| Implementation | Runs | Where the code runs |
|---|---|---|
| `fabric.fabric_plugin.tasks.run_commands` | A list of shell commands, one after another | On the target host |
| `fabric.fabric_plugin.tasks.run_script` | A script from the blueprint, uploaded to the host, with `ctx` access back to the orchestrator | On the target host |
| `fabric.fabric_plugin.tasks.run_task` | A Python function from a `.py` file in the blueprint. A Fabric `@task` function receives the SSH connection as its first argument | On the orchestrator. Calls such as `connection.run(...)` act on the host |
| `fabric.fabric_plugin.tasks.run_module_task` | A function from a Python module available to the plugin, named in dot notation (for example `os.system`) | On the orchestrator |

`run_task` loads the task file with Python `exec` in the plugin's environment on the orchestrator, so every module it imports must be installed there.

### What `run_script` does

1. Reads the script from the blueprint and converts CRLF line endings to LF. The code also has a download path for `http` and `https` URLs, but it is broken in this release (see [Limitations](#limitations-and-what-the-plugin-does-not-do)). Bundle the script in the blueprint.
2. Opens the SSH connection and finds a remote work directory: `process.base_dir` if set, otherwise the platform's execution temp directory on the host if that environment variable is set, otherwise the host's temporary directory. A `nativeedge-ctx` subdirectory is used in each case.
3. Uploads the script, a small `ctx` client (`proxy_client`, a `ctx` wrapper, and the helper files `dell.py` and `nativeedge.py`), and an environment file that exports `process.env`.
4. Starts a `ctx` proxy on the orchestrator and forwards it to the host over a reverse SSH tunnel.
5. Runs the script in `process.cwd` (default: the remote work directory), with `command_prefix` and `args` if set. With `use_sudo: true`, it runs through `sudo` in a `bash` login shell.
6. Logs stdout and stderr, then returns the value the script set with `ctx returns`, asks the orchestrator to retry if the script called `ctx retry-operation`, or fails if the script called `ctx abort-operation`.

Inside the script, `ctx` commands talk to the orchestrator. The `ctx` command-line client comes from the Dell Automation Platform SDK. The plugin only uploads it and runs the proxy it talks to, and adds its own handling for the download, return, retry and abort calls:

| Command | Effect |
|---|---|
| `ctx logger info "message"` | Writes to the execution log |
| `ctx download-resource <blueprint path> <remote path>` | Copies a blueprint file to the host |
| `ctx download-resource-and-render <template> <remote path> '<json variables>'` | Renders a template and copies the result to the host |
| `ctx instance runtime-properties <key> <value>` | Sets a runtime property on the node instance |
| `ctx returns <value>` | Sets the operation result |
| `ctx retry-operation "<message>"` | Asks the orchestrator to retry the operation |
| `ctx abort-operation "<message>"` | Fails the operation with that message |

A script can call only one of `returns`, `retry-operation` and `abort-operation`, and only once. A second call fails the operation with "ctx may only abort or return once".

---

## Capabilities

| Capability | Operations | How |
|---|---|---|
| Key authentication | All | `fabric_env.key` with the key content (RSA, ECDSA or Ed25519), or `key_filename` with a path on the orchestrator |
| Password authentication | All | `fabric_env.password` |
| Privilege escalation | `run_commands`, `run_script` | `use_sudo: true`. The sudo password comes from `sudo_password` or `sudo.password` |
| Environment variables | `run_commands`, `run_script` | `fabric_env.shell_env` for commands, `process.env` for scripts |
| Script arguments and interpreter | `run_script` | `process.args`, `process.command_prefix` (for example `python3`) |
| Operation inputs as variables | `run_script` | Operation inputs other than `script_path`, `fabric_env`, `process`, `use_sudo` and `proxy_settings` are exported to the script as environment variables. This includes `hide_output` and `non_recoverable_error_exit_codes` when set. Dicts and lists are passed as JSON. The plugin also sets `PATH`, `PYTHONPATH`, `PYTHONBIN` and two variables that hold the `ctx` proxy socket URL |
| Python tasks with the connection | `run_task` | `tasks_file`, `task_name`, `task_properties` |
| Output masking | `run_commands`, `run_script` | `hide_output` |
| Treat some exit codes as fatal | All | `non_recoverable_error_exit_codes` |
| Proxy | All | `proxy_settings`, resolved by the platform SDK. When a proxy URL is returned, the SSH session goes through a SOCKS5 socket |
| Fallback to the host node | All | If `fabric_env` is present but has no host or user, the plugin uses the IP of the compute host that contains the node and the agent user and key from the platform. `fabric_env` itself must always be passed, at least as `{}` |

---

## Inputs at a glance

These are **operation inputs**, sourced from the plugin code. Pass them under `inputs:` of the mapped operation.

### Per operation

| Input | Used by | Required | Default | Notes |
|---|---|---|---|---|
| `commands` | `run_commands` | yes | | List of shell commands, run in order |
| `script_path` | `run_script` | yes | | Path relative to the blueprint. `http` / `https` URLs do not work in this release. See [Limitations](#limitations-and-what-the-plugin-does-not-do) |
| `process` | `run_script` | no | `{}` | See [`process`](#process) |
| `tasks_file` | `run_task` | yes | | Python file relative to the blueprint |
| `task_name` | `run_task` | yes | | Function in `tasks_file` |
| `task_mapping` | `run_module_task` | yes | | Dot-notation function path, for example `os.system` |
| `task_properties` | `run_task`, `run_module_task` | no | `{}` | Keyword arguments passed to the function |
| `fabric_env` | All | yes | | Connection settings. Always pass it, at least as `{}`. If it is omitted, the operation fails with an `AttributeError`. See [`fabric_env`](#fabric_env) |
| `use_sudo` | `run_commands`, `run_script` | no | `false` | Run with `sudo` |
| `hide_output` | `run_commands`, `run_script` | no | nothing hidden | A **list** of: `stdout`, `stderr`, `both`, `everything`, or the legacy `status`, `aborts`, `warnings`, `running`, `user` (each hides stdout) |
| `proxy_settings` | All | no | `{auto_resolve: true}` | See [`proxy_settings`](#proxy_settings) |
| `non_recoverable_error_exit_codes` | All | no | `[]` | Exit codes that fail the operation without retries |

### `fabric_env`

| Key | Default | Notes |
|---|---|---|
| `host_string` or `host` | host IP of the containing compute node | Target address. `host` wins if both are set |
| `user` | agent user of the containing compute node | SSH user |
| `key` | | Private key **content**. Read it with `get_secret` |
| `key_filename` | | Path to a key file on the orchestrator. `~` is expanded |
| `password` | | SSH password. Read it with `get_secret` |
| `port` | `22` | SSH port |
| `connect_timeout` | `10` | Seconds |
| `command_timeout` | none | Seconds per command |
| `always_use_pty` | `false` | Allocate a pseudo-terminal |
| `warn_only` | `false` | Fabric 1 style option, converted to the Fabric 2 configuration |
| `sudo_password` | | Password for `sudo` prompts |
| `sudo` | `{}` | Nested `user`, `password`, `prompt` |
| `sudo_prompt` | `[sudo] password: ` | Expected sudo prompt |
| `shell_env` | `{}` | Variables exported before each command of `run_commands` |
| `connect_kwargs` | `{}` | Passed to Paramiko. `connect_kwargs.pkey` holds private key **content** and takes precedence over `key` |
| `timeout` | `10` | Fabric 1 style option, converted to the Fabric 2 configuration |
| `use_ssh_config` | `false` | Fabric 1 style option |
| `ssh_config_path` | none | Fabric 1 style option |
| `no_agent` | `false` | Fabric 1 style option |
| `forward_agent` | none | Fabric 1 style option |
| `gateway` | none | Fabric 1 style option |
| `run`, `timeouts` | `{}` | Passed through to the Fabric 2 configuration, like `sudo` |

Authentication is chosen in this order: `connect_kwargs.pkey`, `key`, `key_filename`, `password`, then the platform agent key. If none is available, the operation fails.

### `process`

| Key | Default | Notes |
|---|---|---|
| `env` | `{}` | Variables exported for the script |
| `args` | `[]` | Arguments appended to the script command |
| `command_prefix` | | Interpreter or wrapper, for example `bash` or `python3` |
| `cwd` | remote work directory | Working directory on the host |
| `base_dir` | platform execution temp directory if set on the host, otherwise the host temporary directory | Where the script and `ctx` helpers are uploaded. A `nativeedge-ctx` subdirectory is used |
| `ctx_server_port` | automatic | Port of the `ctx` proxy on the orchestrator side |

### `proxy_settings`

The plugin passes `proxy_settings` to the platform SDK's proxy resolver and uses the host, port and proxy URL it returns. When `proxy_settings` is omitted, the plugin passes `{auto_resolve: true}`. The resolver is not part of the plugin source, so the keys and defaults below follow the platform's common proxy settings and are not verified against this plugin release. Check the SDK documentation for your platform version before relying on a default.

| Key | Notes |
|---|---|
| `disable` | `true` connects directly. The plugin changelog says the platform default became `true` in 3.2.0.0 |
| `interface_type` | `OOB` or the in-band interface |
| `enable_socks5` | SOCKS5 tunnelling |
| `auto_resolve` | Resolve the proxy automatically for onboarded assets. Set by the plugin when `proxy_settings` is omitted |
| `target_id` | Deployment ID of an onboarded target, when `auto_resolve` is `false` |
| `oxy_id` | Proxy server ID, for unmanaged endpoints |

## Outputs at a glance

The plugin writes **no runtime properties** of its own (see [Outputs](outputs.md)). To get data back into the deployment:

| Method | Operation | Result |
|---|---|---|
| `ctx instance runtime-properties <key> <value>` in the script | `run_script` | Runtime property on the node instance that ran the operation. Read it with `get_attribute` |
| `ctx returns <value>` in the script | `run_script` | Returned as the operation result |
| Return value of the function | `run_task`, `run_module_task` | Returned as the operation result |
| stdout and stderr | `run_commands`, `run_script` | Execution log, with `<out> ` and `<err> ` prefixes, unless hidden with `hide_output` |

---

## Fabric vs Ansible: which to use

| Question | Fabric plugin | [Ansible plugin](../ansible-plugin/content.md) |
|---|---|---|
| What you write | Shell commands, a script, or a Python Fabric task | Playbooks, roles, collections |
| Blueprint model | No node types. Operations mapped onto any node's lifecycle | Dedicated node types (`Executor`, `VirtualEnvironment`) |
| Targets per run | One host per operation | Many hosts and groups from one inventory |
| Idempotence | Your script must handle it | Comes from Ansible modules |
| Drift detection | No | Yes, through stored facts and `facts_mapping` |
| Re-run on day 2 | Only by mapping the operation to a lifecycle or custom workflow | `reload_ansible_playbook`, `update` |
| Setup cost | None beyond SSH access | A Python venv with Ansible on the orchestrator |
| Script feedback | `ctx` commands from the script: runtime properties, abort, rendered files | Facts and JSON output |
| Typical use | Bootstrap steps, quick fixes, one-off commands | Full OS and application configuration, fleet changes |

---

## Limitations and what the plugin does not do

**Scope**
- No node types, no runtime properties, no drift detection and no day-2 workflows. Each operation runs once when its lifecycle step runs.
- One host per operation. For several hosts, use several nodes, or the [Ansible](../ansible-plugin/content.md) plugin.
- `run_task` and `run_module_task` run Python **on the orchestrator**. With `run_module_task`, a function such as `os.system` runs a command on the orchestrator, not on the target host. Only calls made on the connection object reach the host.
- `run_module_task` can only call modules that are available in the plugin's Python environment. The same applies to modules imported by a `run_task` file.
- `fabric_env` must be passed to every operation, at least as `{}`. Without it, the operation fails before connecting.
- `run_script` needs `bash` on the host. Script `ctx` calls also need `python` or `python3` on the host.
- Only RSA, ECDSA and Ed25519 private keys are accepted in `key`.

**Logging and secrets**
- `run_commands` logs each command at info level before running it, including values exported from `shell_env`. `run_script` logs the command line it runs, including `process.args`. Do not put passwords or tokens in command text. Pass them to a script through `process.env` or operation inputs instead.
- `process.env` values are written to an environment file on the host as plain `export KEY=VALUE` lines. Values are not quoted, so quote values that contain spaces or shell characters yourself.
- `hide_output` must be a list. A plain `true` is not accepted.

**Behavioural details**
- Every `run_commands` command runs in its own shell with a pseudo-terminal. A `cd` or `export` in one command does not carry over to the next. Chain them with `&&`, or use `run_script`.
- With `use_sudo: true`, `run_commands` inserts the `shell_env` exports at a fixed position in each command, which can break the command. Do not combine `shell_env` with `use_sudo` in `run_commands`. Use `run_script` with `process.env` instead.
- Uploaded scripts and the `ctx` helper files are not deleted from the host after the run.
- An `http` or `https` `script_path` does not work in this release. A 404 response fails with "Failed to download script". Any other response, including a successful one, fails with a `TypeError` because the downloaded text is written to a file opened in binary mode. Bundle scripts in the blueprint.
- Failures that are not listed in `non_recoverable_error_exit_codes` are raised as ordinary errors, so the orchestrator may retry the operation. Write scripts that are safe to run again.
- `hide_output` is ignored by `run_task` and `run_module_task`.

---

## Prerequisites

- SSH access from the orchestrator to the host, directly or through a platform proxy.
- An SSH private key or password stored as a platform secret. For `sudo` with a password, the sudo password as a secret too.
- Scripts, templates and task files bundled in the blueprint archive.
- `bash` on the target host for `run_script`, and `python` or `python3` for `ctx` calls.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:fabric-plugin?version=>=3.4.5.2,<4.0.0.0
```

Then map `fabric.fabric_plugin.tasks.run_commands`, `run_script`, `run_task` or `run_module_task` onto lifecycle operations, with `executor: central_deployment_agent`. See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
