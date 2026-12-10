---
title: "Ansible Plugin: Outputs"
---


# Ansible Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **4.2.3.3**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.ansible.VirtualEnvironment`

| Runtime property | Type | Description |
|---|---|---|
| `venv_path` | *(untyped)* | Absolute path to the created or validated venv (e.g., /opt/storage/.ansible/dep-abc123) |
| `python_interpreter` | *(untyped)* | Path to the Python interpreter inside the venv (e.g., /opt/storage/.ansible/dep-abc123/bin/python) |
| `python_version` | *(untyped)* | Python version used (e.g., 3.14) |
| `ansible_version` | *(untyped)* | Installed Ansible package version (e.g., 13.6.0) |
| `diff` | *(untyped)* | Drift detection results (populated by check_drift) |
| `playbook_venv` | *(untyped)* | Alias for venv_path, used by executor nodes to reference the venv |
| `local_venv` | *(untyped)* | Boolean indicating if the venv is managed by this node (true) or external (false when use_external_resource=true) |
| `ROLES_PACKAGES_LIST` | *(untyped)* | Normalized list of role entries installed by this node, used for retry skip and selective delete cleanup |
| `COLLECTIONS_PACKAGES_LIST` | *(untyped)* | List of Galaxy collections installed by this node |
| `workspace` | *(untyped)* | Absolute path to the workspace directory within the venv |
| `workspace_CFG` | *(untyped)* | Absolute path to the ansible.cfg file in the workspace |
| `module_path` | *(untyped)* | Absolute path to the Ansible modules directory in the venv |
| `connected` | *(untyped)* | Boolean indicating whether the connectivity test passed |
| `site_packages` | *(untyped)* | Absolute path to the venv's site-packages directory |

### `dell.nodes.ansible.Executor`

| Runtime property | Type | Description |
|---|---|---|
| `inventory_proxy_settings` | `dict` | The mapping of host to ip and proxy_settings. |
| `playbook_venv` | `string` | The folder location of the virtualenv where modules, and collections are installed. |
| `module_path` | `string` | The folder location of where modules are installed. |
| `workspace` | `string` | The root folder location of files that are created or downloaded during Ansible playbook preparation and execution and completion. |
| `installed_ansible_venv_packages` | `string` | **Declared, but the plugin code never writes it.** A list of packages installed in the playbook_venv. |
| `local_venv` | `string` | True if using a deployment specific virtual env. |
| `KRB5_CONFIG` | `string` | The file location of the kerberos config generated from node properties. |
| `sources` | `dict` | The contents of the inventory. |
| `connected` | `boolean` | True if it was possible to create an http connection to node property connectivity_test_url. |
| `installed_galaxy_collections` | `string` | **Declared, but the plugin code never writes it.** The stdout from the execution of the "ansible-galaxy collections list" command. |
| `installed_roles` | `string` | **Declared, but the plugin code never writes it.** The stdout from the execution of the "ansible-galaxy list" command. |
| `COLLECTIONS_PACKAGES_LIST` | `list` | list of collections that have been installed. |
| `VENV_PACKAGE_LIST` | `list` | **Declared, but the plugin code never writes it.** The list of python modules installed. **Note:** The code writes the package list as VENV_PACKAGES_LIST (with an S). Read that name instead. |
| `VENV_PYTHON` | `string` | **Declared, but the plugin code never writes it.** The virtual env python path. |
| `VENV_SITE_PACKAGES` | `string` | **Declared, but the plugin code never writes it.** The site packages of the venv. |

## Additional runtime properties found in code

A static scan found **5** further runtime properties written by the plugin code. They are grouped by source module, not node type. See the plugin overview for which ones to rely on.

| Runtime property | Set in module(s) | Notes |
|---|---|---|
| `facts` | `ne_ansible` |  |
| `playbook_path` | `ne_ansible` |  |
| `result` | `ne_ansible` |  |
| `run_data` | `ne_ansible` |  |
| `VENV_PACKAGES_LIST` | `ne_ansible` | The package list the code actually writes. The definition declares it under the different name VENV_PACKAGE_LIST. |

> Properties set from variables or constants (not literal names) aren't detected by the scan. Known ones are listed in the next section.

## Runtime properties written by code but not found by the scan

Confirmed by reading the plugin code. The names are set through variables or constants, so the static scan does not detect them.

| Runtime property | Node type(s) | Notes |
|---|---|---|
| `<playbook>_json_output` | Executor | JSON callback output of a run, stored under the playbook file name without its extension, for example site_json_output for site.yaml. |
| `connected_assets` | source of dell.relationships.ansible.connected_to_asset | Map of connected asset node name to the asset metadata used for the inventory. |
| `playbook_external_venv` | source of dell.relationships.ansible.connected_to_venv | Path of the VirtualEnvironment node's venv that the playbook runs in. |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- The playbook files and generated inventory are written to `/tmp/ansible_files_<instance id>` with mode 0700 on the host that runs the plugin.
