---
title: "vSphere Plugin: Outputs"
---


# vSphere Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **3.3.5.0**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.vsphere.Server`

| Runtime property | Type | Description |
|---|---|---|
| `hypervisor_hostname` | `string` | The name of hypervisor host. |
| `cluster_name` | `string` | The name of vSphere cluster. |
| `name` | `string` | The name of Virtual Machine. |
| `connected_nics` | `list` | List of NIC Devices created and attached to the Virtual Machine. |
| `host_server` | `string` | The host server. |
| `vsphere_server_id` | `string` | The ID of vSphere server. |
| `datastores` | `list` | List of datastore names. |
| `datastore_ids` | `list` | List of datastore IDs. |
| `networks` | `list` | List of connected networks. |
| `connect_networks_info` | `list` | List of connected networks details. |
| `dns_servers` | `list` | List of DNS servers. |
| `domain` | `string` | Domain name. |
| `os_family` | `string` | Operating System family of the Server image. |
| `use_external_resource` | `boolean` | Whether the Server already exists on vSphere. |
| `ident_customization_allowed` | `boolean` | Whether the Server customization is allowed. |
| `windows_details` | `dict` | Windows Virtual Machine details (timezone, organization). |
| `ip` | `string` | Server IP address. |
| `public_ip` | `string` | Server Public IP address. |
| `expected_configuration` | `dict` | Expected Server configuration. |
| `network_update` | `boolean` | Network update flag. |
| `dns_update` | `boolean` | DNS servers update flag. |
| `domain_update` | `boolean` | Domain update flag. |
| `spec_update` | `boolean` | VmSpec update flag. |
| `disk_size_update` | `boolean` | Disk size update flag. |
| `extra_config_update` | `boolean` | Extra config update flag. |
| `name_update` | `boolean` | Name update flag. |
| `vm_folder_update` | `boolean` | VM folder update flag. |
| `cpus` | `integer` | Number of CPUs. |
| `memory` | `integer` | Amount of RAM, in MB. |
| `update_operation` | `string` | Optional update operation to perform. Supported values: disconnect-nic. |
| `snapshots_list` | `list` | Every snapshot currently on the Virtual Machine, parents first, as refreshed by dell.interfaces.snapshot.list. Each item has name, id (vCenter managed object ID), description, and create_time (ISO 8601, or null when vCenter reports none). |
| `power_state` | `string` | Live vSphere power state observed after the last successful power operation or lifecycle start/stop: poweredOn, poweredOff, or suspended. |

### `dell.nodes.vsphere.WindowsServer`

| Runtime property | Type | Description |
|---|---|---|
| `hypervisor_hostname` | `string` | The name of hypervisor host. |
| `cluster_name` | `string` | The name of vSphere cluster. |
| `name` | `string` | The name of Virtual Machine. |
| `connected_nics` | `list` | List of NIC Devices created and attached to the Virtual Machine. |
| `host_server` | `string` | The host server. |
| `vsphere_server_id` | `string` | The ID of vSphere server. |
| `datastores` | `list` | List of datastore names. |
| `datastore_ids` | `list` | List of datastore IDs. |
| `networks` | `list` | List of connected networks. |
| `connect_networks_info` | `list` | List of connected networks details. |
| `dns_servers` | `list` | List of DNS servers. |
| `domain` | `string` | Domain name. |
| `os_family` | `string` | Operating System family of the Server image. |
| `use_external_resource` | `boolean` | Whether the Server already exists on vSphere. |
| `ident_customization_allowed` | `boolean` | Whether the Server customization is allowed. |
| `windows_details` | `dict` | Windows Virtual Machine details (timezone, organization). |
| `ip` | `string` | Server IP address. |
| `public_ip` | `string` | Server Public IP address. |
| `expected_configuration` | `dict` | Expected Server configuration. |
| `network_update` | `boolean` | Network update flag. |
| `dns_update` | `boolean` | DNS servers update flag. |
| `domain_update` | `boolean` | Domain update flag. |
| `spec_update` | `boolean` | VmSpec update flag. |
| `disk_size_update` | `boolean` | Disk size update flag. |
| `extra_config_update` | `boolean` | Extra config update flag. |
| `name_update` | `boolean` | Name update flag. |
| `vm_folder_update` | `boolean` | VM folder update flag. |
| `cpus` | `integer` | Number of CPUs. |
| `memory` | `integer` | Amount of RAM, in MB. |
| `update_operation` | `string` | Optional update operation to perform. Supported values: disconnect-nic. |
| `snapshots_list` | `list` | Every snapshot currently on the Virtual Machine, parents first, as refreshed by dell.interfaces.snapshot.list. Each item has name, id (vCenter managed object ID), description, and create_time (ISO 8601, or null when vCenter reports none). |
| `power_state` | `string` | Live vSphere power state observed after the last successful power operation or lifecycle start/stop: poweredOn, poweredOff, or suspended. |

