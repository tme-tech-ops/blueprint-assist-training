---
title: "Infoblox DDI Plugin: Operations"
---


# Infoblox DDI Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.0.0.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.infoblox.Connection`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.connection.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.connection.delete` |  |

### `dell.nodes.infoblox.IPAllocation`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.ip_allocation.create` | `allocation_type` = `""` |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.ip_allocation.delete` |  |
| `dell.interfaces.infoblox.audit` | `audit_query` | `ib.infoblox_ddi_plugin.ip_allocation.audit_query` |  |
| `dell.interfaces.infoblox.maintenance` | `cleanup` | `ib.infoblox_ddi_plugin.ip_allocation.cleanup` | `orphaned_ips` = `[]` |

### `dell.nodes.infoblox.DNSRecord`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.dns_record.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.dns_record.delete` |  |
| `dell.interfaces.infoblox.audit` | `audit_query` | `ib.infoblox_ddi_plugin.dns_record.audit_query` |  |

### `dell.nodes.infoblox.NamingPolicy`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.dns_record.validate_naming` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.dns_record.noop_delete` |  |

### `dell.nodes.infoblox.DHCPOption`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.dhcp_option.create` |  |
| `dell.interfaces.lifecycle` | `update` | `ib.infoblox_ddi_plugin.dhcp_option.update` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.dhcp_option.delete` |  |
| `dell.interfaces.infoblox.audit` | `audit_query` | `ib.infoblox_ddi_plugin.dhcp_option.audit_query` |  |

### `dell.nodes.infoblox.Network`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.infoblox_network.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.infoblox_network.delete` |  |

### `dell.nodes.infoblox.NetworkDiscovery`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.network_discovery.discover` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.network_discovery.noop` |  |
| `dell.interfaces.infoblox.lookup` | `lookup_by_vsphere_name` | `ib.infoblox_ddi_plugin.network_discovery.lookup_by_vsphere_name` |  |
| `dell.interfaces.infoblox.lookup` | `lookup_by_cidr` | `ib.infoblox_ddi_plugin.network_discovery.lookup_by_cidr` |  |

### `dell.nodes.infoblox.ExtensibleAttribute`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.extensible_attributes.definition.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.extensible_attributes.definition.delete` |  |

### `dell.nodes.infoblox.NetworkExtensibleAttribute`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `ib.infoblox_ddi_plugin.extensible_attributes.network.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `ib.infoblox_ddi_plugin.extensible_attributes.network.delete` |  |
