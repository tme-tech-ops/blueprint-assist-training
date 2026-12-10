---
title: "Utilities Plugin: Operations"
---


# Utilities Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **3.2.6.1**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.CloudInit.CloudConfig`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `cloudinit.plugins_cloudinit.tasks.update` |  |
| `dell.interfaces.lifecycle` | `configure` | `cloudinit.plugins_cloudinit.tasks.update` |  |
| `dell.interfaces.lifecycle` | `start` | `cloudinit.plugins_cloudinit.tasks.update` |  |
| `dell.interfaces.lifecycle` | `stop` | `cloudinit.plugins_cloudinit.tasks.update` |  |
| `dell.interfaces.lifecycle` | `delete` | `cloudinit.plugins_cloudinit.tasks.delete` |  |

### `dell.nodes.ConfigurationLoader`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `configure` | `configuration.plugins_configuration.tasks.load_configuration` | `parameters` = `{"get_property": ["SELF", "parameters_json"]}`, `merge_dicts` = `false` |

### `dell.nodes.keys.RSAKey`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `keys.plugins_ssh_key.operations.create` | `store_public_key_material` = `true`, `store_private_key_material` = `false` |
| `dell.interfaces.lifecycle` | `delete` | `keys.plugins_ssh_key.operations.delete` |  |

### `dell.nodes.terminal.Raw`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `terminal.plugins_terminal.tasks.run` |  |
| `dell.interfaces.lifecycle` | `configure` | `terminal.plugins_terminal.tasks.run` |  |
| `dell.interfaces.lifecycle` | `start` | `terminal.plugins_terminal.tasks.run` |  |
| `dell.interfaces.lifecycle` | `stop` | `terminal.plugins_terminal.tasks.run` |  |
| `dell.interfaces.lifecycle` | `delete` | `terminal.plugins_terminal.tasks.run` |  |

### `dell.nodes.File`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `plugins_files.plugins_files.tasks.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `plugins_files.plugins_files.tasks.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `plugins_files.plugins_files.tasks.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `plugins_files.plugins_files.tasks.create` |  |

### `dell.nodes.ftp`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `plugins_ftp.plugins_ftp.tasks.create` | `resource_config` = `{"get_property": ["SELF", "resource_config"]}`, `raw_files` = `{"get_property": ["SELF", "raw_files"]}`, `files` = `{"get_property": ["SELF", "files"]}` |
| `dell.interfaces.lifecycle` | `check_drift` | `plugins_ftp.plugins_ftp.tasks.check_drift` | `resource_config` = `{"get_property": ["SELF", "resource_config"]}`, `raw_files` = `{"get_property": ["SELF", "raw_files"]}`, `files` = `{"get_property": ["SELF", "files"]}` |
| `dell.interfaces.lifecycle` | `update` | `plugins_ftp.plugins_ftp.tasks.update` | `resource_config` = `{"get_property": ["SELF", "resource_config"]}`, `raw_files` = `{"get_property": ["SELF", "raw_files"]}`, `files` = `{"get_property": ["SELF", "files"]}` |
| `dell.interfaces.lifecycle` | `delete` | `plugins_ftp.plugins_ftp.tasks.delete` | `resource_config` = `{"get_property": ["SELF", "resource_config"]}` |

### `dell.nodes.rest.Requests`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `rest.plugins_rest.tasks.execute` | `params` = `{}`, `template_file` = `""`, `save_path` = `false`, `prerender` = `false`, `remove_calls` = `false`, `force_rerun` = `false`, `retry_count` = `1`, `retry_sleep` = `15` |
| `dell.interfaces.lifecycle` | `configure` | `rest.plugins_rest.tasks.execute` | `params` = `{}`, `template_file` = `""`, `save_path` = `false`, `prerender` = `false`, `remove_calls` = `false`, `force_rerun` = `false`, `retry_count` = `1`, `retry_sleep` = `15` |
| `dell.interfaces.lifecycle` | `start` | `rest.plugins_rest.tasks.execute` | `params` = `{}`, `template_file` = `""`, `save_path` = `false`, `prerender` = `false`, `remove_calls` = `false`, `force_rerun` = `false`, `retry_count` = `1`, `retry_sleep` = `15` |
| `dell.interfaces.lifecycle` | `stop` | `rest.plugins_rest.tasks.execute` | `params` = `{}`, `template_file` = `""`, `save_path` = `false`, `prerender` = `false`, `remove_calls` = `false`, `force_rerun` = `false`, `retry_count` = `1`, `retry_sleep` = `15` |
| `dell.interfaces.lifecycle` | `delete` | `rest.plugins_rest.tasks.execute` | `params` = `{}`, `template_file` = `""`, `save_path` = `false`, `prerender` = `false`, `remove_calls` = `false`, `force_rerun` = `false`, `retry_count` = `1`, `retry_sleep` = `15` |