### `dell.nodes.vsphere.Network`

| Runtime property | Type | Description |
|---|---|---|
| `status` | `string` | Network status. |
| `vsphere_network_id` | `string` | The ID of vSphere network. |
| `network_name` | `string` | The name of network. |
| `switch_distributed` | `boolean` | Determines if the network is connected to a distributed port group. |
| `mtu` | `integer` | The size of the maximum transmission unit (MTU). |
| `cidr` | `string` | Network subnet range in form of NETWORK_IP/NETMASK_PREFIX. |

### `dell.nodes.vsphere.Storage`

| Runtime property | Type | Description |
|---|---|---|
| `vm_disk_name` | `string` | The name of Virtual Machine disk. |
| `scsi_id` | `string` | The SCSI ID of the Storage. |
| `datastore_file_name` | `string` | The filename of the Storage. |
| `storage_size` | `string` | Disk size in GB. |
| `use_external_resource` | `boolean` | Whether the Server already exists on vSphere. |
| `attached_vm_id` | `string` | The ID of Virtual Machine that the storage is attached to. |
| `attached_vm_name` | `string` | The name of Virtual Machine that the storage is attached to. |

### `dell.nodes.vsphere.CloudInitISO`

| Runtime property | Type | Description |
|---|---|---|
| `storage_image` | `string` | Storage Image. |
| `datastore_file_name` | `string` | The datastore and filename on that datastore of the virtual disk. |
| `vsphere_datacenter_id` | `string` | The ID of vSphere datacenter. |

### `dell.nodes.vsphere.Datacenter`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_datacenter_id` | `string` | The ID of vSphere datacenter. |

### `dell.nodes.vsphere.Datastore`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_datacenter_id` | `string` | The ID of vSphere datacenter. |

### `dell.nodes.vsphere.Cluster`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_cluster_id` | `string` | The ID of vSphere cluster. |
| `drs_config` | `dict` | The DRS configuration of the cluster. |

### `dell.nodes.vsphere.ResourcePool`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_resource_pool_id` | `string` | The ID of vSphere resource pool. |
| `expected_configuration` | `dict` | The expected resource pool configuration. |

### `dell.nodes.vsphere.VMFolder`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_vm_folder_id` | `string` | The ID of vSphere VM Folder. |
| `expected_configuration` | `dict` | The expected resource pool configuration. |

### `dell.nodes.vsphere.Host`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_hypervisor_host_id` | `string` | The ID of vSphere hypervisor host. |
| `vsphere_hypervisor_host_name` | `string` | The name of vSphere hypervisor host. |

### `dell.nodes.vsphere.HostGroup`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_host_group_name` | `string` | The name of the vSphere host group. |
| `vsphere_cluster_id` | `string` | The ID of the vSphere cluster containing this host group. |
| `vsphere_hypervisor_host_ids` | `list` | List of hypervisor host IDs in this host group. |
| `diff` | `dict` | Drift details captured by the latest check_drift operation. |

### `dell.nodes.vsphere.OvfDeployment`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_server_id` | `string` | The ID of vSphere server. |

### `dell.nodes.vsphere.NIC`

| Runtime property | Type | Description |
|---|---|---|
| `network_configuration` | `dict` | The network configuration. |

### `dell.nodes.vsphere.ISO`

| Runtime property | Type | Description |
|---|---|---|
| `storage_image` | `string` | Storage Image. |
| `datastore_file_name` | `string` | The datastore and filename on that datastore of the virtual disk. |
| `vsphere_datacenter_id` | `string` | The ID of vSphere datacenter. |

### `dell.nodes.vsphere.VMGroup`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_vm_group_name` | `string` | The name of the vSphere VM group. |
| `vsphere_cluster_id` | `string` | The ID of the vSphere cluster containing this VM group. |
| `virtual_machine_ids` | `list` | List of virtual machine IDs in this VM group. |
| `vsphere_vm_host_rules` | `dict` | Map of target host group instance ID to vSphere VM-Host rule name. Tracks affinity/anti-affinity rules created via host group relationships. |
| `vsphere_vm_dependency_rules` | `dict` | Map of target VM group instance ID to vSphere dependency rule name. Tracks restart dependency rules created via VM group relationships. |
| `diff` | `dict` | Drift details captured by the latest check_drift operation. |

