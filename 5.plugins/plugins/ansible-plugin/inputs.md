---
title: "Ansible Plugin: Inputs"
---


# Ansible Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **4.2.3.3**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.ansible.VirtualEnvironment`](#dellnodesansiblevirtualenvironment) | `dell.nodes.Root` | 9 |
| [`dell.nodes.ansible.Executor`](#dellnodesansibleexecutor) | `dell.nodes.Root` | 38 |

### `dell.nodes.ansible.VirtualEnvironment`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `base_python` | `string` | no | `python3.14` | Python interpreter to use for venv creation. Supported versions: python3.11, python3.12, python3.14 **Note:** The plugin code accepts python3.11, python3.13 and python3.14. The definition text above lists python3.12 by mistake. |
| `force` | `boolean` | no | `false` | When true, create a new venv with a unique suffix even if the default path exists |
| `use_external_resource` | `boolean` | no | `false` | When true, use an existing venv at the path specified by ansible_external_venv instead of creating a new one; fails if venv does not exist |
| `force_update` | `boolean` | no | `false` | When true with use_external_resource=true, recreate the venv during update if the Python version differs from base_python. Normally, external resources are only validated (not recreated) on update. |
| `ansible_external_venv` | `string` | no | `""` | Path to an existing external venv. Required when use_external_resource is true. If empty and use_external_resource is false, venv is created at /opt/storage/.ansible/{DEPLOYMENT_ID} |
| `installation_source` | `string` | no | `""` | Source for Ansible installation. Detection order: URL (http:// or https://) -> existing file path -> plain pip specifier -> default (empty string installs from /opt/wheels via --find-links). When empty/unset on a managed venv, Ansible is installed from /opt/wheels. |
| `extra_packages` | `list` | no | `[]` | List of Python packages to install into the venv during configure. Packages are installed via the venv's own pip interpreter. Supports both public PyPI and private PyPI (airgapped) repositories. |
| `galaxy_collections` | `list` | no | `[]` | Optional list of Ansible Galaxy collections to install into the venv during configure |
| `roles` | `list` | no | `[]` | List of Ansible roles to install into the venv during configure. Supports Galaxy names (simple strings), Git repos, local paths, and remote tarballs (with optional authentication). See plugin documentation for the structured dict format. |

### `dell.nodes.ansible.Executor`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `ansible_external_venv` | `string` | no | `""` | Ansible python venv with previously installed ansible and extra packages |
| `ansible_playbook_executable_path` | `string` | no | `""` | A full path to your ansible_playbook executable if user don't want to use the included version of executable in the plugin |
| `extra_packages` | `list` | no | `[]` | List of python packages to install on controller virtual env before running the playbook. If the manager has no internet connection this feature cannot be used. |
| `galaxy_collections` | `list` | no | `[]` | List of Ansible galaxy collections to install on controller virtual env before running the playbook. If the manager has no internet connection this feature cannot be used. |
| `roles` | `list` | no | `[]` | List of Ansible roles to install before running the playbook. Each entry is either a simple string (Galaxy role name, e.g. 'geerlingguy.nginx') or a dict with: name (required), source (galaxy\|git\|path\|url, default: galaxy), version (Galaxy), url (git/url), ref (git), path (path), token/username/password (url auth). Requires connectivity for remote sources. |
| `module_path` | `string` | no | `""` | The location on the orchestrator manager file system where Ansible modules are expected to be installed or will be installed. The default value is empty and if so, this will be created automatically during the environment setup. The ansible-ctx module will be installed by default. |
| `playbook_source_path` | `string` | no | `""` | A full path/URL that contain playbook specified in playbook_path. |
| `playbook_path` | `string` | no | `""` | A path to your `site.yaml` or `main.yaml` in your Ansible Playbook relative to blueprint or playbook_source_path if playbook_source_path is URL to archive File relative inside the archive. |
| `additional_playbook_files` | `list` | no | `[]` | A list of string paths blueprint resources that you would like to download to the playbook directory. If you use this variable, you must list all of the paths that you expect to download. |
| `sources` | *(untyped)* | yes |  | Your Inventory sources. Either YAML or a path to a file. If not provided the inventory will be take from the `sources` runtime property. Note: Inventory proxy resolution is not performed for the sources provided as file path. **Note:** An empty dictionary is accepted. |
| `run_data` | *(untyped)* | no | `{}` | Variable values. |
| `sensitive_keys` | `list` | no | `["ansible_password"]` | keys that you want us to obscure |
| `options_config` | *(untyped)* | no | `{}` | Command-line options, such as `tags` or `skip_tags`. |
| `ansible_env_vars` | *(untyped)* | no | `{"ANSIBLE_HOST_KEY_CHECKING": "False", "ANSIBLE_INVALID_TASK_ATTRIBUTE_FAILED": `… | A dictionary of environment variables to set. |
| `debug_level` | `integer` | no | `2` | Debug level |
| `log_stdout` | `boolean` | no | `true` | Whether to dump output to execution event log. Set to false to speed up long executions. |
| `additional_args` | `string` | no | `""` | Additional args that you want to use, for example, '-c local'. |
| `start_at_task` | `string` | no | `""` | Start the playbook at the task matching this name |
| `scp_extra_args` | `string` | no | `""` | Specify extra arguments to pass to scp only (e.g. -l) |
| `sftp_extra_args` | `string` | no | `""` | Specify extra arguments to pass to sftp only (e.g. -f, -l) |
| `ssh_common_args` | `string` | no | `""` | Specify common arguments to pass to sftp/scp/ssh (e.g. ProxyCommand) |
| `ssh_extra_args` | `string` | no | `""` | Specify extra arguments to pass to ssh only (e.g. -R) |
| `timeout` | `string` | no | `10` | Override the connection timeout in seconds (default=10) |
| `remerge_sources` | `boolean` | no | `false` | update sources on target node |
| `ansible_become` | `boolean` | no | `false` | A boolean value, `true` or `false` whether to assume the user privileges. |
| `tags` | `list` | no | `[]` | A list of tags, in order of desired execution. If these tags are provided, they will be called, and auto_tags will be ignored. |
| `auto_tags` | `boolean` | no | `false` | If set to "true", the plugin will read the playbook and generate a list of tags to execute. This requires that the playbook is written in such a way that the specified tags will produce the desired result. This value is ignored if tags are provided. |
| `number_of_attempts` | `integer` | no | `3` | Total number of attempts to execute the playbook if exit code represents unreachable hosts\failure. |
| `store_facts` | `boolean` | no | `false` | Store ansible facts under runtime properties. |
| `facts_mapping` | `dict` | no | `{}` | A dictionary of run_data facts needed to enable check drift capability. The key is the the run_data key and the value is the facts key. |
| `installation_source` | `string` | no | `""` | [DEPRECATED on Executor] Source for Ansible installation when the Executor creates its own venv. Ignored when the Executor is wired to a dell.nodes.ansible.VirtualEnvironment via dell.relationships.ansible.connected_to_venv or when ansible_external_venv is set. Self-created executor venvs always install Ansible from /opt/wheels. |
| `log_runner_stdout` | `boolean` | no | `false` | Logs all stdout. |
| `connectivity_test_url` | `string` | no | `https://galaxy.ansible.com` | Galaxy server URL used as part of the connectivity check. The connectivity check probes the default PyPI mirror, this URL, and the installation_source (if set) in order to determine whether to use the online or airgapped venv creation flow. |
| `connectivity_timeout` | `integer` | no | `5` | Per-endpoint timeout in seconds for the connectivity check. |
| `retry_process_exception` | `boolean` | no | `true` | Most process exceptions are going to need to be fatal. However, if this is an expected process exception, then retry if this is true. |
| `use_system_tmp` | `boolean` | no | `false` | Use system temporary directory instead of deployment. This should be used if uninstall and reinstall will be used with large deployments. |
| `inventory_proxy_settings` | `dict` | no | `{}` | A dictionary mapping the an inventory host to a dict of port and proxy settings. Example: inventory_proxy_settings: database_server: port: 22 ip: 192.0.2.10 This will then be stored in the runtime properties for intrinsic function usage in the sources. Example: sources: vms: hosts: database_server: ansible_host: { get_attributes_dict: [ SELF, inventory_proxy_settings, database_server, ip ] } ansible_port: { get_attributes_dict: [ SELF, inventory_proxy_settings, database_server, port ] } ansible_ssh_common_args: concat: - "-o StrictHostKeyChecking=no" - { get_attribute: [SELF, inventory_proxy_settings, database_server, ssh_common_args] } |
| `proxy_settings` | [`dell.datatypes.ansible.ProxySettings`](#delldatatypesansibleproxysettings) | no |  | Proxy settings. |

## Data types

### `dell.datatypes.ansible.ProxySettings`

Data type for proxy configuration settings

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `disable` | `boolean` | no | `false` | Whether to disable proxy settings. Direct connection will be used instead. |
| `interface_type` | `string` | yes (has default) | `OOB` | Interface to be used for the connection. OOB - Out of Band (default) INB - In Band **Note:** The allowed-values constraint is commented out in the definition, so any string is accepted. |
| `enable_socks5` | `boolean` | no | `false` | Whether to enable SOCKS5 proxy. When disabled, legacy proxy or direct connection will be used. False by default for backward compatibility. |
| `auto_resolve` | `boolean` | no | `true` | Whether to automatically resolve proxy settings. If disabled, either target_id or oxy_id must be set. |
| `target_id` | `string` | no |  | ID of the target endpoint. To be used only with managed (onboarded) assets. Can be retrieved from target deployment labels. |
| `oxy_id` | `string` | no |  | ID of the proxy server. To be used only with unmanaged (external) endpoints. Can be checked at Orchestrator -> Administration -> Proxy Servers tab. |
