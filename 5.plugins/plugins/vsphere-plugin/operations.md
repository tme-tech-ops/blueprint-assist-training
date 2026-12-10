---
title: "vSphere Plugin: Operations"
---


# vSphere Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **3.3.5.0**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.vsphere.Server`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `precreate` | `vsphere.vsphere_server_plugin.server.validate` |  |
| `dell.interfaces.lifecycle` | `create` | `vsphere.vsphere_server_plugin.server.create` | `max_wait_time` = `300` |
| `dell.interfaces.lifecycle` | `start` | `vsphere.vsphere_server_plugin.server.start` | `max_wait_time` = `300` |
| `dell.interfaces.lifecycle` | `poststart` | `vsphere.vsphere_server_plugin.server.poststart` |  |
| `dell.interfaces.lifecycle` | `stop` | `vsphere.vsphere_server_plugin.server.stop` | `max_wait_time` = `300` |
| `dell.interfaces.lifecycle` | `shutdown_guest` | `vsphere.vsphere_server_plugin.server.shutdown_guest` | `max_wait_time` = `300` |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.vsphere_server_plugin.server.delete` | `max_wait_time` = `300` |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.vsphere_server_plugin.server.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.vsphere_server_plugin.server.update` | `update_operation` = `""`, `turn_off_vm` = `{"get_property": ["SELF", "turn_off_vm"]}` |
| `dell.interfaces.freeze` | `suspend` | `vsphere.vsphere_server_plugin.server.freeze_suspend` | `max_wait_time` = `300` |
| `dell.interfaces.freeze` | `resume` | `vsphere.vsphere_server_plugin.server.freeze_resume` | `max_wait_time` = `300` |
| `dell.interfaces.snapshot` | `list` | `vsphere.vsphere_server_plugin.server.get_snapshots_list` |  |
| `dell.interfaces.snapshot` | `create` | `vsphere.vsphere_server_plugin.server.snapshot_create` | `snapshot_name` = `""`, `snapshot_incremental` = `true`, `max_wait_time` = `300`, `with_memory` = `false`, `description` = `""`, `force` = `false`, `allow_external_resource` = `false` |
| `dell.interfaces.snapshot` | `apply` | `vsphere.vsphere_server_plugin.server.snapshot_apply` | `max_wait_time` = `300`, `allow_external_resource` = `false` **Note:** Also requires snapshot_name and snapshot_incremental, which the definition does not declare. allow_external_resource true lets it run on adopted VMs. |
| `dell.interfaces.snapshot` | `delete` | `vsphere.vsphere_server_plugin.server.snapshot_delete` | `max_wait_time` = `300`, `allow_external_resource` = `false` **Note:** snapshot.delete also requires snapshot_name and snapshot_incremental, which the definition does not declare. |
| `dell.interfaces.host` | `get_state` | `vsphere.vsphere_server_plugin.server.get_state` | `max_wait_time` = `300`, `minimum_wait_time` = `0`, `check_power_state_only` = `false` |
| `dell.interfaces.modify` | `resize` | `vsphere.vsphere_server_plugin.server.resize_server` | `max_wait_time` = `300`, `hot_add` = `true`, `turn_off_vm` = `{"get_property": ["SELF", "turn_off_vm"]}` **Note:** The code also accepts cpus and memory, which the definition does not declare. |
| `dell.interfaces.modify` | `add_permission` | `vsphere.vsphere_server_plugin.server.add_permission` | `user_or_group_ids` = `[]`, `domain` = `vsphere.local`, `role` = `""`, `principal_type` = `auto` |
| `dell.interfaces.power` | `on` | `vsphere.vsphere_server_plugin.power.power_on` | `max_wait_time` = `300`, `strict_power_state_validation` = `false`, `power_task_check_interval` = `15` |
| `dell.interfaces.power` | `off` | `vsphere.vsphere_server_plugin.power.power_off` | `max_wait_time` = `300`, `strict_power_state_validation` = `false`, `power_task_check_interval` = `15` |
| `dell.interfaces.power` | `reset` | `vsphere.vsphere_server_plugin.power.reset` | `max_wait_time` = `300`, `strict_power_state_validation` = `false`, `power_task_check_interval` = `15` |
| `dell.interfaces.power` | `reboot` | `vsphere.vsphere_server_plugin.power.reboot` | `max_wait_time` = `300`, `strict_power_state_validation` = `false`, `power_task_check_interval` = `15` |
| `dell.interfaces.power` | `shut_down` | `vsphere.vsphere_server_plugin.power.shut_down` | `max_wait_time` = `300`, `strict_power_state_validation` = `false`, `power_task_check_interval` = `15` |

