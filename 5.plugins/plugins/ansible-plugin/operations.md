---
title: "Ansible Plugin: Operations"
---


# Ansible Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **4.2.3.3**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.ansible.VirtualEnvironment`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ansible.plugins_ansible.tasks.create_venv` |  |
| `dell.interfaces.lifecycle` | `configure` | `ansible.plugins_ansible.tasks.configure_venv` |  |
| `dell.interfaces.lifecycle` | `delete` | `ansible.plugins_ansible.tasks.cleanup_venv` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `ansible.plugins_ansible.tasks.check_venv_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `ansible.plugins_ansible.tasks.update_venv` |  |

### `dell.nodes.ansible.Executor`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `start` | `ansible.plugins_ansible.tasks.run` | `ansible_playbook_executable_path` = `{"get_property": ["SELF", "ansible_playbook_executable_path"]}`, `extra_packages` = `{"get_property": ["SELF", "extra_packages"]}`, `galaxy_collections` = `{"get_property": ["SELF", "galaxy_collections"]}`, `roles` = `{"get_property": ["SELF", "roles"]}`, `playbook_source_path` = `{"get_property": ["SELF", "playbook_source_path"]}`, `playbook_path` = `{"get_property": ["SELF", "playbook_path"]}`, `remerge_sources` = `{"get_property": ["SELF", "remerge_sources"]}`, `sources` = `{"get_property": ["SELF", "sources"]}`, `run_data` = `{"get_property": ["SELF", "run_data"]}`, `sensitive_keys` = `{"get_property": ["SELF", "sensitive_keys"]}`, `options_config` = `{"get_property": ["SELF", "options_config"]}`, `ansible_env_vars` = `{"get_property": ["SELF", "ansible_env_vars"]}`, `debug_level` = `{"get_property": ["SELF", "debug_level"]}`, `additional_args` = `{"get_property": ["SELF", "additional_args"]}`, `start_at_task` = `{"get_property": ["SELF", "start_at_task"]}`, `scp_extra_args` = `{"get_property": ["SELF", "scp_extra_args"]}`, `sftp_extra_args` = `{"get_property": ["SELF", "sftp_extra_args"]}`, `ssh_common_args` = `{"get_property": ["SELF", "ssh_common_args"]}`, `ssh_extra_args` = `{"get_property": ["SELF", "ssh_extra_args"]}`, `timeout` = `{"get_property": ["SELF", "timeout"]}`, `tags` = `{"get_property": ["SELF", "tags"]}`, `auto_tags` = `{"get_property": ["SELF", "auto_tags"]}`, `number_of_attempts` = `{"get_property": ["SELF", "number_of_attempts"]}`, `store_facts` = `{"get_property": ["SELF", "store_facts"]}`, `facts_mapping` = `{"get_property": ["SELF", "facts_mapping"]}` |
| `dell.interfaces.lifecycle` | `poststart` | `ansible.plugins_ansible.tasks.store_facts` | `ansible_playbook_executable_path` = `{"get_property": ["SELF", "ansible_playbook_executable_path"]}`, `extra_packages` = `{"get_property": ["SELF", "extra_packages"]}`, `galaxy_collections` = `{"get_property": ["SELF", "galaxy_collections"]}`, `roles` = `{"get_property": ["SELF", "roles"]}`, `playbook_source_path` = `{"get_property": ["SELF", "playbook_source_path"]}`, `playbook_path` = `{"get_property": ["SELF", "playbook_path"]}`, `remerge_sources` = `{"get_property": ["SELF", "remerge_sources"]}`, `sources` = `{"get_property": ["SELF", "sources"]}`, `run_data` = `{"get_property": ["SELF", "run_data"]}`, `sensitive_keys` = `{"get_property": ["SELF", "sensitive_keys"]}`, `options_config` = `{"get_property": ["SELF", "options_config"]}`, `ansible_env_vars` = `{"get_property": ["SELF", "ansible_env_vars"]}`, `debug_level` = `{"get_property": ["SELF", "debug_level"]}`, `additional_args` = `{"get_property": ["SELF", "additional_args"]}`, `start_at_task` = `{"get_property": ["SELF", "start_at_task"]}`, `scp_extra_args` = `{"get_property": ["SELF", "scp_extra_args"]}`, `sftp_extra_args` = `{"get_property": ["SELF", "sftp_extra_args"]}`, `ssh_common_args` = `{"get_property": ["SELF", "ssh_common_args"]}`, `ssh_extra_args` = `{"get_property": ["SELF", "ssh_extra_args"]}`, `timeout` = `{"get_property": ["SELF", "timeout"]}`, `tags` = `{"get_property": ["SELF", "tags"]}`, `auto_tags` = `{"get_property": ["SELF", "auto_tags"]}`, `number_of_attempts` = `{"get_property": ["SELF", "number_of_attempts"]}`, `store_facts` = `{"get_property": ["SELF", "store_facts"]}`, `facts_mapping` = `{"get_property": ["SELF", "facts_mapping"]}` |
| `dell.interfaces.lifecycle` | `check_drift` | `ansible.plugins_ansible.tasks.check_drift` | `ansible_playbook_executable_path` = `{"get_property": ["SELF", "ansible_playbook_executable_path"]}`, `extra_packages` = `{"get_property": ["SELF", "extra_packages"]}`, `galaxy_collections` = `{"get_property": ["SELF", "galaxy_collections"]}`, `roles` = `{"get_property": ["SELF", "roles"]}`, `playbook_source_path` = `{"get_property": ["SELF", "playbook_source_path"]}`, `playbook_path` = `{"get_property": ["SELF", "playbook_path"]}`, `remerge_sources` = `{"get_property": ["SELF", "remerge_sources"]}`, `sources` = `{"get_property": ["SELF", "sources"]}`, `run_data` = `{"get_property": ["SELF", "run_data"]}`, `sensitive_keys` = `{"get_property": ["SELF", "sensitive_keys"]}`, `options_config` = `{"get_property": ["SELF", "options_config"]}`, `ansible_env_vars` = `{"get_property": ["SELF", "ansible_env_vars"]}`, `debug_level` = `{"get_property": ["SELF", "debug_level"]}`, `additional_args` = `{"get_property": ["SELF", "additional_args"]}`, `start_at_task` = `{"get_property": ["SELF", "start_at_task"]}`, `scp_extra_args` = `{"get_property": ["SELF", "scp_extra_args"]}`, `sftp_extra_args` = `{"get_property": ["SELF", "sftp_extra_args"]}`, `ssh_common_args` = `{"get_property": ["SELF", "ssh_common_args"]}`, `ssh_extra_args` = `{"get_property": ["SELF", "ssh_extra_args"]}`, `timeout` = `{"get_property": ["SELF", "timeout"]}`, `tags` = `{"get_property": ["SELF", "tags"]}`, `auto_tags` = `{"get_property": ["SELF", "auto_tags"]}`, `number_of_attempts` = `{"get_property": ["SELF", "number_of_attempts"]}`, `store_facts` = `{"get_property": ["SELF", "store_facts"]}`, `facts_mapping` = `{"get_property": ["SELF", "facts_mapping"]}` |
| `dell.interfaces.lifecycle` | `update` (step 1 of 2) | `ansible.plugins_ansible.tasks.update` | `ansible_playbook_executable_path` = `{"get_property": ["SELF", "ansible_playbook_executable_path"]}`, `extra_packages` = `{"get_property": ["SELF", "extra_packages"]}`, `galaxy_collections` = `{"get_property": ["SELF", "galaxy_collections"]}`, `roles` = `{"get_property": ["SELF", "roles"]}`, `playbook_source_path` = `{"get_property": ["SELF", "playbook_source_path"]}`, `playbook_path` = `{"get_property": ["SELF", "playbook_path"]}`, `remerge_sources` = `{"get_property": ["SELF", "remerge_sources"]}`, `sources` = `{"get_property": ["SELF", "sources"]}`, `run_data` = `{"get_property": ["SELF", "run_data"]}`, `sensitive_keys` = `{"get_property": ["SELF", "sensitive_keys"]}`, `options_config` = `{"get_property": ["SELF", "options_config"]}`, `ansible_env_vars` = `{"get_property": ["SELF", "ansible_env_vars"]}`, `debug_level` = `{"get_property": ["SELF", "debug_level"]}`, `additional_args` = `{"get_property": ["SELF", "additional_args"]}`, `start_at_task` = `{"get_property": ["SELF", "start_at_task"]}`, `scp_extra_args` = `{"get_property": ["SELF", "scp_extra_args"]}`, `sftp_extra_args` = `{"get_property": ["SELF", "sftp_extra_args"]}`, `ssh_common_args` = `{"get_property": ["SELF", "ssh_common_args"]}`, `ssh_extra_args` = `{"get_property": ["SELF", "ssh_extra_args"]}`, `timeout` = `{"get_property": ["SELF", "timeout"]}`, `tags` = `{"get_property": ["SELF", "tags"]}`, `auto_tags` = `{"get_property": ["SELF", "auto_tags"]}`, `number_of_attempts` = `{"get_property": ["SELF", "number_of_attempts"]}`, `store_facts` = `{"get_property": ["SELF", "store_facts"]}`, `facts_mapping` = `{"get_property": ["SELF", "facts_mapping"]}` |
| `dell.interfaces.lifecycle` | `update` (step 2 of 2) | `ansible.plugins_ansible.tasks.store_facts` | `ansible_playbook_executable_path` = `{"get_property": ["SELF", "ansible_playbook_executable_path"]}`, `extra_packages` = `{"get_property": ["SELF", "extra_packages"]}`, `galaxy_collections` = `{"get_property": ["SELF", "galaxy_collections"]}`, `roles` = `{"get_property": ["SELF", "roles"]}`, `playbook_source_path` = `{"get_property": ["SELF", "playbook_source_path"]}`, `playbook_path` = `{"get_property": ["SELF", "playbook_path"]}`, `remerge_sources` = `{"get_property": ["SELF", "remerge_sources"]}`, `sources` = `{"get_property": ["SELF", "sources"]}`, `run_data` = `{"get_property": ["SELF", "run_data"]}`, `sensitive_keys` = `{"get_property": ["SELF", "sensitive_keys"]}`, `options_config` = `{"get_property": ["SELF", "options_config"]}`, `ansible_env_vars` = `{"get_property": ["SELF", "ansible_env_vars"]}`, `debug_level` = `{"get_property": ["SELF", "debug_level"]}`, `additional_args` = `{"get_property": ["SELF", "additional_args"]}`, `start_at_task` = `{"get_property": ["SELF", "start_at_task"]}`, `scp_extra_args` = `{"get_property": ["SELF", "scp_extra_args"]}`, `sftp_extra_args` = `{"get_property": ["SELF", "sftp_extra_args"]}`, `ssh_common_args` = `{"get_property": ["SELF", "ssh_common_args"]}`, `ssh_extra_args` = `{"get_property": ["SELF", "ssh_extra_args"]}`, `timeout` = `{"get_property": ["SELF", "timeout"]}`, `tags` = `{"get_property": ["SELF", "tags"]}`, `auto_tags` = `{"get_property": ["SELF", "auto_tags"]}`, `number_of_attempts` = `{"get_property": ["SELF", "number_of_attempts"]}`, `store_facts` = `{"get_property": ["SELF", "store_facts"]}`, `facts_mapping` = `{"get_property": ["SELF", "facts_mapping"]}` |
| `dell.interfaces.lifecycle` | `delete` | `ansible.plugins_ansible.tasks.cleanup` |  |
| `ansible` | `reload` | `ansible.plugins_ansible.tasks.run` | `ansible_playbook_executable_path` = `{"get_property": ["SELF", "ansible_playbook_executable_path"]}`, `extra_packages` = `{"get_property": ["SELF", "extra_packages"]}`, `galaxy_collections` = `{"get_property": ["SELF", "galaxy_collections"]}`, `roles` = `{"get_property": ["SELF", "roles"]}`, `playbook_source_path` = `{"get_property": ["SELF", "playbook_source_path"]}`, `playbook_path` = `{"get_property": ["SELF", "playbook_path"]}`, `remerge_sources` = `{"get_property": ["SELF", "remerge_sources"]}`, `sources` = `{"get_property": ["SELF", "sources"]}`, `run_data` = `{"get_property": ["SELF", "run_data"]}`, `sensitive_keys` = `{"get_property": ["SELF", "sensitive_keys"]}`, `options_config` = `{"get_property": ["SELF", "options_config"]}`, `ansible_env_vars` = `{"get_property": ["SELF", "ansible_env_vars"]}`, `debug_level` = `{"get_property": ["SELF", "debug_level"]}`, `additional_args` = `{"get_property": ["SELF", "additional_args"]}`, `start_at_task` = `{"get_property": ["SELF", "start_at_task"]}`, `scp_extra_args` = `{"get_property": ["SELF", "scp_extra_args"]}`, `sftp_extra_args` = `{"get_property": ["SELF", "sftp_extra_args"]}`, `ssh_common_args` = `{"get_property": ["SELF", "ssh_common_args"]}`, `ssh_extra_args` = `{"get_property": ["SELF", "ssh_extra_args"]}`, `timeout` = `{"get_property": ["SELF", "timeout"]}`, `tags` = `{"get_property": ["SELF", "tags"]}`, `auto_tags` = `{"get_property": ["SELF", "auto_tags"]}`, `number_of_attempts` = `{"get_property": ["SELF", "number_of_attempts"]}`, `store_facts` = `{"get_property": ["SELF", "store_facts"]}`, `facts_mapping` = `{"get_property": ["SELF", "facts_mapping"]}` |

## Relationships

| Relationship | Derived from | Source operations | Target operations |
|---|---|---|---|
| `dell.relationships.ansible.connected_to_venv` | `dell.relationships.depends_on` | `preconfigure` | *(none)* |
| `dell.relationships.ansible.connected_to_vm` | `dell.relationships.connected_to` | `preconfigure` | *(none)* |
| `dell.relationships.ansible.connected_to_asset` | `dell.relationships.depends_on` | `preconfigure`, `unlink` | *(none)* |

### `dell.relationships.ansible.connected_to_venv`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `ansible.ne_ansible.tasks.connect_to_venv` |  |

### `dell.relationships.ansible.connected_to_vm`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `ansible.ne_ansible.tasks.connect_to_vm` | `group_name` = `all` |

### `dell.relationships.ansible.connected_to_asset`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `ansible.ne_ansible.tasks.ansible_requires_asset` | `group_name` = `""`, `hostname` = `""`, `asset_type` = `""` |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `ansible.ne_ansible.tasks.ansible_remove_asset` |  |

## Workflows

### `reload_ansible_playbook`

Runs the Ansible playbook using the install operation logic. Accepts the same parameters defined in the node's properties.

**Implementation:** `ansible.plugins_ansible.workflows.reload_playbook`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `ansible.reload`.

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
| `sources` | *(untyped)* | yes |  | Your Inventory sources. Either YAML or a path to a file. If not provided the inventory will be take from the `sources` runtime property. Note: Inventory proxy resolution is not performed for the sources provided as file path. |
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
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: [ ]). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid. Constraint `has_operation`: `ansible.reload`. |

### `update_playbook_venv`

Installs Ansible packages into the configured virtual environment.

**Implementation:** `ansible.plugins_ansible.workflows.update_playbook_venv`

**Note:** In this release the workflow only matches the legacy dell.nodes.ansible.Ansible node type, so it has no effect on dell.nodes.ansible.VirtualEnvironment or Executor nodes.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `extra_packages` | `list` | no | `[]` | List of python packages to be installed in venv |
| `galaxy_collections` | `list` | no | `[]` | List of ansible galaxy collections to be installed |
| `roles` | `list` | no | `[]` | List of ansible roles to be installed |