### `dell.nodes.rest.BunchRequests`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `rest.plugins_rest.tasks.bunch_execute` | `auth` = `{}`, `templates` = `{}` |
| `dell.interfaces.lifecycle` | `configure` | `rest.plugins_rest.tasks.bunch_execute` | `auth` = `{}`, `templates` = `{}` |
| `dell.interfaces.lifecycle` | `start` | `rest.plugins_rest.tasks.bunch_execute` | `auth` = `{}`, `templates` = `{}` |
| `dell.interfaces.lifecycle` | `stop` | `rest.plugins_rest.tasks.bunch_execute` | `auth` = `{}`, `templates` = `{}` |
| `dell.interfaces.lifecycle` | `delete` | `rest.plugins_rest.tasks.bunch_execute` | `auth` = `{}`, `templates` = `{}` |

### `dell.nodes.secrets.Writer`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `secrets.plugins_secrets.tasks.create` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `secrets.plugins_secrets.tasks.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `secrets.plugins_secrets.tasks.update` |  |
| `dell.interfaces.lifecycle` | `delete` | `secrets.plugins_secrets.tasks.delete` |  |
| `dell.interfaces.operations` | `update` | `secrets.plugins_secrets.tasks.update` |  |

### `dell.nodes.secrets.Reader`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `secrets.plugins_secrets.tasks.read` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `secrets.plugins_secrets.tasks.reader_check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `secrets.plugins_secrets.tasks.read` |  |
| `dell.interfaces.operations` | `update` | `secrets.plugins_secrets.tasks.read` |  |

### `dell.nodes.resources.List`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `resources.plugins_resources.tasks.create_list` |  |
| `dell.interfaces.lifecycle` | `delete` | `resources.plugins_resources.tasks.delete_list` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `resources.plugins_resources.tasks.check_drift_for_list` |  |
| `dell.interfaces.lifecycle` | `update` | `resources.plugins_resources.tasks.update_list` |  |
| `dell.interfaces.operations` | `reserve` | `resources.plugins_resources.tasks.reserve_list_item` | `reservation_id` = `""` |
| `dell.interfaces.operations` | `return` | `resources.plugins_resources.tasks.return_list_item` | `reservation_id` = `""` |

### `dell.nodes.resources.ListItem`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `resources.plugins_resources.tasks.create_list_item` |  |
| `dell.interfaces.lifecycle` | `delete` | `resources.plugins_resources.tasks.delete_list_item` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `resources.plugins_resources.tasks.return_drift_true` |  |
| `dell.interfaces.lifecycle` | `update` | `resources.plugins_resources.tasks.always_return_true` |  |

