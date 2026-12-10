---
title: "Terraform Plugin: Outputs"
---


# Terraform Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **1.2.4.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.terraform`

| Runtime property | Type | Description |
|---|---|---|
| `executable_path` | `string` | The path to the terraform executable. |
| `plugins_dir` | `string` | The path where any terraform provider files will be downloaded to. |
| `storage_path` | `string` | The path where any files that terraform requires to store will be saved to. |

### `dell.nodes.terraform.Module`

| Runtime property | Type | Description |
|---|---|---|
| `executable_path` | `string` | The path to the terraform executable. |
| `plugins_dir` | `string` | The path where any terraform provider files will be downloaded to. |
| `storage_path` | `string` | The path where any files that terraform requires to store will be saved to. |
| `drifts` | `dict` | Resources with drifts and a mapping representation of the drifts. |
| `is_drifted` | `dict` | If there are drifts. **Note:** Declared as dict, but the code writes a boolean (true or false). |
| `outputs` | `dict` | The outputs of the terraform module. |
| `previous_tf_state_file` | `string` | The state file for the previous terraform apply run. |
| `resource_config` | `dict` | This is a copied and rendered version of the last used resource_config node property. |
| `resources` | `dict` | Resources that were created during apply. |
| `state` | `dict` | The JSON output of the terraform state. |
| `terraform_version` | `dict` | A JSON representation of the terraform version. **Note:** Includes terraform_outdated when the installed Terraform is older than the version the plugin expects. |

## Additional runtime properties found in code

A static scan found **12** further runtime properties written by the plugin code. They are grouped by source module, not node type. See the plugin overview for which ones to rely on.

| Runtime property | Set in module(s) | Notes |
|---|---|---|
| `infracost` | `ne_tf` |  |
| `infracost_config` | `ne_tf` |  |
| `opa_config` | `ne_tf` |  |
| `opa_evaluation_result` | `ne_tf` |  |
| `opa_evaluation_result_json` | `ne_tf` |  |
| `plain_text_infracost` | `ne_tf` |  |
| `plain_text_plan` | `ne_tf` |  |
| `plan` | `ne_tf` |  |
| `terraform_source` | `ne_tf` |  |
| `terratag_config` | `ne_tf` |  |
| `tflint_config` | `ne_tf` |  |
| `tfsec_config` | `ne_tf` |  |

> Properties set from variables or constants (not literal names) aren't detected by the scan. The plugin overview lists those where known.
