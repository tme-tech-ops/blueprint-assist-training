---
title: "Helm Plugin: Operations"
---


# Helm Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.4.4.0**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.helm.Binary`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `helm.plugins_helm.tasks.check_status_binary` |  |
| `dell.interfaces.validation` | `check_drift` | `helm.plugins_helm.tasks.binary_check_drift` |  |
| `dell.interfaces.lifecycle` | `create` | `helm.plugins_helm.tasks.install_binary` |  |
| `dell.interfaces.lifecycle` | `poststart` | `helm.plugins_helm.tasks.check_status_binary` |  |
| `dell.interfaces.lifecycle` | `delete` | `helm.plugins_helm.tasks.uninstall_binary` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `helm.plugins_helm.tasks.binary_check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `helm.plugins_helm.tasks.restore_binary_version` |  |

### `dell.nodes.helm.Release`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `helm.plugins_helm.tasks.check_release_status` |  |
| `dell.interfaces.validation` | `check_drift` | `helm.plugins_helm.tasks.check_release_drift` |  |
| `dell.interfaces.lifecycle` | `start` | `helm.plugins_helm.tasks.install_release` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `poststart` | `helm.plugins_helm.tasks.check_release_status` |  |
| `dell.interfaces.lifecycle` | `delete` | `helm.plugins_helm.tasks.uninstall_release` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `check_drift` | `helm.plugins_helm.tasks.check_release_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `helm.plugins_helm.tasks.install_release` | `flags` = `[]` |
| `helm` | `upgrade_release` | `helm.plugins_helm.tasks.upgrade_release` | `chart` = `""`, `flags` = `[]`, `set_values` = `[]`, `values_file` = `""` |
| `helm` | `pull` | `helm.plugins_helm.tasks.pull_chart` | `chart` = `""`, `flags` = `[]` |
| `helm` | `push` | `helm.plugins_helm.tasks.push_chart` | `chart` = `""`, `flags` = `[]` |

### `dell.nodes.helm.Repo`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `helm.plugins_helm.tasks.repo_list` |  |
| `dell.interfaces.validation` | `check_drift` | `helm.plugins_helm.tasks.repo_check_drift` |  |
| `dell.interfaces.lifecycle` | `start` | `helm.plugins_helm.tasks.add_repo` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `delete` | `helm.plugins_helm.tasks.remove_repo` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `update` | `helm.plugins_helm.tasks.repo_update_config` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `check_drift` | `helm.plugins_helm.tasks.repo_check_drift` |  |
| `helm` | `update_repo` | `helm.plugins_helm.tasks.update_repo` | `flags` = `[]` |

### `dell.nodes.helm.Registry`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `helm.plugins_helm.tasks.registry_check_status` |  |
| `dell.interfaces.validation` | `check_drift` | `helm.plugins_helm.tasks.registry_check_drift` |  |
| `dell.interfaces.lifecycle` | `start` | `helm.plugins_helm.tasks.registry_login` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `delete` | `helm.plugins_helm.tasks.registry_logout` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `update` | `helm.plugins_helm.tasks.registry_update_config` | `flags` = `[]` |
| `dell.interfaces.lifecycle` | `check_drift` | `helm.plugins_helm.tasks.registry_check_drift` |  |

## Relationships

| Relationship | Derived from | Source operations | Target operations |
|---|---|---|---|
| `dell.relationships.helm.run_on_host` | `dell.relationships.connected_to` | `preconfigure` | *(none)* |
| `dell.relationships.helm.connected_to_shared_cluster` | `dell.relationships.connected_to` | *(none)* | *(none)* |

### `dell.relationships.helm.run_on_host`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `helm.plugins_helm.tasks.inject_env_properties` |  |

### `dell.relationships.helm.connected_to_shared_cluster`

This relationship defines **no operations**, so connecting two nodes with it runs nothing by itself.

**Note:** Declarative only. It runs no operations.

## Workflows

### `update_repositories`

Refreshes Helm chart repositories. Runs Helm repository update in the environment where Helm is configured.

**Implementation:** `helm.plugins_helm.workflows.update_repositories`

**Offered when:** needs a node that implements `helm.update_repo`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_id` | `node_instance` | yes |  | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: [ ]). |
| `flags` | *(untyped)* | no | `[]` | Flags to add only to `helm install` command. The format is the same as "flags". **Note:** For this workflow the flags are passed to helm repo update, not helm install. The definition reuses the upgrade_release description. |

### `upgrade_release`

Upgrades the release with new or updated chart values. Runs Helm repository upgrade in the configured environment.

**Implementation:** `helm.plugins_helm.workflows.upgrade_release`

**Offered when:** needs a node that implements `helm.upgrade_release`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_id` | `node_instance` | yes |  | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: [ ]). |
| `chart` | *(untyped)* | yes (has default) | `""` | The chart to upgrade the release with. The chart argument can be either: a chart reference('example/mariadb'), a packaged chart, or a fully qualified URL. **Note:** Must be set. The workflow fails when chart is empty, even though the definition gives an empty default. |
| `flags` | *(untyped)* | no | `[]` | Flags to add only to `helm install` command. The format is the same as "flags". **Note:** Passed to helm upgrade. |
| `set_values` | *(untyped)* | no | `[]` | List of variables names and values to set. For example: - name: x value: y - name: a value: b It equals to --set x=y --set a=b in helm command. |
| `values_file` | `string` | no | `""` | Path to values files. |