### `dell.nodes.resources.ModifiedIso`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `iso.plugins_iso.tasks.modify_iso` |  |
| `dell.interfaces.lifecycle` | `delete` | `iso.plugins_iso.tasks.delete_iso` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `iso.plugins_iso.tasks.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `iso.plugins_iso.tasks.modify_iso` |  |

## Relationships

| Relationship | Derived from | Source operations | Target operations |
|---|---|---|---|
| `dell.relationships.load_from_config` | `dell.relationships.depends_on` | *(none)* | `preconfigure` |
| `dell.relationships.resources.reserve_list_item` | `dell.relationships.connected_to` | *(none)* | `preconfigure`, `check_drift`, `update`, `unlink` |

### `dell.relationships.load_from_config`

**Target operations** (run for the target node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `configuration.plugins_configuration.tasks.load_configuration_to_runtime_properties` | `source_config` = `{"get_attribute": ["TARGET", "params"]}` |

### `dell.relationships.resources.reserve_list_item`

**Target operations** (run for the target node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `resources.plugins_resources.tasks.reserve_list_item` | `resources_list_node_id` = `""` |
| `dell.interfaces.relationship_lifecycle` | `check_drift` | `resources.plugins_resources.tasks.check_drift_for_reserve_list_item_rel` |  |
| `dell.interfaces.relationship_lifecycle` | `update` | `resources.plugins_resources.tasks.reserve_list_item` | `resources_list_node_id` = `""` |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `resources.plugins_resources.tasks.return_list_item` |  |

**Note:** The target can also be a Shared Resource that points at a List.

## Workflows

### `configuration_update`

Updates and merges configuration values. Use this to apply new settings without replacing the full configuration.

**Implementation:** `configuration.plugins_configuration.tasks.update`

**Offered when:** node instances active: `all`; needs a node that implements `dell.interfaces.lifecycle.is_alive`, `dell.interfaces.lifecycle.configure`, `dell.interfaces.relationship_lifecycle.preconfigure`, `dell.interfaces.lifecycle.update`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `params` | *(untyped)* | yes |  | json string |
| `configuration_node_id` | `node_id` | no | `configuration_loader` |  |
| `merge_dict` | *(untyped)* | no | `false` |  |
| `node_types_to_update` | *(untyped)* | no | `["juniper_node_config", "fortinet_vnf_type"]` |  |

### `suspend`

Pauses deployment execution. Only available if the node supports suspension.

**Implementation:** `suspend.plugins_suspend.workflows.suspend`

**Offered when:** node instances active: `all`; needs a node that implements `dell.interfaces.lifecycle.suspend`, `dell.interfaces.freeze.suspend`.

_No parameters._

### `resume`

Resumes execution of a previously suspended workflow. Continues from the point where the deployment was paused.

**Implementation:** `suspend.plugins_suspend.workflows.resume`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.freeze.resume`, `dell.interfaces.lifecycle.resume`.

_No parameters._

### `statistics`

Returns system usage and performance statistics. Includes resource utilization and runtime metrics.

**Implementation:** `suspend.plugins_suspend.workflows.statistics`

**Offered when:** node instances active: `all`; needs a node that implements `dell.interfaces.statistics.perfomance`.

_No parameters._

### `backup`

Creates a backup of the manager's data. Use this to save the current system state for later recovery.

