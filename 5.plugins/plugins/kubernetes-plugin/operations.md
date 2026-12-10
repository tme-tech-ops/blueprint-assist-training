---
title: "Kubernetes Plugin: Operations"
---


# Kubernetes Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **3.4.3.5**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `kubernetes.plugins_kube.tasks.operations.resource_read_check_status` |  |
| `dell.interfaces.validation` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.resource_read_check_drift` |  |
| `dell.interfaces.lifecycle` | `create` | `kubernetes.plugins_kube.tasks.operations.resource_create` |  |
| `dell.interfaces.lifecycle` | `poststart` | `kubernetes.plugins_kube.tasks.operations.resource_read` |  |
| `dell.interfaces.lifecycle` | `update` | `kubernetes.plugins_kube.tasks.operations.resource_update` |  |
| `dell.interfaces.lifecycle` | `delete` | `kubernetes.plugins_kube.tasks.operations.resource_delete` |  |
| `dell.interfaces.lifecycle` | `pull` | `kubernetes.plugins_kube.tasks.operations.resource_read` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.resource_read_check_drift` |  |

### `dell.nodes.kubernetes.resources.CustomBlueprintDefinedResource`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `kubernetes.plugins_kube.tasks.operations.custom_check_status` |  |
| `dell.interfaces.validation` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.custom_check_drift` | **Note:** This type overrides only create, delete, check_status and check_drift. poststart, update and pull are inherited from its parent type. |
| `dell.interfaces.lifecycle` | `create` | `kubernetes.plugins_kube.tasks.operations.custom_resource_create` |  |
| `dell.interfaces.lifecycle` | `delete` | `kubernetes.plugins_kube.tasks.operations.custom_resource_delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.custom_check_drift` | **Note:** This type overrides only create, delete, check_status and check_drift. poststart, update and pull are inherited from its parent type. |

### `dell.nodes.kubernetes.resources.FileDefinedResource`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `kubernetes.plugins_kube.tasks.operations.file_resource_check_status` |  |
| `dell.interfaces.validation` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.file_resource_check_drift` |  |
| `dell.interfaces.lifecycle` | `create` | `kubernetes.plugins_kube.tasks.operations.file_resource_create` |  |
| `dell.interfaces.lifecycle` | `poststart` | `kubernetes.plugins_kube.tasks.operations.file_resource_read` |  |
| `dell.interfaces.lifecycle` | `update` | `kubernetes.plugins_kube.tasks.operations.file_resource_update` |  |
| `dell.interfaces.lifecycle` | `delete` | `kubernetes.plugins_kube.tasks.operations.file_resource_delete` |  |
| `dell.interfaces.lifecycle` | `pull` | `kubernetes.plugins_kube.tasks.operations.file_resource_read` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.file_resource_check_drift` |  |

### `dell.nodes.kubernetes.resources.MultipleFileDefinedResources`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_check_status` |  |
| `dell.interfaces.validation` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_check_drift` |  |
| `dell.interfaces.lifecycle` | `create` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_create` |  |
| `dell.interfaces.lifecycle` | `poststart` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_read` |  |
| `dell.interfaces.lifecycle` | `update` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_update` |  |
| `dell.interfaces.lifecycle` | `delete` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_delete` |  |
| `dell.interfaces.lifecycle` | `pull` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_read` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `kubernetes.plugins_kube.tasks.operations.multiple_file_resource_check_drift` |  |

### `dell.nodes.kubernetes.resources.SharedCluster`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `kubernetes.plugins_kube.tasks.operations.get_token_status` |  |
| `dell.interfaces.lifecycle` | `start` | `kubernetes.plugins_kube.tasks.operations.create_token` |  |
| `dell.interfaces.lifecycle` | `poststart` | `kubernetes.plugins_kube.tasks.operations.read_token` |  |
| `dell.interfaces.lifecycle` | `stop` | `kubernetes.plugins_kube.tasks.operations.delete_token` |  |
| `dell.interfaces.lifecycle` | `pull` | `kubernetes.plugins_kube.tasks.operations.read_token` |  |

## Relationships

| Relationship | Derived from | Source operations | Target operations |
|---|---|---|---|
| `dell.relationships.kubernetes.connected_to_shared_cluster` | `dell.relationships.connected_to` | *(none)* | *(none)* |

### `dell.relationships.kubernetes.connected_to_shared_cluster`

This relationship defines **no operations**, so connecting two nodes with it runs nothing by itself.

**Note:** Declarative only. Resources connected with it read the shared cluster's runtime properties for their client configuration.

## Workflows

### `update_resource_definition`

Applies changes to an existing Kubernetes resource. Use this to update specs like deployments or services without deleting or reinstalling the resource.

**Implementation:** `kubernetes.plugins_kube.workflows.update_resource_definition`

**Offered when:** needs a node that implements `poststart`, `update`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_id` | `node_instance` | yes |  | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). **Note:** Takes a single node instance ID, not a list. |
| `resource_definition_changes` | `dict` | yes |  | The changes to the resource definition that you are making. |

### `refresh_and_store_token`

Refreshes Kubernetes (or other service) token and saves it to secret storage.

**Implementation:** `kubernetes.plugins_kube.workflows.refresh_and_store_token`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.kubernetes.resources.SharedCluster`; needs a node that implements `poststart`, `check_drift`, `update`, `delete`, `create`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `kubernetes_cluster_node_instance_id` | `string` | no | `eks_cluster` |  |
| `deployment_capability_name` | `string` | no | `connection_details` |  |
| `service_account_node_instance_id` | `string` | no | `new_service_account` |  |
| `secret_token_node_instance_id` | `string` | no | `secret` |  |
| `store_token_and_kubeconfig_id` | `string` | no | `store_token_and_kubeconfig` |  |