### `dell.nodes.vsphere.VMRule`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_vm_rule_id` | `string` | ID of the VM rule in vSphere |
| `vsphere_cluster_id` | `string` | The ID of the vSphere cluster containing this VM rule. |
| `virtual_machine_ids` | `list` | List of virtual machine IDs in this rule. |
| `diff` | `dict` | Drift details captured by the latest check_drift operation. |

### `dell.nodes.vsphere.VMAffinityRule`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_vm_rule_id` | `string` | ID of the VM rule in vSphere |
| `vsphere_cluster_id` | `string` | The ID of the vSphere cluster containing this VM rule. |
| `virtual_machine_ids` | `list` | List of virtual machine IDs in this rule. |
| `diff` | `dict` | Drift details captured by the latest check_drift operation. |

### `dell.nodes.vsphere.VMAntiAffinityRule`

| Runtime property | Type | Description |
|---|---|---|
| `vsphere_vm_rule_id` | `string` | ID of the VM rule in vSphere |
| `vsphere_cluster_id` | `string` | The ID of the vSphere cluster containing this VM rule. |
| `virtual_machine_ids` | `list` | List of virtual machine IDs in this rule. |
| `diff` | `dict` | Drift details captured by the latest check_drift operation. |

### `dell.nodes.vsphere.VMTemplate`

| Runtime property | Type | Description |
|---|---|---|
| `template_name` | `string` | Template name as registered in vCenter. |
| `template_moid` | `string` | vSphere managed object ID of the template. |
| `vmdk_sha256` | `string` | SHA-256 hex digest of the uploaded VMDK. |
| `vmdk_source_url` | `string` | URL used to download the VMDK. |

### `dell.nodes.vsphere.TagCategory`

| Runtime property | Type | Description |
|---|---|---|
| `category_id` | `string` | vSphere category ID returned by the CIS tagging API. |
| `category_name` | `string` | Resolved category name. |

### `dell.nodes.vsphere.Tag`

| Runtime property | Type | Description |
|---|---|---|
| `tag_id` | `string` | vSphere tag ID returned by the CIS tagging API. |
| `tag_name` | `string` | Resolved tag name. |
| `category_id` | `string` | Resolved category ID. Set by tag_belongs_to_category preconfigure or from the category_id property. |

## Additional runtime properties found in code

A static scan found **14** further runtime properties written by the plugin code. They are grouped by source module, not node type. See the plugin overview for which ones to rely on.

| Runtime property | Set in module(s) | Notes |
|---|---|---|
| `attached_nic_info` | `ne_vsphere`, `vsphere_server_plugin` |  |
| `connected_network` | `ne_vsphere` |  |
| `customization` | `vsphere_plugin_common` |  |
| `dns_suffix_list` | `vsphere_server_plugin` |  |
| `eo_proxy` | `ne_vsphere` |  |
| `ha_config` | `ne_vsphere` | Cluster HA configuration, written by the Cluster code but not declared. |
| `is_server_guest_running` | `vsphere_server_plugin` |  |
| `is_server_poweredon` | `vsphere_server_plugin` |  |
| `is_server_suspended` | `vsphere_server_plugin` |  |
| `known_keys` | `vsphere_plugin_common` |  |
| `nic_node_ids` | `ne_vsphere` |  |
| `resource_fit_reconciliation` | `vsphere_server_plugin` |  |
| `server_template_from_rel` | `ne_vsphere`, `vsphere_server_plugin` |  |
| `turn_off_vm` | `ne_vsphere` |  |

> Properties set from variables or constants (not literal names) aren't detected by the scan. Known ones are listed in the next section.

## Runtime properties written by code but not found by the scan

Confirmed by reading the plugin code. The names are set through variables or constants, so the static scan does not detect them.

| Runtime property | Node type(s) | Notes |
|---|---|---|
| `ip_v4` | Server, WindowsServer, NIC | IPv4 address, written by the server and NIC connection code. |
| `content_library_id` | ContentLibraryDeployment | ID of the content library used. |
| `content_item_id` | ContentLibraryDeployment | ID of the library item deployed. |
| `vm_name` | ContentLibraryDeployment | Name of the deployed VM. |
| `capacity_domain_id` | Server | Internal resource-fit capability. vCenter and datacenter ID pair. |
| `resource_fit_evaluations` | Server | Internal resource-fit capability. Do not rely on it from workload blueprints. |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- `diff` is declared on HostGroup, VMGroup and VMRule, but Cluster, Host and VMTemplate nodes also write it during drift checks, and tag drift checks write it on the tagged Server (the source of `server_tagged_with`).
- Resource fit (`capacity_domain_id`, `resource_fit_evaluations`, `resource_fit_evidence`) is an internal capability used by the platform's VM service. It is not declared in the plugin definition, and workload blueprints must not call it or rely on its properties.