**Implementation:** `suspend.plugins_suspend.workflows.backup`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.freeze.fs_prepare`, `dell.interfaces.snapshot.create`, `dell.interfaces.freeze.fs_finalize`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `snapshot_name` | *(untyped)* | no | `""` | Backup name/tag. |
| `snapshot_incremental` | *(untyped)* | no | `true` | Create incremental snapshots or full backup. By default created snapshots. |
| `snapshot_type` | *(untyped)* | no | `irregular` | The backup type, like 'daily' or 'weekly'. |
| `snapshot_rotation` | *(untyped)* | no | `1` | How many backups to keep around. |

### `restore`

Restores the manager from a previously created backup. Overwrites the current state with saved data.

**Implementation:** `suspend.plugins_suspend.workflows.restore`

**Offered when:** node instances active: `partial`, `none`; needs a node that implements `dell.interfaces.freeze.fs_prepare`, `dell.interfaces.snapshot.apply`, `dell.interfaces.freeze.fs_finalize`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `snapshot_name` | *(untyped)* | no | `""` | Backup name/tag. |
| `snapshot_incremental` | *(untyped)* | no | `true` | Create incremental snapshots or full backup. By default created snapshots. |

### `remove_backup`

Deletes a saved backup if the operation is supported. Use this to free storage or clean up old backups.

**Implementation:** `suspend.plugins_suspend.workflows.remove_backup`

**Note:** Unlike most workflows here, it has no availability rule, so it is always offered.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `snapshot_name` | *(untyped)* | no | `""` | Backup name/tag. |
| `snapshot_incremental` | *(untyped)* | no | `true` | Create incremental snapshots or full backup. By default created snapshots. |

### `scaleuplist`

Adds instances to specified nodes in bulk. Use this to scale out selected node types.

**Implementation:** `scalelist.plugins_scalelist.workflows.scaleuplist`

**Offered when:** node instances active: `all`, `partial`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `scalable_entity_properties` | *(untyped)* | no | `{}` | List properties for nodes |
| `scale_compute` | *(untyped)* | no | `false` | If a node name is passed as the `scalable_entity_properties` parameter and that node is contained (transitively) within a compute node and this property is 'true', operate on the compute node instead of the specified node. |
| `ignore_failure` | `boolean` | no | `false` |  |
| `ignore_rollback_failure` | `boolean` | no | `true` |  |
| `scale_transaction_field` | `string` | no | `_transaction_id` | Place to save transaction id created in same transaction. |
| `scale_transaction_value` | `string` | no | `""` | Optional, transaction value. |
| `node_sequence` | *(untyped)* | no | `false` | Optional, sequence of nodes for run for override relationships. |
| `rollback_on_failure` | `boolean` | no | `true` | Optional, rollback the deployment modification on failure. |

### `scaledownlist`

Removes instances from specified nodes in bulk. Use this to scale in selected node types.

**Implementation:** `scalelist.plugins_scalelist.workflows.scaledownlist`

**Offered when:** node instances active: `all`, `partial`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `scale_compute` | *(untyped)* | no | `false` | If a node name is passed as the `scale_node_name` parameter and that node is contained (transitively) within a compute node and this property is 'true', operate on the compute node instead of the specified node. |
| `ignore_failure` | `boolean` | no | `false` |  |
| `scale_transaction_field` | `string` | no | `_transaction_id` | Place to save transaction id created in same transaction. Optional, can be skiped if we need to remove instance without relation to initial transaction. |
| `scale_node_name` | `string` | no | `""` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: ""). |
| `scale_node_field` | *(untyped)* | no | `""` | Node runtime properties field name for search value, supported search by ['a', 'b'] on {'a': {'b': 'c'}} return 'c' |
| `scale_node_field_value` | *(untyped)* | no | `""` | Node runtime properties field value for search. Can be provided as list of possible values. |
| `force_db_cleanup` | *(untyped)* | no | `false` | Run DB cleanup directly if instances can't be deleted in one transaction. **This flag will do nothing as of 1.11.0. Deprecated feature.** |
| `all_results` | *(untyped)* | no | `false` | Get all instances for filter. Required 4.3+ manager. |
| `node_sequence` | *(untyped)* | no | `false` | Optional, sequence of nodes for run for override relationships. |
| `force_remove` | `boolean` | no | `true` | Optional, force remove node instances set for scale down based on transaction field. |
| `rollback_on_failure` | `boolean` | no | `true` | Optional, rollback the deployment modification on failure. |

### `update_operation_filtered`

Updates workflow operations using filters and parameters. Used to control which operations run and how they're applied.

**Implementation:** `scalelist.plugins_scalelist.workflows.execute_operation`

**Offered when:** node instances active: `all`, `partial`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation` | `string` | no | `dell.interfaces.lifecycle.update` | The name of the operation to execute (Default: dell.interfaces.lifecycle.update). |
| `operation_kwargs` | *(untyped)* | no | `{}` | A dictionary of keyword arguments that will be passed to the operation invocation (Default: {}). |
| `allow_kwargs_override` | *(untyped)* | no | `null` | A boolean describing whether overriding operations inputs defined in the blueprint by using inputs of the same name in the operation_kwargs parameter is allowed or not (Default: null [means that the default behavior, as defined by the workflows infrastructure, will be used]). |
| `run_by_dependency_order` | *(untyped)* | no | `false` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` | A list of type names. The operation will be executed only on node instances which are of these types or of types which (recursively) derive from them. An empty list means no filtering will take place and all type names are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_field` | *(untyped)* | no | `""` | Node runtime properties field name for search value, supported search by ['a', 'b'] on {'a': {'b': 'c'}} return 'c' |
| `node_field_value` | *(untyped)* | no | `""` | Node runtime properties field value for search. Can be provided as list of possible values. |