### `dell.nodes.vsphere.Network`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.vsphere_network_plugin.network.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.vsphere_network_plugin.network.delete` |  |

### `dell.nodes.vsphere.Storage`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.vsphere_storage_plugin.storage.create` | `max_wait_time` = `300`, `storage` = `{"get_property": ["SELF", "storage"]}` |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.vsphere_storage_plugin.storage.delete` | `max_wait_time` = `300` |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.vsphere_storage_plugin.storage.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.vsphere_storage_plugin.storage.update` |  |
| `dell.interfaces.modify` | `resize` | `vsphere.vsphere_storage_plugin.storage.resize` | `max_wait_time` = `300`, `storage` = `{"get_property": ["SELF", "storage"]}` |

### `dell.nodes.vsphere.IPPool`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.vsphere_network_plugin.ippool.create` |  |
| `dell.interfaces.lifecycle` | `poststart` | `vsphere.vsphere_network_plugin.ippool.poststart` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.vsphere_network_plugin.ippool.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.vsphere_network_plugin.ippool.check_drift` |  |

### `dell.nodes.vsphere.CloudInitISO`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.vsphere_storage_plugin.cidata.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.vsphere_storage_plugin.cidata.delete` |  |

### `dell.nodes.vsphere.Datacenter`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.datacenter.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.datacenter.delete` |  |

### `dell.nodes.vsphere.Datastore`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.datastore.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.datastore.delete` |  |

