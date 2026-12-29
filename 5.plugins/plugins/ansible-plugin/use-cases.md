---
title: "Ansible Plugin: Use Cases"
---

# Ansible Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share one managed virtual environment and one set of SSH host variables, defined once with YAML anchors:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:ansible-plugin?version=>=4.2.3.3,<5.0.0.0

dsl_definitions:
  ssh_vars: &ssh_vars
    ansible_user: ubuntu
    ansible_ssh_private_key_file: { get_secret: linux_ssh_private_key }
    ansible_ssh_common_args: -o StrictHostKeyChecking=no
    ansible_become: 'True'
    ansible_connection: ssh

node_templates:
  ansible_venv:
    type: dell.nodes.ansible.VirtualEnvironment
    properties:
      base_python: python3.11
```

| # | Use case | Main node types and relationships |
|---|---|---|
| 1 | [Configure a VM after it is provisioned](#1-configure-a-vm-after-it-is-provisioned) | `Executor`, `dell.relationships.depends_on` |
| 2 | [Shared virtual environment with collections and roles](#2-shared-virtual-environment-with-collections-and-roles) | `VirtualEnvironment`, `Executor`, `connected_to_venv` |
| 3 | [Reach hosts through the platform proxy](#3-reach-hosts-through-the-platform-proxy) | `Executor` with `inventory_proxy_settings` |
| 4 | [Build the inventory from VM deployments](#4-build-the-inventory-from-vm-deployments) | `Executor`, `dell.nodes.ServiceComponent`, `connected_to_vm` |
| 5 | [Manage an onboarded iDRAC with Ansible collections](#5-manage-an-onboarded-idrac-with-ansible-collections) | `Executor`, `dell.nodes.ServiceComponent`, `connected_to_asset` |
| 6 | [Day-2 drift detection and re-run](#6-day-2-drift-detection-and-re-run) | `Executor` with `store_facts` and `facts_mapping` |

---

## 1. Configure a VM after it is provisioned

**Goal:** Create a VM with an infrastructure plugin, then run a playbook against it in the same deployment, using the address the VM reports.

**Flow:**
1. The [vSphere](../vsphere-plugin/content.md) plugin creates the VM and waits for its IP address.
2. `dell.relationships.depends_on` makes the Executor wait for the VM.
3. `sources` reads the VM address with `get_attribute`. The SSH key comes from a secret.
4. `start` runs the playbook.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> VS[vSphere plugin]
        O --> A[Ansible plugin<br/>Executor]
        A -.->|depends_on| VS
    end
    U -->|deploy| O
    VS -->|create VM| VM[New VM]
    VS -.->|ip attribute| A
    A -->|SSH: run playbook| VM
```

```yaml
node_templates:
  app_vm:
    type: dell.nodes.vsphere.Server
    properties:
      wait_ip: true
      # connection_config, server, networking: see the vSphere plugin

  configure_app:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/app.yml
      run_data:
        app_port: 8080
      sources:
        app:
          hosts:
            app01:
              <<: *ssh_vars
              ansible_host: { get_attribute: [app_vm, ip] }
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: ansible_venv
      - type: dell.relationships.depends_on
        target: app_vm
```

**Outputs:** `app_json_output` (JSON summary of the run), `sources`, `run_data`, `playbook_venv`.

**Watch for:**
- The playbook needs a working SSH service on the VM. If the VM is still booting, the run fails as unreachable and is retried up to `number_of_attempts` (default 3).
- `ansible_ssh_private_key_file` can hold the key content. The plugin writes it to a temporary file. The `sources` runtime property keeps the value as provided, so prefer `get_secret` and restrict who can read the deployment.
- Bundle the playbook and everything it includes in the blueprint archive, under the path given in `playbook_path`.

---

## 2. Shared virtual environment with collections and roles

**Goal:** Prepare one Python environment with a fixed Ansible version, Python packages, Galaxy collections and roles, and use it from several playbook nodes.