### `hook_workflow_run_filtered`

Updates hook execution using filters and parameters. Defines which hook logic should run under specific conditions.

**Implementation:** `plugins_hooks_workflow.plugins_hooks_workflow.tasks.run_workflow`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputs` | *(untyped)* | no | `{}` | Inputs for hook, e.g: deployment_id, workflow_id. Automaticly passed from |
| `logger_file` | *(untyped)* | no | `""` | duplicate logger output to separate file |
| `client_config` | *(untyped)* | no | `{}` | custom credentials for manager, by default is not required for use |
| `filter_by` | *(untyped)* | yes |  | key-value list, where: path is path to field for validate, values is list of possible values example: - path: ["workflow_id"] values: ["install"] - path: ["deployment_capabilities", "autouninstall", "value"] values: [true, "yes"] |
| `workflow_for_run` | *(untyped)* | no | `uninstall` | name workflow to run on deployment |
| `workflow_params` | *(untyped)* | no | `{}` | additional workflow parameters **Note:** Passed to the target workflow as keyword arguments. Workflow inputs must be nested under a parameters key. |

### `hook_workflow_rest`

Runs a workflow from a hook with defined filters. Useful for triggering workflows dynamically during execution.

**Implementation:** `rest.plugins_rest.tasks.execute_as_workflow`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputs` | *(untyped)* | no | `{}` | Inputs for hook, e.g: deployment_id, workflow_id. Automaticly passed from |
| `logger_file` | *(untyped)* | no | `""` | duplicate logger output to separate file |
| `properties` | *(untyped)* | no | `{}` | connection properties(same as properties in `dell.nodes.rest.Requests`) |
| `params` | *(untyped)* | no | `{}` | Template parameters. Default is empty dictionary. Merged with params from node properties and has 'ctx' key for current action context. |
| `template_file` | *(untyped)* | no | `""` | Absolute path to template file |
| `save_path` | *(untyped)* | no | `false` | Save result to runtime properties key. Default is directly save to runtime properties. |
| `prerender` | *(untyped)* | no | `false` | Prerender template before run calls jinja render=>yaml parse. Default is yaml parse=>jinja render. |
| `remove_calls` | *(untyped)* | no | `false` | Remove calls list from results. Default: save calls in runtime properties. |

### `hook_workflow_terminal`

Runs a terminal command through a REST call. Use for low-level CLI execution triggered remotely.

