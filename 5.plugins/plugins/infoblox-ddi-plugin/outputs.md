---
title: "Infoblox DDI Plugin: Outputs"
---


# Infoblox DDI Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **1.0.0.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.infoblox.IPAllocation`

| Runtime property | Type | Description |
|---|---|---|
| `allocated_ip` | `string` | IPv4 address allocated from the Infoblox IPAM pool. |
| `allocated_ref` | `string` | Infoblox object reference for the fixedaddress record. |
| `ipam_network` | `string` | CIDR network the IP was allocated from. |
| `infoblox_audit_log` | `list` | Ordered list of structured audit events for this node instance. Each event includes event_id, timestamp, operation, resource_type, resource_id, resource_ref, status, actor, details, and error. |
| `audit_query_result` | `list` | Result of the most recent audit_query operation. |

### `dell.nodes.infoblox.DNSRecord`

| Runtime property | Type | Description |
|---|---|---|
| `dns_ref` | `string` | Infoblox object reference for the DNS record. |
| `fqdn` | `string` | Fully-qualified domain name of the created record. |
| `record_type` | `string` | Record type that was created (A, AAAA, PTR, CNAME, TXT). |
| `infoblox_audit_log` | `list` | Ordered list of structured audit events for this node instance. Each event includes event_id, timestamp, operation, resource_type, resource_id, resource_ref, status, actor, details, and error. |
| `audit_query_result` | `list` | Result of the most recent audit_query operation. |

### `dell.nodes.infoblox.NamingPolicy`

| Runtime property | Type | Description |
|---|---|---|
| `validated_hostname` | `string` | Hostname that passed validation. |
| `validation_status` | `string` | Validation outcome - 'passed' when all checks passed. |

### `dell.nodes.infoblox.DHCPOption`

| Runtime property | Type | Description |
|---|---|---|
| `dhcp_ref` | `string` | Infoblox object reference for the configured network. |
| `dhcp_network` | `string` | CIDR network the DHCP options were applied to. |
| `infoblox_audit_log` | `list` | Ordered list of structured audit events for this node instance. Each event includes event_id, timestamp, operation, resource_type, resource_id, resource_ref, status, actor, details, and error. |
| `audit_query_result` | `list` | Result of the most recent audit_query operation. |

### `dell.nodes.infoblox.Network`

| Runtime property | Type | Description |
|---|---|---|
| `network_ref` | `string` | Infoblox object reference for the created network. |
| `network` | `string` | CIDR of the created network. |
| `network_view` | `string` | Network view in which the network was created. |
| `infoblox_audit_log` | `list` | Ordered list of structured audit events for this node instance. |

### `dell.nodes.infoblox.NetworkDiscovery`

| Runtime property | Type | Description |
|---|---|---|
| `discovered_networks` | `list` | List of discovered networks with full details. Each entry is a dict with keys: network (CIDR), _ref (Infoblox reference), network_view, extattrs (extensible attributes including gateway_address if set), options (DHCP options including routers/gateway), and gateway (extracted gateway address from extattrs or DHCP options). Returned by lookup_by_vsphere_name operation. For the basic discover operation, only network, _ref, and network_view are included. **Note:** Two shapes. Discover mode entries have network, _ref and network_view. Lookup mode entries have network, _ref, extattrs, options and gateway, with no network_view. |
| `network_count` | `integer` | Total number of networks discovered. |
| `vsphere_network_name` | `string` | vSphere network name that was looked up. |
| `discovered_cidrs` | `list` | List of CIDR blocks tagged with the vsphere_network_name. Returned by the lookup_by_vsphere_name operation. |
| `cidr_count` | `integer` | Total number of CIDRs discovered for the vSphere network name. |
| `network_cidr` | `string` | The CIDR that was looked up (returned by lookup_by_cidr operation). |
| `network_ref` | `string` | Infoblox object reference for the network (returned by lookup_by_cidr). |
| `extattrs` | `dict` | Extensible attributes on the network, including gateway_address if set. Returned by lookup_by_cidr operation. |
| `options` | `list` | DHCP options configured on the network, including routers (gateway). Returned by lookup_by_cidr operation. |
| `gateway` | `string` | Gateway address extracted from the network. Checks gateway_address extensible attribute first, then falls back to DHCP routers option. Returned by lookup_by_cidr and lookup_by_vsphere_name operations. |
| `infoblox_audit_log` | `list` | Ordered list of structured audit events for this node instance. |

### `dell.nodes.infoblox.ExtensibleAttribute`

| Runtime property | Type | Description |
|---|---|---|
| `attribute_name` | `string` | Name of the created attribute. |
| `attribute_type` | `string` | Type of the created attribute. |
| `attribute_ref` | `string` | Infoblox object reference for the attribute definition. |
| `deleted` | `boolean` | True when the attribute was successfully deleted. |

### `dell.nodes.infoblox.NetworkExtensibleAttribute`

| Runtime property | Type | Description |
|---|---|---|
| `network_cidr` | `string` | CIDR of the network that was updated. |
| `network_view` | `string` | Network view containing the network. |
| `network_ref` | `string` | Infoblox object reference for the network. |
| `extattrs` | `dict` | Final merged extensible attributes on the network after the update. |

## Additional runtime properties found in code

A static scan found **7** further runtime properties written by the plugin code. They are grouped by source module, not node type. See the plugin overview for which ones to rely on.

| Runtime property | Set in module(s) | Notes |
|---|---|---|
| `allocation_type` | `infoblox_ddi_plugin` |  |
| `authentication_method` | `infoblox_ddi_plugin` |  |
| `infoblox_server` | `infoblox_ddi_plugin` |  |
| `ip_ref` | `infoblox_ddi_plugin` |  |
| `last_cleanup_report` | `infoblox_ddi_plugin` |  |
| `resource_ref` | `infoblox_ddi_plugin` |  |
| `wapi_version` | `infoblox_ddi_plugin` |  |

> Properties set from variables or constants (not literal names) aren't detected by the scan. The plugin overview lists those where known.