**Flow:**
1. `VirtualEnvironment` `create` builds the venv at `/opt/storage/.ansible/<deployment id>`, or reuses it.
2. `configure` installs Ansible from `installation_source`, then the extra packages, collections and roles.
3. Each Executor connects with `connected_to_venv` and uses the venv as is.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> V[VirtualEnvironment<br/>Ansible · packages ·<br/>collections · roles]
        V -->|connected_to_venv| E1[Executor<br/>base OS]
        V -->|connected_to_venv| E2[Executor<br/>application]
    end
    U -->|deploy| O
    R[PyPI · Galaxy · Git<br/>or local mirrors] -->|install| V
    E1 -->|playbook| H[Target hosts]
    E2 -->|playbook| H
```

```yaml
node_templates:
  shared_venv:
    type: dell.nodes.ansible.VirtualEnvironment
    properties:
      base_python: python3.11
      installation_source: ansible==9.0.0
      extra_packages:
        - requests==2.31.0
      galaxy_collections:
        - community.general
        - ansible.posix
      roles:
        - geerlingguy.nginx
        - name: company-hardening
          source: git
          url: https://git.example.com/ansible/company-hardening.git
          ref: v1.2.3

  base_os:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/base.yml
      sources:
        all:
          hosts:
            web01: { <<: *ssh_vars, ansible_host: 192.0.2.21 }
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: shared_venv

  application:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/nginx.yml
      sources:
        all:
          hosts:
            web01: { <<: *ssh_vars, ansible_host: 192.0.2.21 }
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: shared_venv
      - type: dell.relationships.depends_on
        target: base_os
```

**Outputs:** on the venv node, `venv_path`, `python_version`, `ansible_version`, `COLLECTIONS_PACKAGES_LIST`, `ROLES_PACKAGES_LIST`, `VENV_PACKAGES_LIST`, `connected`.

**Watch for:**
- Installs need every connectivity endpoint to answer. In a site without internet access, set `connectivity_test_url` and `installation_source` to local mirrors, or adopt a prepared venv with `use_external_resource: true` and `ansible_external_venv`.
- Declare packages, collections and roles on the venv node. Executors that use a connected venv do not install their own.
- With `use_external_resource: true`, uninstall leaves the external venv and everything in it untouched.
- Run `check_drift` on the venv node to find a changed Python or Ansible version, or missing collections, roles or packages. Changing `base_python` and running a deployment update recreates a managed venv.

---

## 3. Reach hosts through the platform proxy

**Goal:** Run a playbook against hosts that the orchestrator cannot reach directly, such as hosts behind an onboarded vCenter or at an edge site.

**Flow:**
1. List each target in `inventory_proxy_settings` with its address and port.
2. During `start`, the plugin resolves each entry and writes `ip`, `port`, `ssh_common_args` and `socks5_proxy` to the `inventory_proxy_settings` runtime property.
3. `sources` reads those values with `get_attribute` on `SELF`. With SOCKS5, `ssh_common_args` carries an SSH `ProxyCommand` through the proxy.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> E[Ansible plugin<br/>Executor]
        E -->|resolve target| PX[Platform proxy<br/>service]
    end
    U -->|deploy| O
    E -->|SSH via SOCKS5<br/>ProxyCommand| PX
    PX --> H[Remote host<br/>192.0.2.40:22]
```

```yaml
node_templates:
  remote_config:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/linux.yml
      proxy_settings:
        disable: false
        interface_type: OOB
        enable_socks5: true
        auto_resolve: true
      inventory_proxy_settings:
        ssh:
          ip: 192.0.2.40
          port: 22
      sources:
        vms:
          hosts:
            vm:
              <<: *ssh_vars
              ansible_host: { get_attribute: [SELF, inventory_proxy_settings, ssh, ip] }
              ansible_port: { get_attribute: [SELF, inventory_proxy_settings, ssh, port] }
              ansible_ssh_common_args:
                concat:
                  - '-o StrictHostKeyChecking=no'
                  - { get_attribute: [SELF, inventory_proxy_settings, ssh, ssh_common_args] }
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: ansible_venv
```

