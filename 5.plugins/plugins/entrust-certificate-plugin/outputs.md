---
title: "Entrust Certificate Plugin: Outputs"
---


# Entrust Certificate Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **1.0.0.1**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.entrust.Certificate`

| Runtime property | Type | Description |
|---|---|---|
| `resource_id` | `string` | Resource identifier in external system (serial number) |
| `resource_state` | `string` | Resource state (created, active, revoked, expired) |
| `manage_lifecycle` | `boolean` | Whether the plugin manages the resource's full lifecycle |
| `serial_number` | `string` | Certificate serial number |
| `vault_secret_path` | `string` | DAP secret key where the certificate can be retrieved |
| `vault_type` | `string` | Vault operation mode (update or create) |
| `issued_at` | `string` | Certificate issuance timestamp |
| `expires_at` | `string` | Certificate expiration timestamp |
| `remaining_validity_days` | `integer` | Remaining validity in days |
| `status` | `string` | Certificate status (valid, expired, expiring_soon, revoked) |

## Additional runtime properties found in code

_The static scan found no runtime properties beyond those declared above. It cannot detect names set from variables or constants._