### `dell.nodes.vsphere.Cluster`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` (step 1 of 2) | `vsphere.ne_vsphere.cluster.create` |  |
| `dell.interfaces.lifecycle` | `create` (step 2 of 2) | `vsphere.ne_vsphere.cluster.configure` | `name` = `{"get_property": ["SELF", "name"]}`, `use_external_resource` = `{"get_property": ["SELF", "use_external_resource"]}`, `enable_vmmonitoring` = `{"get_property": ["SELF", "vmmonitoring", "enable_vmmonitoring"]}`, `vm_monitoring_type` = `{"get_property": ["SELF", "vmmonitoring", "vm_monitoring_type"]}`, `vm_failure_interval` = `{"get_property": ["SELF", "vmmonitoring", "vm_failure_interval"]}`, `vm_min_uptime` = `{"get_property": ["SELF", "vmmonitoring", "vm_min_uptime"]}`, `vm_max_resets` = `{"get_property": ["SELF", "vmmonitoring", "vm_max_resets"]}`, `vm_max_failure_window` = `{"get_property": ["SELF", "vmmonitoring", "vm_max_failure_window"]}`, `enable_hostmonitoring` = `{"get_property": ["SELF", "hostmonitoring", "enable_hostmonitoring"]}`, `vm_restart_priority` = `{"get_property": ["SELF", "hostmonitoring", "vm_restart_priority"]}`, `vm_restart_timeout` = `{"get_property": ["SELF", "hostmonitoring", "vm_restart_timeout"]}`, `host_isolation_response` = `{"get_property": ["SELF", "hostmonitoring", "host_isolation_response"]}`, `datastore_pdl_response` = `{"get_property": ["SELF", "hostmonitoring", "datastore_pdl_response"]}`, `datastore_apd_response` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_response"]}`, `datastore_apd_recovery_action` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_recovery_action"]}`, `datastore_apd_response_delay` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_response_delay"]}`, `drs_enabled` = `{"get_property": ["SELF", "drs_config", "enabled"]}`, `enable_vm_overrides` = `{"get_property": ["SELF", "drs_config", "enable_vm_overrides"]}`, `automation_level` = `{"get_property": ["SELF", "drs_config", "automation_level"]}`, `migration_threshold` = `{"get_property": ["SELF", "drs_config", "migration_threshold"]}`, `enable_proactive_drs` = `{"get_property": ["SELF", "drs_config", "enable_proactive_drs"]}`, `advanced_options` = `{"get_property": ["SELF", "drs_config", "advanced_options"]}` |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.cluster.check_drift` | `name` = `{"get_property": ["SELF", "name"]}`, `use_external_resource` = `{"get_property": ["SELF", "use_external_resource"]}`, `enable_vmmonitoring` = `{"get_property": ["SELF", "vmmonitoring", "enable_vmmonitoring"]}`, `vm_monitoring_type` = `{"get_property": ["SELF", "vmmonitoring", "vm_monitoring_type"]}`, `vm_failure_interval` = `{"get_property": ["SELF", "vmmonitoring", "vm_failure_interval"]}`, `vm_min_uptime` = `{"get_property": ["SELF", "vmmonitoring", "vm_min_uptime"]}`, `vm_max_resets` = `{"get_property": ["SELF", "vmmonitoring", "vm_max_resets"]}`, `vm_max_failure_window` = `{"get_property": ["SELF", "vmmonitoring", "vm_max_failure_window"]}`, `enable_hostmonitoring` = `{"get_property": ["SELF", "hostmonitoring", "enable_hostmonitoring"]}`, `vm_restart_priority` = `{"get_property": ["SELF", "hostmonitoring", "vm_restart_priority"]}`, `vm_restart_timeout` = `{"get_property": ["SELF", "hostmonitoring", "vm_restart_timeout"]}`, `host_isolation_response` = `{"get_property": ["SELF", "hostmonitoring", "host_isolation_response"]}`, `datastore_pdl_response` = `{"get_property": ["SELF", "hostmonitoring", "datastore_pdl_response"]}`, `datastore_apd_response` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_response"]}`, `datastore_apd_recovery_action` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_recovery_action"]}`, `datastore_apd_response_delay` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_response_delay"]}`, `drs_enabled` = `{"get_property": ["SELF", "drs_config", "enabled"]}`, `enable_vm_overrides` = `{"get_property": ["SELF", "drs_config", "enable_vm_overrides"]}`, `automation_level` = `{"get_property": ["SELF", "drs_config", "automation_level"]}`, `migration_threshold` = `{"get_property": ["SELF", "drs_config", "migration_threshold"]}`, `enable_proactive_drs` = `{"get_property": ["SELF", "drs_config", "enable_proactive_drs"]}`, `advanced_options` = `{"get_property": ["SELF", "drs_config", "advanced_options"]}` |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.cluster.update` | `name` = `{"get_property": ["SELF", "name"]}`, `use_external_resource` = `{"get_property": ["SELF", "use_external_resource"]}`, `enable_vmmonitoring` = `{"get_property": ["SELF", "vmmonitoring", "enable_vmmonitoring"]}`, `vm_monitoring_type` = `{"get_property": ["SELF", "vmmonitoring", "vm_monitoring_type"]}`, `vm_failure_interval` = `{"get_property": ["SELF", "vmmonitoring", "vm_failure_interval"]}`, `vm_min_uptime` = `{"get_property": ["SELF", "vmmonitoring", "vm_min_uptime"]}`, `vm_max_resets` = `{"get_property": ["SELF", "vmmonitoring", "vm_max_resets"]}`, `vm_max_failure_window` = `{"get_property": ["SELF", "vmmonitoring", "vm_max_failure_window"]}`, `enable_hostmonitoring` = `{"get_property": ["SELF", "hostmonitoring", "enable_hostmonitoring"]}`, `vm_restart_priority` = `{"get_property": ["SELF", "hostmonitoring", "vm_restart_priority"]}`, `vm_restart_timeout` = `{"get_property": ["SELF", "hostmonitoring", "vm_restart_timeout"]}`, `host_isolation_response` = `{"get_property": ["SELF", "hostmonitoring", "host_isolation_response"]}`, `datastore_pdl_response` = `{"get_property": ["SELF", "hostmonitoring", "datastore_pdl_response"]}`, `datastore_apd_response` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_response"]}`, `datastore_apd_recovery_action` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_recovery_action"]}`, `datastore_apd_response_delay` = `{"get_property": ["SELF", "hostmonitoring", "datastore_apd_response_delay"]}`, `drs_enabled` = `{"get_property": ["SELF", "drs_config", "enabled"]}`, `enable_vm_overrides` = `{"get_property": ["SELF", "drs_config", "enable_vm_overrides"]}`, `automation_level` = `{"get_property": ["SELF", "drs_config", "automation_level"]}`, `migration_threshold` = `{"get_property": ["SELF", "drs_config", "migration_threshold"]}`, `enable_proactive_drs` = `{"get_property": ["SELF", "drs_config", "enable_proactive_drs"]}`, `advanced_options` = `{"get_property": ["SELF", "drs_config", "advanced_options"]}` |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.cluster.delete` |  |