**Outputs:** `inventory_proxy_settings` (resolved `ip`, `port`, `ssh_common_args`, `socks5_proxy` per entry).

**Watch for:**
- For an unmanaged endpoint, set `auto_resolve: false`, `enable_socks5: true` and the proxy server `oxy_id`. `auto_resolve` does not work for unmanaged endpoints.
- For Dell Automation Platform edge endpoints, leave `enable_socks5` at `false`.
- Override the node-level settings for one host with `inventory_proxy_settings.<host>.proxy_settings`.
- If `sources` is a path to an inventory file, no proxy resolution takes place.

---

## 4. Build the inventory from VM deployments

**Goal:** Configure VMs that were created by other deployments, without typing their addresses, by reading their connection details from deployment capabilities.

**Flow:**
1. Each VM deployment exposes the capabilities `vm_host`, and optionally `vm_port`, `vm_user_name` and `ssh_private_key`.
2. A `dell.nodes.ServiceComponent` node references each deployment.
3. `connected_to_vm` adds one host per target to the inventory group you name, with `ansible_connection: ssh` and `StrictHostKeyChecking=no`.
4. One playbook run targets all connected VMs.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> E[Ansible plugin<br/>Executor]
        W[ServiceComponent<br/>web VM deployment] -->|capabilities| E
        D[ServiceComponent<br/>db VM deployment] -->|capabilities| E
    end
    U -->|deploy| O
    E -->|SSH| WV[Web VM]
    E -->|SSH| DV[Database VM]
```

```yaml
node_templates:
  web_vm:
    type: dell.nodes.ServiceComponent
    properties:
      resource_config:
        blueprint:
          external_resource: true
          id: linux-vm
        deployment:
          id: web-vm-01

  configure_web:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/site.yml
      sources: {}
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: ansible_venv
      - type: dell.relationships.ansible.connected_to_vm
        target: web_vm
        source_interfaces:
          dell.interfaces.relationship_lifecycle:
            preconfigure:
              inputs:
                group_name: webservers
```

**Outputs:** `sources` on the Executor, with one host per connected VM. The host name is the target node name.

**Watch for:**
- Keep `sources: {}`. A non-empty `sources` replaces the inventory added by the relationship.
- If a target does not expose `vm_host`, the relationship adds nothing and logs a message. The run then has no host for that target.
- Without `group_name`, hosts go into the `all` group.

---

## 5. Manage an onboarded iDRAC with Ansible collections

**Goal:** Run playbooks that use vendor collections against a PowerEdge iDRAC that is already onboarded as an asset, without copying its address or credentials into the blueprint.

**Flow:**
1. A `ServiceComponent` or `SharedResource` node references the asset deployment, whose blueprint is `idrac_infrastructure`.
2. `connected_to_asset` reads the capabilities (`management_ipv4`, `service_tag`, `secret_key`) and the secret, and adds a host with `ansible_host`, `ansible_user`, `ansible_password` and `ansible_port`.
3. The playbook uses an iDRAC collection installed in the venv and connects over HTTPS.

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> E[Ansible plugin<br/>Executor]
        A[ServiceComponent<br/>idrac_infrastructure asset] -->|capabilities +<br/>secret name| E
        K[Secrets] -.->|credentials| E
        V[VirtualEnvironment<br/>iDRAC collection] -->|connected_to_venv| E
    end
    U -->|deploy| O
    E -->|HTTPS Redfish<br/>through collection modules| I[iDRAC]
```