**Implementation:** `terminal.plugins_terminal.tasks.run_as_workflow`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `inputs` | *(untyped)* | no | `{}` | Inputs for hook, e.g: deployment_id, workflow_id. Automaticly passed from |
| `logger_file` | *(untyped)* | no | `""` | duplicate logger output to separate file |
| `terminal_auth` | [`dell.datatypes.terminal_auth`](inputs.md#delldatatypesterminal_auth) | no |  | terminal credentials, like example: user: <user name> password: <user password> ip: <host name> |
| `calls` | *(untyped)* | no | `[]` | List of calls to run |

### `alt_start`

The alternative version of the start operation workflow. Use this when custom logic is needed at the start.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.start`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.lifecycle.start`.

**Note:** In this release alt_start fails with a missing ignore_failure argument because the definition does not declare that parameter. Use another alt_ workflow, such as alt_configure or alt_create, until this is fixed.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.start`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |

### `alt_stop`

The alternative version of the stop operation workflow. Provides a custom shutdown process for resources.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.stop`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.lifecycle.stop`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.stop`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_precreate`

The alternative to the pre-create operation workflow. Use this to customize behavior before resource creation.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.precreate`

**Offered when:** node instances active: `partial`, `none`; needs a node that implements `dell.interfaces.lifecycle.precreate`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.precreate`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_create`

The alternative create operation workflow. Runs custom logic during the resource creation phase.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.create`

**Offered when:** node instances active: `partial`, `none`; needs a node that implements `dell.interfaces.lifecycle.create`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.create`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_configure`

The alternative to the configure operation workflow. Used to apply custom configuration logic.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.configure`

**Offered when:** node instances active: `partial`, `none`; needs a node that implements `dell.interfaces.lifecycle.configure`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.configure`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_poststart`

The alternative post-start operation workflow. Handles additional logic after the main start process completes.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.poststart`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.lifecycle.poststart`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.poststart`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_prestop`

The alternative to the pre-stop operation workflow. Executes custom logic before stopping a resource.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.prestop`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.lifecycle.prestop`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.prestop`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_delete`

The alternative to the delete operation workflow. Runs custom deletion logic for resources.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.delete`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.lifecycle.delete`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.delete`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `alt_postdelete`

The alternative post-delete operation workflow. Performs cleanup or final steps after a resource is deleted.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.postdelete`

**Offered when:** node instances active: `all`, `partial`; needs a node that implements `dell.interfaces.lifecycle.postdelete`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `operation_parms` | *(untyped)* | no | `{}` |  |
| `run_by_dependency_order` | *(untyped)* | no | `true` | A boolean describing whether the operation should execute on the relevant nodes according to the order of their relationships dependencies or rather execute on all relevant nodes in parallel (Default: false). |
| `type_names` | *(untyped)* | no | `[]` |  |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `dell.interfaces.lifecycle.postdelete`. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `ignore_failure` | *(untyped)* | no | `false` |  |

### `rollback_deprecated`

Runs the rollback workflow. Used to revert changes. This version is deprecated.

**Implementation:** `lifecycle_operations.plugins_rollback_workflow.workflows.rollback`

**Offered when:** node instances active: `all`, `partial`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `type_names` | `list` | no | `[]` | A list of type names. The operation will be executed only on node instances which are of these types or of types which (recursively) derive from them. An empty list means no filtering will take place and all type names are valid. |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid. |
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: [ ]). |
| `full_rollback` | *(untyped)* | no | `false` | Whether rollback to resolved state or full uninstall. |

### `batch_deploy_and_install`

Deploys and installs multiple deployments at once. Useful for bulk environment setup.

**Implementation:** `plugins_custom_workflow.plugins_custom_workflow.tasks.batch_deploy_and_install`

**Offered when:** node instances active: `none`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `blueprint_id` | `blueprint_id` | yes |  | The name of an already uploaded blueprint. |
| `parent_deployments` | `list` | yes |  | A list of deployments, which will be parents to the new deployments. One new deployment will be create from blueprint_id per parent deployment that is provided. |
| `group_id` | `string` | no | `""` | The new group ID. |
| `new_deployment_ids` | `list` | no | `[]` | The new new_deployment_ids. |
| `inputs` | `list` | no | `[]` | An ordered list of inputs that will be provided per new deployment. |
| `add_parent_labels` | `boolean` | no | `false` | Whether to automatically add parent csys-parent-id label. |
| `labels` | `list` | no | `[]` | An ordered list of labels that will be provided per new deployment. |

### `batch_deploy`

Deploys multiple deployments in one operation. Streamlines multi-environment provisioning.

**Implementation:** `plugins_custom_workflow.plugins_custom_workflow.tasks.batch_deploy`

**Offered when:** node instances active: `none`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `blueprint_id` | `blueprint_id` | yes |  | The name of an already uploaded blueprint. |
| `parent_deployments` | `list` | yes |  | A list of deployments, which will be parents to the new deployments. One new deployment will be create from blueprint_id per parent deployment that is provided. |
| `group_id` | `string` | no | `""` | The new group ID. |
| `new_deployment_ids` | `list` | no | `[]` | The new new_deployment_ids. |
| `inputs` | `list` | no | `[]` | An ordered list of inputs that will be provided per new deployment. |
| `labels` | `list` | no | `[]` | An ordered list of labels that will be provided per new deployment. **Note:** add_parent_labels is declared only on batch_deploy_and_install, although the batch_deploy code also reads it. |

### `batch_install`

Installs multiple deployments in a single action. Use this to complete provisioning across deployments at scale.

**Implementation:** `plugins_custom_workflow.plugins_custom_workflow.tasks.batch_install`

**Offered when:** node instances active: `none`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `group_id` | `string` | yes |  | The new group ID. |
