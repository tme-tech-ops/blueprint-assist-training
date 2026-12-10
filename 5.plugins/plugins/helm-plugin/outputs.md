---
title: "Helm Plugin: Outputs"
---


# Helm Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **1.4.4.0**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.helm.Binary`

| Runtime property | Type | Description |
|---|---|---|
| `HELM_CACHE_HOME` | `string` | The value for the HELM_CACHE_HOME environment variable during execution. |
| `HELM_CONFIG_HOME` | `string` | The value for the HELM_CONFIG_HOME environment variable during execution. |
| `HELM_DATA_HOME` | `string` | The value for the HELM_DATA_HOME environment variable during execution. |
| `executable_path` | `string` | The path to the helm executable. |

### `dell.nodes.helm.Release`

| Runtime property | Type | Description |
|---|---|---|
| `HELM_CACHE_HOME` | `string` | The value for the HELM_CACHE_HOME environment variable during execution. |
| `HELM_CONFIG_HOME` | `string` | The value for the HELM_CONFIG_HOME environment variable during execution. |
| `HELM_DATA_HOME` | `string` | The value for the HELM_DATA_HOME environment variable during execution. |
| `executable_path` | `string` | The path to the helm executable. |
| `list_output` | `list` | **Declared, but the plugin code never writes it.** The output of "helm repo list --json". **Note:** Only Repo nodes write list_output. |
| `kubernetes_status` | `dict` | The Kubernetes API GET response for each of the resources created. |
| `status_output` | `dict` | The output of "helm status release_name -o=json". |

### `dell.nodes.helm.Repo`

| Runtime property | Type | Description |
|---|---|---|
| `HELM_CACHE_HOME` | `string` | The value for the HELM_CACHE_HOME environment variable during execution. |
| `HELM_CONFIG_HOME` | `string` | The value for the HELM_CONFIG_HOME environment variable during execution. |
| `HELM_DATA_HOME` | `string` | The value for the HELM_DATA_HOME environment variable during execution. |
| `executable_path` | `string` | The path to the helm executable. |
| `list_output` | `list` | The output of "helm repo list --json". |
| `repo_name` | `string` | Name of the currently registered repository. Set by the start (add) and update operations. |

### `dell.nodes.helm.Registry`

| Runtime property | Type | Description |
|---|---|---|
| `HELM_CACHE_HOME` | `string` | The value for the HELM_CACHE_HOME environment variable during execution. |
| `HELM_CONFIG_HOME` | `string` | The value for the HELM_CONFIG_HOME environment variable during execution. |
| `HELM_DATA_HOME` | `string` | The value for the HELM_DATA_HOME environment variable during execution. |
| `executable_path` | `string` | The path to the helm executable. |
| `registry_url` | `string` | Host URL of the currently logged-in registry. Set by the start (login) and update operations. |

## Additional runtime properties found in code

A static scan found **3** further runtime properties written by the plugin code. They are grouped by source module, not node type. See the plugin overview for which ones to rely on.

| Runtime property | Set in module(s) | Notes |
|---|---|---|
| `diff` | `ne_helm` |  |
| `install_output` | `ne_helm` |  |
| `repo_list` | `ne_helm` |  |

> Properties set from variables or constants (not literal names) aren't detected by the scan. Known ones are listed in the next section.

## Runtime properties written by code but not found by the scan

Confirmed by reading the plugin code. The names are set through variables or constants, so the static scan does not detect them.

| Runtime property | Node type(s) | Notes |
|---|---|---|
| `aws_cli_venv` | Release | Internal. Path of the venv holding the AWS CLI, created when the cluster uses AWS authentication. |
