---
title: "Utilities Plugin: Outputs"
---


# Utilities Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **3.2.6.1**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.CloudInit.CloudConfig`

| Runtime property | Type | Description |
|---|---|---|
| `cloud_config` | `string` | String representation of the cloud config. |
| `json_config` | `string` | Dict representation of the cloud config. **Note:** Written as a JSON string. |
| `resource_config` | `string` | The current version of the node property. **Note:** Written as a dictionary, despite the declared type. |

### `dell.nodes.ConfigurationLoader`

| Runtime property | Type | Description |
|---|---|---|
| `params` | `string` | JSON or map represenation of the parameters_json. **Note:** Written as a dictionary parsed from parameters_json, despite the declared type. |

### `dell.nodes.keys.RSAKey`

| Runtime property | Type | Description |
|---|---|---|
| `secret_key_name` | `string` | The name of the secret to create. |
| `secrets_key_owner` | `boolean` | Indicates if the node created the secret. |
| `private_key_path` | `string` | Path to the private key file if it was created. |
| `public_key_path` | `string` | Path to the public key file if it was created. |

### `dell.nodes.ftp`

| Runtime property | Type | Description |
|---|---|---|
| `files` | `list` | List of file names that have been uploaded. |

### `dell.nodes.secrets.Writer`

| Runtime property | Type | Description |
|---|---|---|
| `data` | `dict` | The values of the entries. |
| `do_not_delete` | `boolean` | The value of the do_not_delete property. |

### `dell.nodes.secrets.Reader`

| Runtime property | Type | Description |
|---|---|---|
| `data` | `dict` | The values of the entries. |

### `dell.nodes.resources.List`

| Runtime property | Type | Description |
|---|---|---|
| `resource_config` | `list` | The values of the resource_config node property. |
| `free_resources` | `list` | Resources which have not been assigned. |
| `reservations` | `dict` | Resources which have been assigned. **Note:** A list of {instance_id, value} entries, despite the declared type. |
| `reservation` | `string` | Queued reservation. **Note:** Written only on ListItem nodes, not on List. |

### `dell.nodes.resources.ModifiedIso`

| Runtime property | Type | Description |
|---|---|---|
| `modified_iso_path` | `string` | The path to the ISO. |
| `iso_path` | `string` | The manager path to original iso |
| `output_iso_path` | `string` | The manager path to output iso |
| `new_directories` | *(untyped)* | The list of new directories which should be added to file system. https://clalancette.github.io/pycdlib/example-walking-iso-filesystem.html Must including keys: iso_path, rr_name (only for rocky ridge iso), joliet_path (only for joliet iso), file_mode (only for rocky ridge iso), udf_path (only for udf iso) |
| `new_files` | *(untyped)* | The list of new files which should be added to file system. https://clalancette.github.io/pycdlib/example-walking-iso-filesystem.html Must including keys: iso_path, file_context(context of file), rr_name (only for rocky ridge iso), joliet_path (only for joliet iso), file_mode (only for rocky ridge iso), udf_path (only for udf iso) |

## Additional runtime properties found in code

A static scan found **1** further runtime properties written by the plugin code. They are grouped by source module, not node type. See the plugin overview for which ones to rely on.

| Runtime property | Set in module(s) | Notes |
|---|---|---|
| `downloaded_resource_path` | `ne_external_resource` |  |

> Properties set from variables or constants (not literal names) aren't detected by the scan. Known ones are listed in the next section.

## Runtime properties written by code but not found by the scan

Confirmed by reading the plugin code. The names are set through variables or constants, so the static scan does not detect them.

| Runtime property | Node type(s) | Notes |
|---|---|---|
| `public_key_export` | RSAKey | Public key value, when exported to runtime properties. |
| `private_key_export` | RSAKey | Private key value, when exported to runtime properties. Treat as sensitive. |
| `files_to_delete` | ftp | Internal. Files removed from the server by the next update. |
| `result_properties` | Requests, BunchRequests | Values extracted from responses with response_translation. |
| `calls` | Requests, BunchRequests | The calls made, as rendered from the template. |
| `save_path` | Requests, BunchRequests | Where the response was saved, when save_path is set. |
| `old_params` | ConfigurationLoader | Parameters before the last configuration_update. |
| `diff_params` | ConfigurationLoader | Parameter names that changed in the last configuration_update. |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- `ctx` is a template variable available to REST and Terminal templates, not a runtime property.
- REST, Terminal, Cloud-init and FTP nodes also keep an internal `_finished_operations` map. It is declared only on the Terminal node type.
