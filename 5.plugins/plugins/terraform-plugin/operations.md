---
title: "Terraform Plugin: Operations"
---


# Terraform Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.2.4.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.terraform`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `tf.plugins_tf.tasks.install` |  |
| `dell.interfaces.lifecycle` | `delete` | `tf.plugins_tf.tasks.uninstall` |  |

### `dell.nodes.terraform.Module`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `tf.plugins_tf.tasks.check_status` |  |
| `dell.interfaces.lifecycle` | `create` | `tf.plugins_tf.tasks.setup_linters` |  |
| `dell.interfaces.lifecycle` | `configure` | `tf.plugins_tf.tasks.apply` |  |
| `dell.interfaces.lifecycle` | `start` | `tf.plugins_tf.tasks.state_pull` |  |
| `dell.interfaces.lifecycle` | `delete` | `tf.plugins_tf.tasks.destroy` |  |
| `dell.interfaces.lifecycle` | `pull` | `tf.plugins_tf.tasks.state_pull` |  |
| `dell.interfaces.lifecycle` | `heal` | `tf.plugins_tf.tasks.reload_template` |  |
| `dell.interfaces.lifecycle` | `update` | `tf.plugins_tf.tasks.reload_template` | `source` = `{"get_attribute": ["SELF", "last_source_location"]}`, `source_path` = `{"get_property": ["SELF", "resource_config", "source_path"]}`, `variables` = `{"get_property": ["SELF", "resource_config", "variables"]}`, `environment_variables` = `{"get_property": ["SELF", "resource_config", "environment_variables"]}`, `destroy_previous` = `false` |
| `dell.interfaces.lifecycle` | `check_drift` | `tf.plugins_tf.tasks.check_drift` |  |
| `terraform` | `pull` | `tf.plugins_tf.tasks.state_pull` |  |
| `terraform` | `plan` | `tf.plugins_tf.tasks.plan` | `source` = `{"get_property": ["SELF", "resource_config", "source"]}`, `source_path` = `{"get_property": ["SELF", "resource_config", "source_path"]}`, `force` = `false` |
| `terraform` | `tfsec` | `tf.plugins_tf.tasks.tfsec` | `tfsec_config` = `{"get_property": ["SELF", "tfsec_config"]}` |
| `terraform` | `tflint` | `tf.plugins_tf.tasks.tflint` | `tflint_config` = `{"get_property": ["SELF", "tflint_config"]}` |
| `terraform` | `terratag` | `tf.plugins_tf.tasks.terratag` | `terratag_config` = `{"get_property": ["SELF", "terratag_config"]}` |
| `terraform` | `reload` | `tf.plugins_tf.tasks.reload_template` | `source` = `{"get_attribute": ["SELF", "last_source_location"]}`, `source_path` = `{"get_property": ["SELF", "resource_config", "source_path"]}`, `variables` = `{"get_property": ["SELF", "resource_config", "variables"]}`, `environment_variables` = `{"get_property": ["SELF", "resource_config", "environment_variables"]}`, `destroy_previous` = `false` |
| `terraform` | `refresh` | `tf.plugins_tf.tasks.state_pull` |  |
| `terraform` | `import_resource` | `tf.plugins_tf.tasks.import_resource` | `source` = `{"get_attribute": ["SELF", "last_source_location"]}`, `source_path` = `{"get_property": ["SELF", "resource_config", "source_path"]}`, `variables` = `{}`, `environment_variables` = `{}`, `resource_address` = `""`, `resource_id` = `""` |
| `terraform` | `infracost` | `tf.plugins_tf.tasks.infracost` | `infracost_config` = `{"get_property": ["SELF", "infracost_config"]}` |
| `terraform` | `opa` | `tf.plugins_tf.tasks.evaluate_opa_policy` | `decision` = `terraform/deny`, `opa_config` = `{"get_property": ["SELF", "opa_config"]}` |
| `terraform` | `migrate_state` | `tf.plugins_tf.tasks.migrate_state` | `backend` = `{"get_property": ["SELF", "resource_config", "backend"]}`, `backend_config` = `{}` |

## Relationships

| Relationship | Derived from | Source operations | Target operations |
|---|---|---|---|
| `dell.relationships.terraform.run_on_host` | `dell.relationships.connected_to` | `preconfigure` | *(none)* |

### `dell.relationships.terraform.run_on_host`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `tf.plugins_tf.tasks.set_directory_config` |  |

## Workflows

