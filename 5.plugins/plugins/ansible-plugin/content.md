---
title: "Ansible Plugin"
---

# Ansible Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Ansible plugin runs Ansible playbooks from a blueprint. Use it to configure hosts after they are provisioned. The playbook runs on the orchestrator, inside a Python virtual environment that the plugin creates or reuses. It reaches the target hosts through a normal Ansible inventory over SSH, WinRM or another Ansible connection, directly or through a platform proxy. The plugin can store gathered facts, detect drift against the variables you passed to the playbook, and run the playbook again on day 2.

| Item | Value |
|---|---|
| Package name | `ansible-plugin` |
| Version documented | **4.2.3.3** |
| Executor | `central_deployment_agent` (playbooks run on the orchestrator, not on the target host) |
| Supported targets | Any host Ansible can reach from the orchestrator: Linux over SSH, Windows over WinRM, or API endpoints through Ansible modules |
| Connection | Ansible inventory in `sources`, built by hand, from relationships, or from proxy-resolved addresses (`inventory_proxy_settings`) |
| Node types | 2 (`dell.nodes.ansible.VirtualEnvironment`, `dell.nodes.ansible.Executor`) |
| Relationships | 3 |
| Day-2 workflows | 2 (`reload_ansible_playbook`, `update_playbook_venv`) plus the platform's `check_drift` and `update` |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Ansible plugin when the work happens **after a host exists** and you already describe it, or want to describe it, as Ansible content:

- Reuse existing playbooks, roles and Galaxy collections without rewriting them as scripts.
- Configure many hosts in one run, with inventory groups and host variables.
- Manage iDRAC or other API endpoints with vendor Ansible collections, using an onboarded asset as the inventory source.
- Detect configuration drift on day 2 and run the playbook again to correct it.