### `dell.nodes.vsphere.ResourcePool`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.resource_pool.create` |  |
| `dell.interfaces.lifecycle` | `poststart` | `vsphere.ne_vsphere.resource_pool.poststart` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.resource_pool.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.resource_pool.check_drift` |  |
| `dell.interfaces.operations` | `update` | `vsphere.ne_vsphere.resource_pool.update_resource_pool` |  |

### `dell.nodes.vsphere.VMFolder`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.vm_folder.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.vm_folder.delete` |  |

### `dell.nodes.vsphere.Host`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.hypervisor_host.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.hypervisor_host.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.hypervisor_host.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.hypervisor_host.update` |  |

### `dell.nodes.vsphere.HostGroup`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.host_group.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.host_group.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.host_group.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.host_group.update` |  |

### `dell.nodes.vsphere.ContentLibraryDeployment`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.contentlibrary.deployment.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.contentlibrary.deployment.delete` |  |

### `dell.nodes.vsphere.OvfDeployment`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.ovf.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.ovf.delete` |  |

### `dell.nodes.vsphere.NIC`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.devices.create_controller` | `name` = `{"get_attribute": ["SELF", "name"]}`, `switch_distributed` = `{"get_attribute": ["SELF", "switch_distributed"]}`, `adapter_type` = `{"get_attribute": ["SELF", "adapter_type"]}`, `start_connected` = `{"get_attribute": ["SELF", "start_connected"]}`, `allow_guest_control` = `{"get_attribute": ["SELF", "allow_guest_control"]}`, `network_connected` = `{"get_attribute": ["SELF", "network_connected"]}`, `wake_on_lan_enabled` = `{"get_attribute": ["SELF", "wake_on_lan_enabled"]}`, `address_type` = `{"get_attribute": ["SELF", "address_type"]}`, `mac_address` = `{"get_attribute": ["SELF", "mac_address"]}`, `network_configuration` = `{"get_attribute": ["SELF", "network_configuration"]}`, `turn_off_vm` = `{"get_attribute": ["SELF", "turn_off_vm"]}` |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.devices.delete_controller` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.devices.nic_check_drift` |  |

### `dell.nodes.vsphere.SCSIController`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.devices.create_controller` | `busNumber` = `{"get_attribute": ["SELF", "busNumber"]}`, `hotAddRemove` = `{"get_attribute": ["SELF", "hotAddRemove"]}`, `sharedBus` = `{"get_attribute": ["SELF", "sharedBus"]}`, `scsiCtlrUnitNumber` = `{"get_attribute": ["SELF", "scsiCtlrUnitNumber"]}`, `adapterType` = `{"get_attribute": ["SELF", "adapterType"]}`, `label` = `{"get_attribute": ["SELF", "label"]}` |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.devices.delete_controller` |  |

### `dell.nodes.vsphere.PCIDevice`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `precreate` | `vsphere.ne_vsphere.devices.copy_device_properties` |  |
| `dell.interfaces.lifecycle` | `postdelete` | `vsphere.ne_vsphere.devices.clean_device_properties` |  |

### `dell.nodes.vsphere.USBDevice`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `precreate` | `vsphere.ne_vsphere.devices.copy_device_properties` |  |
| `dell.interfaces.lifecycle` | `postdelete` | `vsphere.ne_vsphere.devices.clean_device_properties` |  |

### `dell.nodes.vsphere.SerialPort`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `precreate` | `vsphere.ne_vsphere.devices.copy_device_properties` |  |
| `dell.interfaces.lifecycle` | `postdelete` | `vsphere.ne_vsphere.devices.clean_device_properties` |  |

### `dell.nodes.vsphere.ISO`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.vsphere_storage_plugin.cidata.upload_iso` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.vsphere_storage_plugin.cidata.delete_iso` |  |