```yaml
node_templates:
  idrac_venv:
    type: dell.nodes.ansible.VirtualEnvironment
    properties:
      galaxy_collections:
        - dellemc.openmanage

  idrac_asset:
    type: dell.nodes.ServiceComponent
    properties:
      resource_config:
        blueprint:
          external_resource: true
          id: idrac_infrastructure
        deployment:
          id: { get_input: idrac_deployment_id }

  idrac_settings:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/idrac-configure.yml
      sources: {}
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: idrac_venv
      - type: dell.relationships.ansible.connected_to_asset
        target: idrac_asset
        source_interfaces:
          dell.interfaces.relationship_lifecycle:
            preconfigure:
              inputs:
                group_name: idracs
```

**Outputs:** `sources` (inventory with the iDRAC host), `connected_assets` (asset type, deployment ID, capabilities and secret **name**, keyed by target node).

**Watch for:**
- Only `idrac_infrastructure` assets are supported. If the asset blueprint has another ID, set the `asset_type: idrac_infrastructure` input.
- The resolved password is written into the `sources` runtime property.
- The host name defaults to the service tag, then the management IP. Several assets with the same `group_name` are merged into one group.
- `connected_to_asset` does not resolve the proxy. If the iDRAC is only reachable through the platform proxy, use `inventory_proxy_settings` instead.

---

## 6. Day-2 drift detection and re-run

**Goal:** Record the desired state in `run_data`, detect when a host no longer matches it, and run the playbook again to correct it.

**Flow:**
1. The playbook writes the managed values as a custom fact file under `ANSIBLE_FACT_PATH`.
2. With `store_facts: true`, `poststart` gathers facts and stores them in `facts`.
3. `facts_mapping` maps each `run_data` key to its custom fact key.
4. `check_drift` gathers facts again and writes the comparison to `diff`.
5. `update` runs the playbook again and refreshes facts. `reload_ansible_playbook` runs it on demand with optional new parameters.

<!-- {% raw %} -->
```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> E[Ansible plugin<br/>Executor]
        D{{check_drift}} -->|diff| E
        UP{{update or<br/>reload_ansible_playbook}} --> E
    end
    U -->|day-2 workflows| O
    E -->|setup module<br/>gathers facts| H[Target host<br/>custom fact file]
    E -->|re-run playbook| H
```
<!-- {% endraw %} -->

```yaml
node_templates:
  ntp_config:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/ntp.yml
      store_facts: true
      run_data:
        ntp_server: 192.0.2.123
      facts_mapping:
        ntp_server: ntp_server        # run_data key: custom fact key
      ansible_env_vars:
        ANSIBLE_HOST_KEY_CHECKING: 'False'
        ANSIBLE_INVALID_TASK_ATTRIBUTE_FAILED: 'False'
        ANSIBLE_STDOUT_CALLBACK: default
        ANSIBLE_FACT_PATH: /etc/ansible/facts.d
      sources:
        all:
          hosts:
            srv01: { <<: *ssh_vars, ansible_host: 192.0.2.31 }
    relationships:
      - type: dell.relationships.ansible.connected_to_venv
        target: ansible_venv
```

The playbook ends by saving the fact:

<!-- {% raw %} -->
```yaml
- name: Save custom facts
  ansible.builtin.copy:
    content: "{{ {'ntp_server': ntp_server} | to_nice_json }}"
    dest: "{{ lookup('ansible.builtin.env', 'ANSIBLE_FACT_PATH') }}/custom.fact"
    mode: '0644'
```
<!-- {% endraw %} -->

**Outputs:** `facts` (including `ansible_local.custom`), `diff`, `run_data`, `ntp_json_output`.

**Watch for:**
- `check_drift` fails with "Failed to gather facts" if `store_facts` is `false`.
- If you override `ansible_env_vars`, the plugin still adds its three defaults when they are missing, but you must add `ANSIBLE_FACT_PATH` yourself.
- Without custom facts, `diff` contains the generic gathered facts and is not a useful desired-state comparison.
- `update` and `reload_ansible_playbook` run the full playbook. Write it to be safe to repeat.
- `reload_ansible_playbook` ignores empty or `false` parameters and uses the node property instead.