For a few shell commands or one script on one host, the [Fabric](../fabric-plugin/content.md) plugin is lighter. See [Fabric vs Ansible](#fabric-vs-ansible-which-to-use).

---

## How it works

```mermaid
flowchart LR
    subgraph User[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] -->|start, check_drift,<br/>update, reload| E[Ansible plugin<br/>Executor node]
        V[VirtualEnvironment node<br/>Python venv + Ansible +<br/>collections + roles] -->|connected_to_venv| E
        S[Secrets] -.->|keys, passwords| O
    end
    U -->|deploy blueprint| O
    E -->|ansible-playbook<br/>inventory from sources| X{Proxy?}
    X -->|direct| H[Target hosts<br/>SSH · WinRM · API]
    X -->|SOCKS5 or<br/>platform proxy| H
```

### Two node types

| Node type | Role | Lifecycle |
|---|---|---|
| `dell.nodes.ansible.VirtualEnvironment` | Creates or adopts a Python virtual environment, installs Ansible, extra Python packages, Galaxy collections and roles | `create` → `configure`. Day 2: `check_drift`, `update`. Uninstall: `delete` |
| `dell.nodes.ansible.Executor` | Runs one playbook against an inventory | `start` runs the playbook. `poststart` stores facts when `store_facts` is `true`. Day 2: `check_drift`, `update`, `ansible.reload`. Uninstall: `delete` removes the playbook files and any venv the Executor created itself |

The recommended pattern is a `VirtualEnvironment` node connected to one or more `Executor` nodes with `dell.relationships.ansible.connected_to_venv`. An Executor without that relationship and without `ansible_external_venv` builds its own venv. That path still works, but the plugin logs that it is not recommended.

### What happens during `start`

1. **Connectivity check.** The plugin sends HTTP HEAD requests to `https://pypi.org/simple/`, to `connectivity_test_url` (default `https://galaxy.ansible.com`) and to `installation_source` if it is a URL. The result is stored in `connected`. If any endpoint fails, online installs (extra packages, Galaxy collections, remote roles) are refused.
2. **Proxy resolution.** Each entry in `inventory_proxy_settings` is resolved to an address, port and optional SSH proxy arguments, and written to the `inventory_proxy_settings` runtime property for `sources` to reference.
3. **Virtual environment.** The plugin resolves the venv in this order: the venv from a `connected_to_venv` relationship, then `ansible_external_venv`, then a venv the Executor creates.
4. **Playbook files.** The playbook is taken from the blueprint (`playbook_path`), or from `playbook_source_path` (a URL, a local directory, or a local zip or tar archive). Only the files in `additional_playbook_files` are downloaded if you list them. The playbook files and the generated inventory are placed in `/tmp/ansible_files_<instance id>`, a private directory with mode 0700.
5. **Inventory.** `sources` is written to a hosts file. If `sources` is empty, the inventory comes from relationships or from the `sources` runtime property.
6. **Run.** `ansible-playbook` runs with `run_data` passed as extra variables. Output streams to the execution log line by line, and a JSON summary is stored as `<playbook name>_json_output`.

### Venv placement

| Setting | Venv used | Uninstall |
|---|---|---|
| `VirtualEnvironment` with defaults | Created at `/opt/storage/.ansible/<deployment id>`. Reused if it already exists | Collections, roles, extra packages, workspace and venv removed |
| `VirtualEnvironment` with `force: true` | A new venv at a path unique to the node instance | As above |
| `VirtualEnvironment` with `use_external_resource: true` | Existing venv at `ansible_external_venv`. Must exist | Nothing on disk is removed. Only runtime properties are cleared |
| `Executor` with `ansible_external_venv` | Existing venv used as is, with no installation. Must exist | Not removed |
| `Executor` alone | Created per deployment. Ansible is installed from the local wheel store `/opt/wheels` | Removed |

---

## Capabilities

### Playbook execution (`dell.nodes.ansible.Executor`)

| Capability | Properties | Notes |
|---|---|---|
| Playbook from the blueprint | `playbook_path`, `additional_playbook_files` | Path relative to the blueprint root |
| Playbook from elsewhere | `playbook_source_path` + `playbook_path` | URL, local directory, or local zip or tar archive. `playbook_path` is relative to that source |
| Inventory | `sources` | YAML inventory in the blueprint, or a path to an inventory file. `ansible_ssh_private_key_file` may hold the key content itself; the plugin writes it to a temporary file with mode 0600 |
| Variables | `run_data`, `options_config` | `run_data` is merged into `extra_vars`. Other `options_config` keys become `ansible-playbook` options. Keys that are not valid `ansible-playbook` options are dropped |
| Tags | `tags`, `auto_tags`, `start_at_task` | `auto_tags` reads the tags from the playbook. Ignored when `tags` is set |
| SSH options | `ssh_common_args`, `ssh_extra_args`, `scp_extra_args`, `sftp_extra_args`, `timeout`, `additional_args` | Passed to `ansible-playbook` |
| Environment | `ansible_env_vars` | Defaults set `ANSIBLE_HOST_KEY_CHECKING`, `ANSIBLE_INVALID_TASK_ATTRIBUTE_FAILED` to `False` and `ANSIBLE_STDOUT_CALLBACK` to `default` |
| Retries | `number_of_attempts` | Retries when hosts fail or are unreachable (default 3 attempts) |
| Log control | `log_stdout`, `debug_level`, `sensitive_keys` | `debug_level` sets the number of `-v` flags (default 2, `-vv`). `sensitive_keys` values are masked in the logged arguments |
| Proxy | `inventory_proxy_settings`, `proxy_settings` | See [Reaching hosts through a proxy](#reaching-hosts-through-a-proxy) |
| Facts and drift | `store_facts`, `facts_mapping` | See [Facts, drift and update](#facts-drift-and-update) |

### Virtual environment (`dell.nodes.ansible.VirtualEnvironment`)

| Capability | Properties | Notes |
|---|---|---|
| Python version | `base_python` | The plugin accepts `python3.11`, `python3.13` and `python3.14` (default) |
| Ansible version | `installation_source` | URL to a wheel, local file path, pip specifier (for example `ansible==9.0.0`), or empty to install from `/opt/wheels` |
| Python packages | `extra_packages` | pip specifiers, Git URLs, or wheel URLs. Needs connectivity |
| Collections | `galaxy_collections` | FQCN with optional version, or Git, tarball or path sources. Needs connectivity |
| Roles | `roles` | Galaxy name strings, or entries with `name`, `source` (`galaxy`, `git`, `path`, `url`), `version`, `url`, `ref`, `path`, and `username` / `password` / `token` for URL downloads. Local `path` roles work offline |
| Reuse or adopt | `force`, `use_external_resource`, `ansible_external_venv`, `force_update` | See [Venv placement](#venv-placement) |
| Drift | `check_drift` | Compares venv path, Python version, Ansible version, collections, roles and extra packages with the declared properties |
| Update | `update` | A new `base_python` recreates the venv. A new `installation_source` reinstalls Ansible. Changed `roles` are reconciled |

### Relationships

| Relationship | From → To | Purpose |
|---|---|---|
| `dell.relationships.ansible.connected_to_venv` | Executor → VirtualEnvironment | Executor uses the venv as is, with no extra installation. Several Executors can share one venv |
| `dell.relationships.ansible.connected_to_vm` | Executor → node that exposes VM capabilities, typically `dell.nodes.ServiceComponent` | Adds a host to the inventory from the target's `vm_host`, `vm_port` (default 22), `vm_user_name` and `ssh_private_key` capabilities. Input `group_name` defaults to `all` |
| `dell.relationships.ansible.connected_to_asset` | Executor → `dell.nodes.ServiceComponent` or `dell.nodes.SharedResource` wrapping an onboarded asset | Builds an inventory entry from the asset's capabilities and secret. Supports `idrac_infrastructure` assets. Inputs `group_name`, `hostname`, `asset_type`. Removed again on `unlink` |

Generic relationships such as `dell.relationships.depends_on` order the Executor after the node that creates the host, and let `sources` read that node's attributes with `get_attribute`.

### Day-2 workflows and operations

| Workflow or operation | Applies to | Purpose |
|---|---|---|
| `reload_ansible_playbook` | Executor | Runs the playbook again. Parameters override node properties for this run. Filter with `node_ids` or `node_instance_ids`. Available only when the deployment has active node instances that define the `ansible.reload` operation |
| `check_drift` | Executor, VirtualEnvironment | Executor: compares stored custom facts with `run_data` through `facts_mapping`. VirtualEnvironment: compares the venv with its properties. Result in `diff` |
| `update` | Executor, VirtualEnvironment | Executor: runs the playbook again, then refreshes facts. VirtualEnvironment: applies property changes |
| `update_playbook_venv` | n/a in this release | Defined by the plugin, but it does not act on Executor or VirtualEnvironment nodes. To change the venv contents, change the `VirtualEnvironment` properties and run a deployment update |

Full parameters are in [Operations](operations.md).

### Facts, drift and update

1. Set `store_facts: true`. After `start`, `poststart` runs the Ansible `setup` module against the inventory and stores the result in `facts`.
2. In the playbook, write the values you care about as a custom fact file in the directory named by `ANSIBLE_FACT_PATH`. Set `ANSIBLE_FACT_PATH` in `ansible_env_vars`. The values appear under `ansible_local.custom`.
3. Map each `run_data` key to its custom fact key with `facts_mapping` (`run_data_key: fact_key`).
4. On day 2, `check_drift` gathers facts again and compares `ansible_local.custom` with the mapped `run_data` values. The result is in `diff`.
5. `update` runs the playbook again with the current `run_data` and then stores fresh facts.

### Reaching hosts through a proxy

When the orchestrator cannot reach a host directly, list the host in `inventory_proxy_settings` with `ip` and `port`. The plugin resolves it through the platform proxy services and writes `ip`, `port`, `ssh_common_args` and `socks5_proxy` to the `inventory_proxy_settings` runtime property. Read those values in `sources` with `get_attribute: [SELF, inventory_proxy_settings, <host>, <key>]`.

Proxy settings are chosen per host: `inventory_proxy_settings.<host>.proxy_settings` first, then the node-level `proxy_settings`, then the defaults (`disable: false`, `interface_type: OOB`, `enable_socks5: false`, `auto_resolve: true`).

| Target | Recommended `proxy_settings` |
|---|---|
| Onboarded, platform-managed endpoint such as an onboarded vSphere | `enable_socks5: true`, `auto_resolve: true` |
| Unmanaged, external endpoint | `enable_socks5: true`, `auto_resolve: false`, `oxy_id` set to the proxy server ID |
| Dell Automation Platform edge endpoint | Leave `enable_socks5` at `false` |
| Directly reachable host | `disable: true` |

---

## Inputs at a glance

The full property tables are on the [Inputs](inputs.md) page.

| Property | Node type | Notes |
|---|---|---|
| `playbook_path` | Executor | Playbook relative to the blueprint, or to `playbook_source_path` |
| `playbook_source_path` | Executor | URL, local directory or local archive holding the playbook |
| `additional_playbook_files` | Executor | If set, list **every** file the playbook needs |
| `sources` | Executor | **Required** because it has no default, but `{}` is accepted. YAML inventory or inventory file path. When empty, the inventory comes from relationships or the `sources` runtime property. Use `{}` with `connected_to_vm` or `connected_to_asset` |
| `run_data` | Executor | Extra variables for the playbook. Also the desired state for drift |
| `options_config` | Executor | Extra `ansible-playbook` options, for example `skip_tags` |
| `tags`, `auto_tags`, `start_at_task` | Executor | Partial runs |
| `number_of_attempts` | Executor | Attempts when hosts fail or are unreachable. Default 3 |
| `store_facts`, `facts_mapping` | Executor | Facts and drift. `store_facts` defaults to `false` |
| `inventory_proxy_settings`, `proxy_settings` | Executor | Proxy-aware addressing |
| `ansible_env_vars`, `sensitive_keys`, `log_stdout`, `debug_level` | Executor | Environment and logging |
| `ansible_external_venv` | Both | Existing venv path |
| `connectivity_test_url`, `connectivity_timeout` | Executor | Online or offline decision. Default timeout 5 s per endpoint |
| `base_python`, `installation_source` | VirtualEnvironment | Python and Ansible versions |
| `extra_packages`, `galaxy_collections`, `roles` | Both | Prefer the VirtualEnvironment node. On an Executor they apply only when the Executor builds its own venv |
| `force`, `use_external_resource`, `force_update` | VirtualEnvironment | Venv reuse and adoption |

Read keys and passwords from platform secrets:

```yaml
sources:
  web:
    hosts:
      web01:
        ansible_host: 192.0.2.21
        ansible_user: ubuntu
        ansible_ssh_private_key_file: { get_secret: web_ssh_private_key }
        ansible_ssh_common_args: -o StrictHostKeyChecking=no
```

## Outputs at a glance

Read these with `get_attribute`. The generated list is on the [Outputs](outputs.md) page. Names set through constants in the code are listed here too.

| Runtime property | Node type | Meaning |
|---|---|---|
| `venv_path`, `python_interpreter`, `python_version`, `site_packages` | Both | The venv in use |
| `ansible_version` | VirtualEnvironment | Installed Ansible package version |
| `playbook_venv`, `local_venv` | Both | Venv used for the run, and whether the node manages it |
| `connected` | Both | Result of the connectivity check |
| `VENV_PACKAGES_LIST`, `COLLECTIONS_PACKAGES_LIST`, `ROLES_PACKAGES_LIST` | Both | Packages, collections and roles installed by this node. The plugin definition declares `VENV_PACKAGE_LIST` on the Executor, but that name is never written. Read `VENV_PACKAGES_LIST` |
| `workspace`, `workspace_CFG`, `module_path` | Both | Workspace directory, generated `ansible.cfg`, modules directory |
| `diff` | Both | Drift result of `check_drift` |
| `sources` | Executor | Inventory used for the run, including entries added by relationships |
| `inventory_proxy_settings` | Executor | Resolved `ip`, `port`, `ssh_common_args`, `socks5_proxy` per host |
| `run_data` | Executor | Variables saved for later drift checks and updates |
| `facts` | Executor | Facts stored by `poststart` when `store_facts` is `true` |
| `<playbook name>_json_output` | Executor | JSON summary of the last successful run (`plays`, `stats`). `playbooks/install.yml` produces `install_json_output` |
| `connected_assets` | Executor | Assets added by `connected_to_asset`. Stores the secret name, not the secret value |
| `playbook_path` | Executor | Playbook path from the node properties |
| `playbook_external_venv` | Executor | Venv path copied from the `VirtualEnvironment` node by `connected_to_venv` |

---

## Fabric vs Ansible: which to use

| Question | Ansible plugin | [Fabric plugin](../fabric-plugin/content.md) |
|---|---|---|
| What you write | Playbooks, roles, collections | Shell commands, a script, or a Python Fabric task |
| Blueprint model | Dedicated node types (`Executor`, `VirtualEnvironment`) | No node types. Operations mapped onto any node's lifecycle |
| Targets per run | Many hosts and groups from one inventory | One host per operation |
| Idempotence | Comes from Ansible modules | Your script must handle it |
| Drift detection | Yes, through stored facts and `facts_mapping` | No |
| Re-run on day 2 | `reload_ansible_playbook`, `update` | Only by mapping the operation to a lifecycle or custom workflow |
| Setup cost | A Python venv with Ansible on the orchestrator | None beyond SSH access |
| Script feedback | Facts and JSON output | `ctx` commands from the script: runtime properties, abort, rendered files |
| Typical use | Full OS and application configuration, fleet changes | Bootstrap steps, quick fixes, one-off commands |

---

## Limitations and what the plugin does not do

**Scope**
- Playbooks run on the orchestrator. The plugin does not install an agent or Ansible on target hosts.
- The plugin does not provision hosts. Combine it with an infrastructure plugin and order it with a relationship.
- `connected_to_asset` supports only `idrac_infrastructure` assets, on `dell.nodes.ServiceComponent` or `dell.nodes.SharedResource` targets. It stores the `oxy_id` but does not resolve the proxy. Use `inventory_proxy_settings` for that.
- `base_python` accepts `python3.11`, `python3.13` and `python3.14`.
- `update_playbook_venv` has no effect on the node types in this release.

**Connectivity and offline sites**
- `extra_packages`, `galaxy_collections` and remote roles need **all** connectivity endpoints to answer (`https://pypi.org/simple/`, `connectivity_test_url`, and an `installation_source` URL). If any fails, the install fails with "No internet connection". Point `connectivity_test_url` and `installation_source` at reachable local mirrors, or use local `path` roles and a prepared external venv.
- When an Executor uses an external venv, from `connected_to_venv` or `ansible_external_venv`, its own `extra_packages`, `galaxy_collections` and `roles` are not installed. Declare them on the `VirtualEnvironment` node.
- An Executor that builds its own venv ignores `installation_source` and installs Ansible from `/opt/wheels`.

**Inventory and credentials**
- `sources` is required. With `connected_to_vm`, set `sources: {}`. A non-empty value replaces the inventory added by the relationship.
- Proxy resolution applies only to hosts in `inventory_proxy_settings`. Hosts in an inventory file path, or with static addresses in `sources`, are used as written.
- The inventory is stored in the `sources` runtime property **as provided**, including passwords or key content placed inline and credentials resolved by `connected_to_asset`. Anyone who can read the deployment's runtime properties can read them. `sensitive_keys` masks values in the logged arguments only.
- Host key checking is off by default (`ANSIBLE_HOST_KEY_CHECKING: "False"`). Override it in `ansible_env_vars` if you need it.

**Execution behaviour**
- Exit codes 2 (host failed) and 4 (host unreachable), or no exit code, are retried until `number_of_attempts` is reached. Any other non-zero code fails the operation at once.
- With `tags` or `auto_tags`, the tags are spread over successive retries of the operation. Each attempt runs part of the list until all are complete, so the operation's retry budget must cover the number of tags.
- `options_config` keys that are not valid `ansible-playbook` options are dropped without an error.
- `reload_ansible_playbook` ignores empty or `false` parameters, and the run uses the node property instead, so you cannot clear a property or set it to `false` through the workflow. The workflow fills in most playbook properties itself. `roles` and `facts_mapping` come from the operation's input defaults, and `log_stdout` and `ansible_become` are read from the node properties at run time, so the result is the same.
- `log_stdout: false` hides Ansible output from the execution log, which makes failures harder to diagnose.

**Drift**
- Executor drift needs `store_facts: true`. Without it, `check_drift` fails with "Failed to gather facts".
- Drift is meaningful only if the playbook writes custom facts under `ANSIBLE_FACT_PATH` and `facts_mapping` maps them to `run_data`. Without custom facts, `diff` contains the generic gathered facts.
- `update` runs the playbook again in full. The playbook must be safe to repeat.
- On an external venv, de-listed collections, roles and packages are never removed from disk, and `check_drift` does not report them.

---

## Prerequisites

- The target hosts are reachable from the orchestrator over the Ansible connection you use, directly or through a platform proxy.
- Credentials (SSH private key, password, WinRM account) stored as platform secrets.
- A playbook bundled in the blueprint archive, or reachable through `playbook_source_path`.
- For online installs of packages, collections or roles, access from the orchestrator to PyPI and Galaxy or to local mirrors. Otherwise, an external venv prepared in advance.
- For proxy access, the host onboarded or a proxy server ID (`oxy_id`) for unmanaged endpoints.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:ansible-plugin?version=>=4.2.3.3,<5.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