### `dell.nodes.vsphere.VMGroup`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.vm_group.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.vm_group.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.vm_group.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.vm_group.update` |  |

### `dell.nodes.vsphere.VMRule`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.vm_rule.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.vm_rule.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.vm_rule.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.vm_rule.update` |  |

### `dell.nodes.vsphere.VMTemplate`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.vmtemplate.create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.vmtemplate.delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.vmtemplate.check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.vmtemplate.update` |  |

### `dell.nodes.vsphere.TagCategory`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.tags.tag_category_create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.tags.tag_category_delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.tags.tag_category_check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.tags.tag_category_update` |  |

### `dell.nodes.vsphere.Tag`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.lifecycle` | `create` | `vsphere.ne_vsphere.tags.tag_create` |  |
| `dell.interfaces.lifecycle` | `delete` | `vsphere.ne_vsphere.tags.tag_delete` |  |
| `dell.interfaces.lifecycle` | `check_drift` | `vsphere.ne_vsphere.tags.tag_check_drift` |  |
| `dell.interfaces.lifecycle` | `update` | `vsphere.ne_vsphere.tags.tag_update` |  |

## Relationships

| Relationship | Derived from | Source operations | Target operations |
|---|---|---|---|
| `dell.relationships.vsphere.port_connected_to_network` | `dell.relationships.connected_to` | *(none)* | *(none)* |
| `dell.relationships.vsphere.port_connected_to_server` | `dell.relationships.connected_to` | *(none)* | *(none)* |
| `dell.relationships.vsphere.storage_connected_to_server` | `dell.relationships.connected_to` | *(none)* | *(none)* |
| `dell.relationships.vsphere.nic_connected_to_server` | `dell.relationships.contained_in` | `preconfigure`, `unlink` | *(none)* |
| `dell.relationships.vsphere.controller_connected_to_vm` | `dell.relationships.contained_in` | `preconfigure`, `unlink` | *(none)* |
| `dell.relationships.vsphere.nic_connected_to_network` | `dell.relationships.contained_in` | *(none)* | *(none)* |
| `dell.relationships.vsphere.server_connected_to_nic` | `dell.relationships.contained_in` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.ippool_connected_to_network` | `dell.relationships.depends_on` | *(none)* | *(none)* |
| `dell.relationships.vsphere.resource_pool_contained_in` | `dell.relationships.contained_in` | *(none)* | *(none)* |
| `dell.relationships.vsphere.usb_connected_to_server` | `dell.relationships.contained_in` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.serial_connected_to_server` | `dell.relationships.contained_in` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.pci_connected_to_server` | `dell.relationships.contained_in` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.host_group_contained_in_cluster` | `dell.relationships.contained_in` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.drs_base_membership` | `dell.relationships.connected_to` | `check_drift`, `update` | *(none)* |
| `dell.relationships.vsphere.host_connected_to_host_group` | `dell.relationships.vsphere.drs_base_membership` | `preconfigure`, `unlink` | *(none)* |
| `dell.relationships.vsphere.server_connected_to_vm_rule` | `dell.relationships.vsphere.drs_base_membership` | `preconfigure`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_rule_contained_in_cluster` | `dell.relationships.contained_in` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.server_connected_to_vm_group` | `dell.relationships.vsphere.drs_base_membership` | `preconfigure`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_group_contained_in_cluster` | `dell.relationships.contained_in` | `preconfigure`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_group_must_run_on_host_group` | `dell.relationships.connected_to` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_group_should_run_on_host_group` | `dell.relationships.connected_to` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_group_should_not_run_on_host_group` | `dell.relationships.connected_to` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_group_must_not_run_on_host_group` | `dell.relationships.connected_to` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.vm_group_restart_depends_on_vm_group` | `dell.relationships.connected_to` | `establish`, `unlink` | *(none)* |
| `dell.relationships.vsphere.server_cloned_from_template` | `dell.relationships.connected_to` | `preconfigure` | *(none)* |
| `dell.relationships.vsphere.tag_belongs_to_category` | `dell.relationships.contained_in` | `establish`, `unlink`, `check_drift`, `update` | *(none)* |
| `dell.relationships.vsphere.server_tagged_with` | `dell.relationships.depends_on` | `establish`, `unlink`, `check_drift`, `update` | *(none)* |

### `dell.relationships.vsphere.nic_connected_to_server`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.devices.attach_ethernet_card` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.devices.detach_controller` |  |

### `dell.relationships.vsphere.controller_connected_to_vm`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.devices.attach_scsi_controller` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.devices.detach_controller` |  |

### `dell.relationships.vsphere.server_connected_to_nic`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.devices.attach_server_to_ethernet_card` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.devices.detach_server_from_controller` |  |

### `dell.relationships.vsphere.usb_connected_to_server`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.devices.attach_usb_device` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.devices.detach_usb_device` |  |

### `dell.relationships.vsphere.serial_connected_to_server`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.devices.attach_serial_port` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.devices.detach_serial_port` |  |

### `dell.relationships.vsphere.pci_connected_to_server`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.devices.attach_pci_device` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.devices.detach_pci_device` |  |

### `dell.relationships.vsphere.host_group_contained_in_cluster`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.host_group.host_group_join_cluster` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.host_group.host_group_leave_cluster` |  |

### `dell.relationships.vsphere.drs_base_membership`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `check_drift` | `vsphere.ne_vsphere.relationships.membership_check_drift` |  |
| `dell.interfaces.relationship_lifecycle` | `update` | `vsphere.ne_vsphere.relationships.membership_update` |  |

### `dell.relationships.vsphere.host_connected_to_host_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.host_group.host_join_host_group` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.host_group.host_leave_host_group` |  |