### `refresh_terraform_resources`

Refreshes state with "terraform_state_pull" and triggers a plan. Outputs are stored in runtime properties for downstream use.

**Implementation:** `tf.plugins_tf.workflows.refresh_resources`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.terraform.Module`; needs a node that implements `terraform.refresh`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |

### `terraform_plan`

Generates an execution plan using "terraform plan". Plain text output in saved in "plain_text_plan".

**Implementation:** `tf.plugins_tf.workflows.terraform_plan`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.terraform.Module`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |
| `source` | *(untyped)* | no | `""` |  |
| `source_path` | `string` | no | `""` |  |
| `variables` | `dict` | no | `{}` |  |
| `environment_variables` | `dict` | no | `{}` |  |

### `reload_terraform_template`

Applies the current configuration using "terraform_apply". Executes changes defined in the loaded Terraform template.

**Implementation:** `tf.plugins_tf.workflows.reload_resources`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.terraform.Module`; needs a node that implements `terraform.reload`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |
| `source` | *(untyped)* | no | `""` |  |
| `source_path` | `string` | no | `""` |  |
| `variables` | `dict` | no | `{}` |  |
| `environment_variables` | `dict` | no | `{}` |  |
| `destroy_previous` | `boolean` | no | `false` |  |
| `force` | `boolean` | no | `false` | Force apply without matching previous plan. |

### `update_terraform_binary`

Updates the Terraform binary used in this environment. Downloads or copies the binary and saves the path in "executable_path".

**Implementation:** `tf.plugins_tf.workflows.update_terraform_binary`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.terraform`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |
| `installation_source` | `string` | yes |  | The URL to downlowd the new binary from. |

### `import_terraform_resource`

Imports an existing resources using "terraform_import". Adds the resource to the current Terraform state.

**Implementation:** `tf.plugins_tf.workflows.import_resource`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.terraform.Module`; needs a node that implements `terraform.import_resource`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |
| `source` | *(untyped)* | no | `""` |  |
| `source_path` | `string` | no | `""` |  |
| `variables` | `dict` | no | `{}` |  |
| `environment_variables` | `dict` | no | `{}` |  |
| `resource_address` | `string` | yes |  | the address to import the resource to inside terraform module. |
| `resource_id` | `string` | yes |  | resource-specific ID to identify that resource being imported. |

### `run_infracost`

Estimates cost using Infracost. Runs the Infracost CLI to calculate infrastructure cost projections.

**Implementation:** `tf.plugins_tf.workflows.run_infracost`

**Offered when:** node instances active: `all`, `partial`; needs a node of type `dell.nodes.terraform.Module`; needs a node that implements `terraform.infracost`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |
| `source` | *(untyped)* | no | `""` |  |
| `source_path` | `string` | no | `""` |  |
| `variables` | `dict` | no | `{}` |  |
| `environment_variables` | `dict` | no | `{}` |  |
| `infracost_config` | [`dell.types.terraform.infracost`](inputs.md#delltypesterraforminfracost) | no | `{}` | infracost specific config, the value here could be one of these choices: - `{}`: it will take the values from runtime-properties/properties - default_value: it will check the changes against the runtime-properties/properties if it has override values it will take them Note about enable property it is not considered here as it is enabled by default |

### `migrate_state`

**Implementation:** `tf.plugins_tf.workflows.migrate_state`

**Offered when:** needs a node that implements `terraform.migrate_state`.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `node_instance_ids` | `list` | no | `[]` | A list of node instance ids. The operation will be executed only on the node instances specified. An empty list means no filtering will take place and all node instances are valid (Default: []). |
| `node_ids` | `list` | no | `[]` | A list of node ids. The operation will be executed only on node instances which are instances of these nodes. An empty list means no filtering will take place and all nodes are valid (Default: []). Constraint `has_operation`: `terraform.refresh`. |
| `backend` | [`dell.types.terraform.Backend`](inputs.md#delltypesterraformbackend) | no |  | A backend config as may be provided in the node template properties. For example, for azurerm: name: azurerm options: storage_account_name: mysa container_name: mycontainer key: mykey.tfstate resource_group_name: myrg |
| `backend_config` | `dict` | no | `{}` | Key, value pairs that will be passed to init as the args terraform init -backend-config="key=value". |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- The OPA operation (`terraform.opa`) declares only `decision` and `opa_config`. Undeclared keyword arguments such as `variables` are still passed to the Terraform setup, which merges them into the stored variables before planning.