### `dell.relationships.vsphere.server_connected_to_vm_rule`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.vm_rule.server_join_vmrule` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_rule.server_leave_vmrule` |  |

### `dell.relationships.vsphere.vm_rule_contained_in_cluster`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.vm_rule.create_vmrule_join_cluster` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_rule.delete_vmrule_leave_cluster` |  |

### `dell.relationships.vsphere.server_connected_to_vm_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.vm_group.server_join_vm_group` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.server_leave_vm_group` |  |

### `dell.relationships.vsphere.vm_group_contained_in_cluster`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.vm_group.vm_group_join_cluster` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.vm_group_leave_cluster` |  |

### `dell.relationships.vsphere.vm_group_must_run_on_host_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.vm_group.vm_group_must_run_on_host_group_establish` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.vm_group_run_rule_unlink` |  |

### `dell.relationships.vsphere.vm_group_should_run_on_host_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.vm_group.vm_group_should_run_on_host_group_establish` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.vm_group_run_rule_unlink` |  |

### `dell.relationships.vsphere.vm_group_should_not_run_on_host_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.vm_group.vm_group_should_not_run_on_host_group_establish` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.vm_group_run_rule_unlink` |  |

### `dell.relationships.vsphere.vm_group_must_not_run_on_host_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.vm_group.vm_group_must_not_run_on_host_group_establish` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.vm_group_run_rule_unlink` |  |

### `dell.relationships.vsphere.vm_group_restart_depends_on_vm_group`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.vm_group.vm_group_restart_dependency_establish` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.vm_group.vm_group_restart_dependency_unlink` |  |

### `dell.relationships.vsphere.server_cloned_from_template`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `preconfigure` | `vsphere.ne_vsphere.vmtemplate.server_cloned_from_template_preconfigure` |  |

### `dell.relationships.vsphere.tag_belongs_to_category`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.tags.create_tag_within_category` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.tags.delete_tag_from_category` |  |
| `dell.interfaces.relationship_lifecycle` | `check_drift` | `vsphere.ne_vsphere.tags.tag_category_relationship_check_drift` |  |
| `dell.interfaces.relationship_lifecycle` | `update` | `vsphere.ne_vsphere.tags.tag_category_relationship_update` |  |

### `dell.relationships.vsphere.server_tagged_with`

**Source operations** (run for the source node)

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.relationship_lifecycle` | `establish` | `vsphere.ne_vsphere.tags.attach_tag` |  |
| `dell.interfaces.relationship_lifecycle` | `unlink` | `vsphere.ne_vsphere.tags.detach_tag` |  |
| `dell.interfaces.relationship_lifecycle` | `check_drift` | `vsphere.ne_vsphere.tags.server_tagged_check_drift` |  |
| `dell.interfaces.relationship_lifecycle` | `update` | `vsphere.ne_vsphere.tags.server_tagged_update` |  |
