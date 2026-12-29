---
title: "vSphere Plugin: Inputs"
---


# vSphere Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **3.3.5.0**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.vsphere.Server`](#dellnodesvsphereserver) | `dell.nodes.Compute` | 23 |
| [`dell.nodes.vsphere.WindowsServer`](#dellnodesvspherewindowsserver) | `dell.nodes.vsphere.Server` | 29 |
| [`dell.nodes.vsphere.Network`](#dellnodesvspherenetwork) | `dell.nodes.Network` | 3 |
| [`dell.nodes.vsphere.Storage`](#dellnodesvspherestorage) | `dell.nodes.Volume` | 3 |
| [`dell.nodes.vsphere.IPPool`](#dellnodesvsphereippool) | `dell.nodes.Subnet` | 3 |
| [`dell.nodes.vsphere.CloudInitISO`](#dellnodesvspherecloudinitiso) | `dell.nodes.Volume` | 10 |
| [`dell.nodes.vsphere.Datacenter`](#dellnodesvspheredatacenter) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.Datastore`](#dellnodesvspheredatastore) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.Cluster`](#dellnodesvspherecluster) | `dell.nodes.Root` | 7 |
| [`dell.nodes.vsphere.ResourcePool`](#dellnodesvsphereresourcepool) | `dell.nodes.Root` | 6 |
| [`dell.nodes.vsphere.VMFolder`](#dellnodesvspherevmfolder) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.Host`](#dellnodesvspherehost) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.HostGroup`](#dellnodesvspherehostgroup) | `dell.nodes.Root` | 5 |
| [`dell.nodes.vsphere.ContentLibraryDeployment`](#dellnodesvspherecontentlibrarydeployment) | `dell.nodes.Root` | 5 |
| [`dell.nodes.vsphere.OvfDeployment`](#dellnodesvsphereovfdeployment) | `dell.nodes.Root` | 16 |
| [`dell.nodes.vsphere.NIC`](#dellnodesvspherenic) | `dell.nodes.Root` | 12 |
| [`dell.nodes.vsphere.SCSIController`](#dellnodesvspherescsicontroller) | `dell.nodes.Root` | 7 |
| [`dell.nodes.vsphere.PCIDevice`](#dellnodesvspherepcidevice) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.USBDevice`](#dellnodesvsphereusbdevice) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.SerialPort`](#dellnodesvsphereserialport) | `dell.nodes.Root` | 3 |
| [`dell.nodes.vsphere.ISO`](#dellnodesvsphereiso) | `dell.nodes.Volume` | 8 |
| [`dell.nodes.vsphere.VMGroup`](#dellnodesvspherevmgroup) | `dell.nodes.Root` | 5 |
| [`dell.nodes.vsphere.VMRule`](#dellnodesvspherevmrule) | `dell.nodes.Root` | 8 |
| [`dell.nodes.vsphere.VMAffinityRule`](#dellnodesvspherevmaffinityrule) | `dell.nodes.vsphere.VMRule` | 9 |
| [`dell.nodes.vsphere.VMAntiAffinityRule`](#dellnodesvspherevmantiaffinityrule) | `dell.nodes.vsphere.VMRule` | 9 |
| [`dell.nodes.vsphere.VMTemplate`](#dellnodesvspherevmtemplate) | `dell.nodes.Root` | 12 |
| [`dell.nodes.vsphere.TagCategory`](#dellnodesvspheretagcategory) | `dell.nodes.Root` | 6 |
| [`dell.nodes.vsphere.Tag`](#dellnodesvspheretag) | `dell.nodes.Root` | 5 |

### `dell.nodes.vsphere.Server`

**Derived from:** `dell.nodes.Compute`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_external_resource` | `boolean` | no | `false` | Whether to use a vm that already exists on vSphere. |
| `allowed_hosts` | *(untyped)* | no |  | Which ESX host(s) this server is allowed to be deployed on. |
| `allowed_clusters` | *(untyped)* | no |  | Which ESX cluster(s) this server is allowed to be deployed on. |
| `allowed_datastores` | *(untyped)* | no |  | Which ESX datastore(s) this server is allowed to be deployed on. |
| `server` | [`dell.types.vsphere.ServerProperties`](#delltypesvsphereserverproperties) | no |  |  |
| `networking` | [`dell.types.vsphere.NetworkingProperties`](#delltypesvspherenetworkingproperties) | no |  |  |
| `customization` | [`dell.datatypes.vsphere.VMCustomization`](#delldatatypesvspherevmcustomization) | no |  |  |
| `custom_attributes` | *(untyped)* | no |  | Dictionary of custom attribute keys & values. Keys which don't yet exist on the platform will be created automatically. :: custom_attributes: key: value lock: locked keyring: empty |
| `cdrom_image` | *(untyped)* | no | `false` | Cdrom image path |
| `extra_config` | *(untyped)* | no | `{}` | Extra config to set, key-value dictionary |
| `wait_ip` | *(untyped)* | no | `false` | Use guest exported ip as default. |
| `vm_folder` | *(untyped)* | no | `false` | Folder name for place new created VM |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |
| `force_stop` | *(untyped)* | no | `false` | Force stop vm for external resource |
| `force_delete` | *(untyped)* | no | `false` | Force delete vm for external resource |
| `enable_start_vm` | *(untyped)* | no | `true` | Enable start (power on) operation for VM. |
| `postpone_delete_networks` | *(untyped)* | no | `false` | Remover networks only after create VM. |
| `minimal_vm_version` | *(untyped)* | no | `13` | Set minimal version of vm |
| `boot_order` | `list` | no |  | The order of boot Example: - cdrom - hdd - ethernet In above list will be provided, vsphere try to boot from cdrom,then from hdd (all disk_keys) and at the end from ethernet (ethernet_keys) |
| `disk_keys` | `list` | no |  | The order of hdd boot - will be used only if boot_order provided. If empty, the parameter will be generated based on vm properties (considering all hdd disks) |
| `ethernet_keys` | `list` | no |  | The order of ethernet boot - will be used only if boot_order provided. If empty, the parameter will be generated based on vm properties (considering all ethernet devices) |
| `on_name_update` | `string` | no | `default` | Behavior when server name changes during update. default: if use_external_resource is true, recreate; otherwise, changeVmName. changeVmName: rename the VM in vSphere. recreate: if use_external_resource is false, reinstall the VM; otherwise, uninstall and map to the new VM by name. Allowed values: `default`, `changeVmName`, `recreate`. |
| `turn_off_vm` | *(untyped)* | no | `false` | Control if we turn off the machine on update workflow. It allows user to decrease CPU/Memory and customize network settings. |

### `dell.nodes.vsphere.WindowsServer`

**Derived from:** `dell.nodes.vsphere.Server`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_external_resource` | `boolean` | no | `false` | Whether to use a vm that already exists on vSphere. *(inherited from `dell.nodes.vsphere.Server`)* |
| `allowed_hosts` | *(untyped)* | no |  | Which ESX host(s) this server is allowed to be deployed on. *(inherited from `dell.nodes.vsphere.Server`)* |
| `allowed_clusters` | *(untyped)* | no |  | Which ESX cluster(s) this server is allowed to be deployed on. *(inherited from `dell.nodes.vsphere.Server`)* |
| `allowed_datastores` | *(untyped)* | no |  | Which ESX datastore(s) this server is allowed to be deployed on. *(inherited from `dell.nodes.vsphere.Server`)* |
| `server` | [`dell.types.vsphere.ServerProperties`](#delltypesvsphereserverproperties) | no |  | *(inherited from `dell.nodes.vsphere.Server`)* |
| `networking` | [`dell.types.vsphere.NetworkingProperties`](#delltypesvspherenetworkingproperties) | no |  | *(inherited from `dell.nodes.vsphere.Server`)* |
| `customization` | [`dell.datatypes.vsphere.VMCustomization`](#delldatatypesvspherevmcustomization) | no |  |  |
| `custom_attributes` | *(untyped)* | no |  | Dictionary of custom attribute keys & values. Keys which don't yet exist on the platform will be created automatically. :: custom_attributes: key: value lock: locked keyring: empty *(inherited from `dell.nodes.vsphere.Server`)* |
| `cdrom_image` | *(untyped)* | no | `false` | Cdrom image path *(inherited from `dell.nodes.vsphere.Server`)* |
| `extra_config` | *(untyped)* | no | `{}` | Extra config to set, key-value dictionary *(inherited from `dell.nodes.vsphere.Server`)* |
| `wait_ip` | *(untyped)* | no | `false` | Use guest exported ip as default. *(inherited from `dell.nodes.vsphere.Server`)* |
| `vm_folder` | *(untyped)* | no | `false` | Folder name for place new created VM *(inherited from `dell.nodes.vsphere.Server`)* |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  | *(inherited from `dell.nodes.vsphere.Server`)* |
| `force_stop` | *(untyped)* | no | `false` | Force stop vm for external resource *(inherited from `dell.nodes.vsphere.Server`)* |
| `force_delete` | *(untyped)* | no | `false` | Force delete vm for external resource *(inherited from `dell.nodes.vsphere.Server`)* |
| `enable_start_vm` | *(untyped)* | no | `true` | Enable start (power on) operation for VM. *(inherited from `dell.nodes.vsphere.Server`)* |
| `postpone_delete_networks` | *(untyped)* | no | `false` | Remover networks only after create VM. *(inherited from `dell.nodes.vsphere.Server`)* |
| `minimal_vm_version` | *(untyped)* | no | `13` | Set minimal version of vm *(inherited from `dell.nodes.vsphere.Server`)* |
| `boot_order` | `list` | no |  | The order of boot Example: - cdrom - hdd - ethernet In above list will be provided, vsphere try to boot from cdrom,then from hdd (all disk_keys) and at the end from ethernet (ethernet_keys) *(inherited from `dell.nodes.vsphere.Server`)* |
| `disk_keys` | `list` | no |  | The order of hdd boot - will be used only if boot_order provided. If empty, the parameter will be generated based on vm properties (considering all hdd disks) *(inherited from `dell.nodes.vsphere.Server`)* |
| `ethernet_keys` | `list` | no |  | The order of ethernet boot - will be used only if boot_order provided. If empty, the parameter will be generated based on vm properties (considering all ethernet devices) *(inherited from `dell.nodes.vsphere.Server`)* |
| `on_name_update` | `string` | no | `default` | Behavior when server name changes during update. default: if use_external_resource is true, recreate; otherwise, changeVmName. changeVmName: rename the VM in vSphere. recreate: if use_external_resource is false, reinstall the VM; otherwise, uninstall and map to the new VM by name. Allowed values: `default`, `changeVmName`, `recreate`. *(inherited from `dell.nodes.vsphere.Server`)* |
| `turn_off_vm` | *(untyped)* | no | `false` | Control if we turn off the machine on update workflow. It allows user to decrease CPU/Memory and customize network settings. *(inherited from `dell.nodes.vsphere.Server`)* |
| `windows_password` | `string` | no |  | Administrator password to set when deploying Windows instances. If this is not supplied, agent_config.password will be used (if that has been supplied). Supplying neither of these properties will result in an error. |
| `windows_timezone` | `integer` | no | `90` | Timezone to set Windows instances to. See https://msdn.microsoft.com/en-us/library/ms912391%28v=winembedded.11%29.aspx Defaults to GMT without daylight savings. |
| `windows_organization` | `string` | no | `Organization` | The organization name to set on the Windows system. |
| `custom_sysprep` | `string` | no |  | A custom System Preparation Answers file to use for full customization of Windows. This can be generated by the Windows System Image Manager. Note that this file should be verified to work correctly before being applied, as any errors will appear only on Windows and will not be visible to the plugin. Also note that any scripts, etc., that attempt to work on the VM after the custom sysprep must tolerate multiple retries because the plugin cannot detect when the custom sysprep has finished, so provides the server as soon as the IPs are assigned (which occurs before customization is complete). |
| `os_family` | *(untyped)* | no | `windows` | Overridden default from ``Server`` node_type. |
| `agent_config` | `dell.datatypes.AgentConfig` | no | `{"port": 5985}` |  |

### `dell.nodes.vsphere.Network`

**Derived from:** `dell.nodes.Network`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_external_resource` | `boolean` | no | `false` | Whether to use a vm that already exists on vSphere. |
| `network` | *(untyped)* | yes |  | key-value network configuration. :: name: network name vlan_id: vLAN identifier which will be assigned to the network vswitch_name: name of the vSwitch the network will be connected to. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.Storage`

**Derived from:** `dell.nodes.Volume`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_external_resource` | `boolean` | no | `false` | Whether to use a vm that already exists on vSphere. |
| `storage` | *(untyped)* | no | `{}` | key-value storage disk configuration. :: parent_key: Device key from controller, negative mean that can be used any storage_size: disk size in GB. thin_provision: Flag to indicate to the underlying filesystem, whether the virtual disk backing file should be allocated lazily (using thin provisioning). This flag is only used for file systems that support configuring the provisioning policy on a per file basis, such as VMFS3. Default: false mode: The disk persistence mode. Valid modes are: * persistent * independent_persistent * independent_nonpersistent * nonpersistent * undoable * append |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.IPPool`

**Derived from:** `dell.nodes.Subnet`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `datacenter_name` | `string` | no |  | datacenter name. |
| `ippool` | *(untyped)* | yes |  | Ip Pool settings: name: ip pool name subnet: Subnet settings: x.x.x.x netmask: Netmask: x.x.x.x gateway: Ip gateway: x.x.x.x range: Ip range for allocate: x.x.x.x#x dhcp: Use external dhcp server. Default is False enabled: Enable ip pool. Default is True |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.CloudInitISO`

**Derived from:** `dell.nodes.Volume`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `datacenter_name` | `string` | no |  | datacenter name. |
| `allowed_datastores` | *(untyped)* | no |  | Which ESX datastore(s) this image is allowed to be stored on. |
| `allowed_datastore_ids` | *(untyped)* | no |  | Which ESX datastore id(s) this image is allowed to be stored on. Field has priority over allowed_datastores. |
| `volume_prefix` | *(untyped)* | no | `cloudinit` | Datastorage path for save volume |
| `vol_ident` | *(untyped)* | no | `cidata` | The volume identification string to use on the new ISO. |
| `sys_ident` | *(untyped)* | no | `""` | The system identification string to use on the new ISO. |
| `files` | *(untyped)* | no | `{}` | List of files for save to CloudInit iso image with file content. Example: meta-data: "instance-id: localhost" user-data: "password: passw0rd" where meta-data and user-data are file names on cloud init image. |
| `raw_files` | *(untyped)* | no | `{}` | Deprecated. List files for save to CloudInit iso image with file name from blueprint. |
| `files_raw` | *(untyped)* | no | `{"get_property": ["SELF", "raw_files"]}` | List files for save to CloudInit iso image with file name from blueprint. Example: meta-data: meta_data.yaml where meta-data is file names on cloud init image, meta_data.yaml is raw file name. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.Datacenter`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | The name of the datacenter. |
| `use_external_resource` | `boolean` | no | `true` | Whether to use a datacenter that already exists on vSphere. Currently, datacenters cannot be created or deleted, and this node type exists only for compatibility with the NSX plugin. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.Datastore`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | The name of the datastore. |
| `use_external_resource` | `boolean` | no | `true` | Whether to use a datastore that already exists on vSphere. Currently, datastores cannot be created or deleted, and this node type exists only for compatibility with the NSX/Content Library plugin. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.Cluster`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | The name of the cluster. |
| `use_external_resource` | `boolean` | no | `true` | Whether to use a cluster that already exists on vSphere. Currently, clusters cannot be created or deleted, and this node type exists only for compatibility with the NSX plugin. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |
| `vmmonitoring` | [`dell.types.vsphere.VMMonitoring`](#delltypesvspherevmmonitoring) | no |  |  |
| `hostmonitoring` | [`dell.types.vsphere.HostMonitoring`](#delltypesvspherehostmonitoring) | no |  |  |
| `drs_config` | [`dell.types.vsphere.DRS`](#delltypesvspheredrs) | no |  |  |
| `ha_config` | [`dell.types.vsphere.HA`](#delltypesvsphereha) | no |  |  |

### `dell.nodes.vsphere.ResourcePool`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | The name of the resource_pool. |
| `use_external_resource` | `boolean` | no | `false` | Whether to use a resource pool that already exists on vSphere. |
| `host_name` | *(untyped)* | no | `""` | The name of the host to create the resource pool |
| `cluster_name` | *(untyped)* | no | `""` | The name of the cluster to create the resource pool |
| `pool_spec` | *(untyped)* | no | `{}` | key-value resource pool configuration. :: cpuAllocation: expandableReservation: True or False limit: max limit reservation: Amount of resource that is guaranteed available shares: level: The allocation level. Valid levels are: * custom * high * low * normal shares: The number of shares allocated. Used to determine resource allocation in case of resource contention, used with custom level only memoryAllocation: expandableReservation: True or False limit: max limit reservation: Amount of resource that is guaranteed available shares: level: The allocation level. Valid levels are: * custom * high * low * normal shares: The number of shares allocated. Used to determine resource allocation in case of resource contention, used with custom level only |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.VMFolder`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | The name of the VM folder. |
| `use_external_resource` | `boolean` | no | `true` | Whether to use a VM folder that already exists on vSphere. Currently, VM folder cannot be created or deleted, and this node type exists only for compatibility with the NSX/Content Library plugin. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.Host`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | The name of the hypervisor host. |
| `use_external_resource` | `boolean` | no | `true` | Whether to use a hypervisor host that already exists on vSphere. Currently, hypervisor hosts cannot be created or deleted, and this node type exists only for compatibility with the NSX/Content Library plugin. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.HostGroup`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | The name of the host group. |
| `use_external_resource` | `boolean` | no | `false` | Whether to use a host group that already exists on vSphere. |
| `cluster_id` | `string` | no |  | Optional cluster ID. Alternative to using host_group_contained_in_cluster relationship. |
| `hypervisor_host_ids` | `list` | no |  | Optional list of hypervisor host IDs to include in the group. Alternative to using host_connected_to_host_group relationships. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.ContentLibraryDeployment`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `library_name` | *(untyped)* | no | `""` | The name of the content library name. |
| `template_name` | *(untyped)* | no | `""` | The name of the content library item name. |
| `target` | *(untyped)* | no | `{}` | Target settings for install: resource_pool_id: Identifier of the resource pool to which the virtual machine or virtual appliance should be attached. host_id: Identifier of the target host on which the virtual machine or virtual appliance will run. Optional. If unset, the server will automatically select a target host from the resource pool. folder_id: Identifier of the vCenter folder that should contain the virtual machine or virtual appliance. The folder must be virtual machine folder. Optional. If unset, the server will choose the deployment folder. |
| `deployment_spec` | *(untyped)* | no | `{}` | Deployment settings for install: name: Name assigned to the deployed target virtual machine or virtual appliance. Optional. If unset, the server will use the name from the instance.id. annotation: Annotation assigned to the deployed target virtual machine or virtual appliance. Optional. If unset, the server will use the annotation from the OVF package. network_mappings: Specification of the target network to use for sections of type ovf:NetworkSection in the OVF descriptor. storage_mappings: Specification of the target storage to use for sections of type vmw:StorageGroupSection in the OVF descriptor. storage_provisioning: Default storage provisioning type to use for all sections of type vmw:StorageSection in the OVF descriptor. storage_profile_id: Default storage profile to use for all sections of type vmw:StorageSection in the OVF descriptor. locale: The locale to use for parsing the OVF descriptor. flags: Flags to be use for deployment. additional_parameters: Additional OVF parameters that may be needed for the deployment. default_datastore_id: Default datastore to use for all sections of type vmw:StorageSection in the OVF descriptor. Optional. If unset, the server will choose the default datastore. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.OvfDeployment`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `target` | *(untyped)* | no | `{}` | Target settings for install: resource_pool: name of the resource pool to which the virtual machine or virtual appliance should be attached. If unset, the server will automatically select the default resource pool from connection_config. host: name of the target host on which the virtual machine or virtual appliance will run. Optional. If unset, the server will automatically select a target host from the resource pool. folder: name of of the vCenter folder that should contain the virtual machine or virtual appliance. The folder must be virtual machine folder. Optional. If unset, the server will choose the datacenter default folder. |
| `ovf_name` | *(untyped)* | no | `""` | Ovf Deployment name. |
| `ovf_source` | *(untyped)* | no | `""` | Ovf Source can be local or from URL |
| `datastore_name` | *(untyped)* | yes |  | Datastore name to use when deploying the Ovf. |
| `disk_provisioning` | *(untyped)* | no | `thin` | Disk provisioning type. could be one of these values: - monolithicSparse - monolithicFlat - twoGbMaxExtentSparse - twoGbMaxExtentFlat - thin - thick - sparse - flat - seSparse |
| `network_mappings` | *(untyped)* | yes |  | Specification of the target network to use for ovf:NetworkSection in the OVF descriptor. array of networks mapping [(key: value)] where key is ovf network name and value is vCenter network |
| `memory` | `integer` | no |  | Amount of RAM, in MB. |
| `cpus` | `integer` | no |  | Number of CPUs. |
| `disk_size` | `integer` | no |  | Disk size in GBs. |
| `cdrom_image` | `string` | no |  | Cdrom image path |
| `extra_config` | `dict` | no | `{}` | Extra config to set, key-value dictionary |
| `boot_firmware` | `string` | no |  | specify which boot firmware to use it can be [bios,efi] |
| `boot_order` | `list` | no |  | The order of boot Example: - cdrom - hdd - ethernet In above list will be provided, vsphere try to boot from cdrom,then from hdd (all disk_keys) and at the end from ethernet (ethernet_keys) |
| `disk_keys` | `list` | no |  | The order of hdd boot - will be used only if boot_order provided. If empty, the parameter will be generated based on vm properties (considering all hdd disks) |
| `ethernet_keys` | `list` | no |  | The order of ethernet boot - will be used only if boot_order provided. If empty, the parameter will be generated based on vm properties (considering all ethernet devices) |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.NIC`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | *(untyped)* | yes |  | Network name for connect |
| `switch_distributed` | *(untyped)* | no | `false` | determines if this is connected to a distributed port group |
| `adapter_type` | *(untyped)* | no | `Vmxnet3` | Possible: Vmxnet3, Vmxnet2, Sriov, E1000, E1000e |
| `start_connected` | *(untyped)* | no | `true` | Specifies whether or not to connect the device when the virtual machine starts. |
| `allow_guest_control` | *(untyped)* | no | `true` | Enables guest control over whether the connectable device is connected. |
| `network_connected` | *(untyped)* | no | `true` | Indicates whether the device is currently connected. Valid only while the virtual machine is running. |
| `wake_on_lan_enabled` | *(untyped)* | no | `true` | Indicates whether wake-on-LAN is enabled on this virtual network adapter. Clients can set this property to selectively enable or disable wake-on-LAN. |
| `address_type` | *(untyped)* | no | `assigned` | MAC address type. Valid values for address type are: ManualStatically assigned MAC address. GeneratedAutomatically generated MAC address. AssignedMAC address assigned by VirtualCenter. |
| `mac_address` | *(untyped)* | no | `""` | MAC address assigned to the virtual network adapter. Clients can set this property to any of the allowed address types. The server might override the specified value for "Generated" or "Assigned" if it does not fall in the right ranges or is determined to be a duplicate. |
| `network_configuration` | *(untyped)* | no | `{}` | Only valid with a relationship dell.relationships.vsphere.nic_connected_to_network to a network. Dictionary with following keys: 'from_relationship': (bool, False), 'external': (bool, False), 'management': (bool, False), 'use_dhcp': (bool, True), 'network': (basestring, None), 'gateway': (basestring, None), 'ip': (basestring, None) |
| `turn_off_vm` | *(untyped)* | no | `false` | control if we turn off the machine on install/update workflow Only valid with a relationship dell.relationships.vsphere.nic_connected_to_server dell.relationships.vsphere.server_connected_to_nic |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |

### `dell.nodes.vsphere.SCSIController`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `busNumber` | *(untyped)* | no | `0` | Bus number associated with this controller. |
| `label` | *(untyped)* | no | `SCSIController` | Label for SCSI controller |
| `adapterType` | *(untyped)* | no | `paravirtual` | Possible: paravirtual, lsilogic_sas, lsilogic |
| `hotAddRemove` | *(untyped)* | no | `true` | All SCSI controllers support hot adding and removing of devices. This support can't be toggled in the current implementation. Therefore, this option is ignored when reconfiguring a SCSI controller and is always set to "true" when reading an existing configuration. |
| `sharedBus` | *(untyped)* | no | `noSharing` | Mode for sharing the SCSI bus. The modes are physicalSharing, virtualSharing, and noSharing. |
| `scsiCtlrUnitNumber` | *(untyped)* | no | `-1` | The unit number of the SCSI controller. The SCSI controller sits on its own bus, so this field defines which slot the controller is using. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |

### `dell.nodes.vsphere.PCIDevice`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `device_name` | `string` | yes |  | PCI Passthrough device name |
| `turn_off_vm` | *(untyped)* | no | `false` | control if we turn off the machine to attach PCI device as it can't be attached while VM is turned on |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |

### `dell.nodes.vsphere.USBDevice`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `controller_type` | *(untyped)* | no | `usb3` | usb controller type associated with USB. values can be : usb2, usb3 |
| `device_name` | `string` | yes |  | host usb device name |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |

### `dell.nodes.vsphere.SerialPort`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `device_name` | `string` | yes |  | host serial port name should be absolute path /dev/char/serial/uartX |
| `turn_off_vm` | *(untyped)* | no | `false` | control if we turn off the machine to attach serial port as it can't be attached while VM is turned on |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |

### `dell.nodes.vsphere.ISO`

**Derived from:** `dell.nodes.Volume`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `datacenter_name` | `string` | no |  | datacenter name. |
| `allowed_datastores` | *(untyped)* | no |  | Which ESX datastore(s) this image is allowed to be stored on. |
| `allowed_datastore_ids` | *(untyped)* | no |  | Which ESX datastore id(s) this image is allowed to be stored on. Field has priority over allowed_datastores. |
| `volume_prefix` | *(untyped)* | no | `cloudinit` | Datastorage path for save volume |
| `iso_file_path` | `string` | yes |  | The path for the ISO to upload. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |
| `use_external_resource` | *(untyped)* | no | `false` | Use existing image (must be preuploaded to vsphere) |
| `force_delete` | *(untyped)* | no | `false` | Delete image if external resource |

### `dell.nodes.vsphere.VMGroup`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | The name of the VM group. |
| `use_external_resource` | `boolean` | no | `false` | Whether to use a VM group that already exists on vSphere. |
| `cluster_id` | `string` | no |  | Optional cluster ID. Alternative to using vm_group_contained_in_cluster relationship. |
| `virtual_machine_ids` | `list` | no |  | Optional list of virtual machine IDs to include in the group. Alternative to using server_connected_to_vm_group relationships. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.VMRule`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | Name of the rule |
| `use_external_resource` | `boolean` | no | `false` | Whether to use a VM rule that already exists on vSphere. |
| `enabled` | `boolean` | yes (has default) | `true` | Whether the rule is enabled |
| `mandatory` | `boolean` | yes (has default) | `false` | Whether the rule is mandatory |
| `force_overwrite_vmrule` | `boolean` | no | `false` | Whether to remove VMs from existing VM rules before adding them to this rule. If false (default), an error is raised when VMs are already in another rule. If true, VMs are removed from their existing rules before being added to this rule. |
| `virtual_machine_ids` | `list` | no |  | List of virtual machine IDs to include in the rule |
| `cluster_id` | `string` | no |  | Optional cluster ID. Alternative to using vm_rule_contained_in_cluster relationship. |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |

### `dell.nodes.vsphere.VMAffinityRule`

**Derived from:** `dell.nodes.vsphere.VMRule`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | Name of the rule *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `use_external_resource` | `boolean` | no | `false` | Whether to use a VM rule that already exists on vSphere. *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `enabled` | `boolean` | yes (has default) | `true` | Whether the rule is enabled *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `mandatory` | `boolean` | yes (has default) | `false` | Whether the rule is mandatory *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `force_overwrite_vmrule` | `boolean` | no | `false` | Whether to remove VMs from existing VM rules before adding them to this rule. If false (default), an error is raised when VMs are already in another rule. If true, VMs are removed from their existing rules before being added to this rule. *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `virtual_machine_ids` | `list` | no |  | List of virtual machine IDs to include in the rule *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `cluster_id` | `string` | no |  | Optional cluster ID. Alternative to using vm_rule_contained_in_cluster relationship. *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` | *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `rule_type` | `string` | no | `affinity` | Type of the rule, fixed value to affinity |

### `dell.nodes.vsphere.VMAntiAffinityRule`

**Derived from:** `dell.nodes.vsphere.VMRule`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | Name of the rule *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `use_external_resource` | `boolean` | no | `false` | Whether to use a VM rule that already exists on vSphere. *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `enabled` | `boolean` | yes (has default) | `true` | Whether the rule is enabled *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `mandatory` | `boolean` | yes (has default) | `false` | Whether the rule is mandatory *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `force_overwrite_vmrule` | `boolean` | no | `false` | Whether to remove VMs from existing VM rules before adding them to this rule. If false (default), an error is raised when VMs are already in another rule. If true, VMs are removed from their existing rules before being added to this rule. *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `virtual_machine_ids` | `list` | no |  | List of virtual machine IDs to include in the rule *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `cluster_id` | `string` | no |  | Optional cluster ID. Alternative to using vm_rule_contained_in_cluster relationship. *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` | *(inherited from `dell.nodes.vsphere.VMRule`)* |
| `rule_type` | `string` | no | `antiaffinity` | Type of the rule, fixed value to antiaffinity |

### `dell.nodes.vsphere.VMTemplate`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no |  |  |
| `use_external_resource` | `boolean` | no | `false` | When true, discover an existing template by name. Skip upload and destroy on delete. |
| `template_name` | `string` | yes |  | Template name in vCenter inventory. |
| `vmdk_url` | `string` | no |  | HTTP/HTTPS source URL for the VMDK file. Required when use_external_resource is false. |
| `vmdk_url_credentials_secret_name` | `secret_key` | no |  | DAP secret name containing username and password fields for HTTP Basic auth on the VMDK download. |
| `datacenter_name` | `string` | yes |  | Target vCenter datacenter name. |
| `datastore_name` | `string` | yes |  | Target datastore name for VMDK upload. |
| `resource_pool_name` | `string` | yes |  | Resource pool for VM registration. |
| `vm_folder` | `string` | no |  | vCenter VM folder path. Defaults to the datacenter root VM folder if not set. |
| `hardware_config` | [`dell.types.vsphere.VMTemplateHardwareConfig`](#delltypesvspherevmtemplatehardwareconfig) | yes |  | Minimal hardware configuration for template creation. |
| `storage_policy_name` | `string` | no | `""` | Name of a vSphere storage policy (PBM profile) to assign to the VM during CreateVM_Task. Required on VSAN datastores; optional elsewhere. When empty, no storage policy is applied. |
| `on_name_update` | `string` | no | `default` | Strategy when template_name is changed during a deployment update. Valid values: default - managed resources do changeTemplateName, external resources do rejoin. changeTemplateName - rename the existing template in vCenter to the new name (external) or delete-and-recreate with the new name (managed). rejoin - abandon the current template and adopt a different template that already exists in vCenter under the new name. |

### `dell.nodes.vsphere.TagCategory`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |
| `name` | `string` | yes |  | Tag category name. Must be unique per vCenter. |
| `description` | `string` | no | `""` | Optional human-readable description for the category. |
| `cardinality` | `string` | no | `SINGLE` | Cardinality of the category. Allowed values: SINGLE \| MULTIPLE. |
| `associable_types` | `list` | no | `["VirtualMachine"]` | List of vim object type names that this category can be applied to. |
| `use_external_resource` | `boolean` | no | `false` | When true, resolves an existing category by name without creating or deleting it. |

### `dell.nodes.vsphere.Tag`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `connection_config` | [`dell.types.vsphere.Config`](#delltypesvsphereconfig) | no | `{}` |  |
| `name` | `string` | yes |  | Tag name. Must be unique within the category. |
| `description` | `string` | no | `""` | Optional human-readable description for the tag. |
| `category_id` | `string` | no |  | vSphere category ID. Ignored when a tag_belongs_to_category relationship is present (relationship takes precedence). |
| `use_external_resource` | `boolean` | no | `false` | When true, resolves an existing tag by name without creating or deleting it. When false, reuses an existing tag of the same name or creates it if missing. On uninstall a managed tag is deleted only if this deployment created it and it is no longer attached to any object; reused tags are never modified or deleted. |

## Data types

### `dell.types.vsphere.Config`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `username` | `string` | no |  | vSphere username. |
| `host` | `string` | no |  | vCenter hostname or IP address. |
| `password` | `string` | no |  | vCenter password. |
| `datacenter_name` | `string` | no |  | datacenter name. |
| `auto_placement` | `string` | no |  | Must be true if you are using clusters. Disabled `auto placement` is not recommended for a cluster. If `auto placement` set to false, plugin will provide recommendation to vsphere to place vm to selected host, vsphere can move vm to other host by internal logic. |
| `resource_pool_name` | `string` | no |  | Name of a resource pool. Defaults to Resources, which is a hidden resource pool on vSphere. |
| `port` | `integer` | no |  | vCenter port for SDK. |
| `allow_insecure` | `boolean` | no |  | Whether to allow insecure connections. Defaults to false, but this is not yet enforced on Python versions older than 2.7.9. Python versions pre-2.7.9 can only make insecure connections, which will fail in the next major version of this plugin unless this is set to false. |
| `certificate_path` | `string` | no |  | The path to the PEM encoded certificate for the vCenter. This will be used on Python 2.7.9 and above to verify the SSL connection. On older versions of python the connection will be insecure. It is not supported to set this while allow_insecure is set to 'true'. |
| `certificate_data` | `string` | no |  | The PEM encoded certificate for the vCenter. |
| `proxy_settings` | [`dell.types.vsphere.proxy_settings`](#delltypesvsphereproxy_settings) | no |  | Configuration options for proxy settings. |

### `dell.types.vsphere.proxy_settings`

Data type for proxy configuration settings

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `disable` | `boolean` | no | `false` | Whether to disable proxy settings. Direct connection will be used instead. |
| `interface_type` | `string` | yes (has default) | `OOB` | Interface to be used for the connection. OOB - Out of Band (default) INB - In Band |
| `auto_resolve` | `boolean` | no | `true` | Whether to automatically resolve proxy settings. If disabled, either target_id or oxy_id must be set. |
| `target_id` | `string` | no |  | ID of the target endpoint. To be used only with managed (onboarded) assets. Can be retrieved from target deployment labels. **Note:** Only target_id is supported. The oxy_id alternative mentioned in the definition text is commented out. |

### `dell.types.vsphere.ServerProperties`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `memory` | `integer` | no |  | Amount of RAM, in MB. |
| `cpus` | `integer` | no |  | Number of CPUs. |
| `template` | `string` | no |  | Virtual machine template from which server will be spawned. |
| `name` | `string` | no |  | Server name. Will use node name if this is not set. Must consist of only ASCII letters, numbers, and hyphens. Will automatically convert underscores to hyphens. |
| `add_scale_suffix` | `boolean` | no | `true` | Whether or not to add a suffix to the server name. This setting is meaningful only when the name property is specified. It must be true - which is the default - if such a server is to be scaled to more than one instance. |
| `clone_vm` | `string` | no |  | Virtual machine from which server will be cloned. |
| `disk_provision_type` | `string` | no |  | disk provisioning type. it can be one of these values: - thickLazyZeroed - thickEagerZeroed - thin |
| `disk_size` | `integer` | no |  | Disk size in GBs. |
| `cpu_hot_add` | `boolean` | no | `true` | control whether to have cpu_hot_add enabled or not. |
| `cpu_hot_remove` | `boolean` | no | `true` | control whether to have cpu_hot_remove enabled or not. |
| `memory_hot_add` | `boolean` | no | `true` | control whether to have memory_hot_add enabled or not. |

### `dell.types.vsphere.NetworkingProperties`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `domain` | `string` | no |  | the domain for this server. Combined with the hostname this will produce the fully-qualified domain name (e.g. if ``domain`` is ``example.com`` and the host name is ``test-abc123`` then the fully-qualified domain name will be ``test-abc123.example.com``) |
| `dns_servers` | *(untyped)* | no |  | List of DNS servers. |
| `dns_suffix_list` | *(untyped)* | no |  | Global DNS suffix search list to apply in guest customization. |
| `connect_networks` | *(untyped)* | no |  | List of network interfaces to connect. These should be in the form of dicts with: name: The name of the network on vsphere, or of the related node if from_relationship is true. from_relationship: true/false- determines whether to use a relationship from a connected node (default false) management: true/false- determines if this is a management network interface (default false) external: true/false- determines if this is a external network interface (default false) switch_distributed: determines if this is connected to a distributed port group (default false) nsx_t_switch: determines if this is connected to a NSX-T Logical Switch (default false) use_dhcp: whether to use DHCP for IP addressing (default true) network: network CIDR to use if use_dhcp is false gateway: default gateway to use if use_dhcp is false. You should only set this on one interface. ip: IP address to use if use_dhcp is false ipv6_addresses: optional list of IPv6 address entries. each entry supports: kind: fixed\|dhcp\|slaac\|stateless address: required when kind=fixed prefix_length: required when kind=fixed gateway: optional when kind=fixed wins: optional per-NIC Windows WINS override (primary/secondary). Overrides customization.windows.wins for this NIC. netbios_mode: optional per-NIC Windows NetBIOS mode override (disableNetBIOS\|enableNetBIOS\|enableNetBIOSViaDhcp). Overrides customization.windows.netbios_mode for this NIC. adapter_type: One of Vmxnet2, Vmxnet3, E1000, or E1000e (default Vmxnet3) |

### `dell.datatypes.vsphere.VMCustomizationLinuxPrep`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `linux_timezone` | `string` | no |  |  |
| `hw_clock_utc` | `boolean` | no | `false` |  |
| `domain` | `string` | no |  |  |

### `dell.datatypes.vsphere.VMCustomizationCloudInit`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `metadata` | `string` | no |  |  |
| `userdata` | `string` | no |  |  |

### `dell.datatypes.vsphere.VMCustomizationWindowsWins`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `primary` | `string` | no |  |  |
| `secondary` | `string` | no |  |  |

### `dell.datatypes.vsphere.VMCustomizationWindows`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `gui_run_once_commands` | `list` | no |  |  |
| `auto_logon` | `boolean` | no |  |  |
| `auto_logon_count` | `integer` | no |  |  |
| `sysprep_reboot` | `string` | no |  |  |
| `wins` | [`dell.datatypes.vsphere.VMCustomizationWindowsWins`](#delldatatypesvspherevmcustomizationwindowswins) | no |  |  |
| `netbios_mode` | `string` | no |  |  |
| `product_id` | `string` | no |  |  |
| `change_sid` | `boolean` | no |  |  |
| `delete_accounts` | `boolean` | no |  |  |

### `dell.datatypes.vsphere.VMCustomization`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `linux_prep` | [`dell.datatypes.vsphere.VMCustomizationLinuxPrep`](#delldatatypesvspherevmcustomizationlinuxprep) | no |  |  |
| `cloud_init` | [`dell.datatypes.vsphere.VMCustomizationCloudInit`](#delldatatypesvspherevmcustomizationcloudinit) | no |  |  |
| `windows` | [`dell.datatypes.vsphere.VMCustomizationWindows`](#delldatatypesvspherevmcustomizationwindows) | no |  |  |
| `hostname_strategy` | `string` | no | `fixed` | Allowed values: `fixed`, `prefix`, `vm_name`. |
| `hostname_prefix` | `string` | no |  |  |
| `encryption_key` | `string` | no |  |  |

### `dell.datatypes.vsphere.IPv6AddressSpec`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `kind` | `string` | yes |  | Allowed values: `fixed`, `dhcp`, `slaac`, `stateless`. |
| `address` | `string` | no |  |  |
| `prefix_length` | `integer` | no |  |  |
| `gateway` | `string` | no |  |  |

### `dell.types.vsphere.HA`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `enable_ha` | `boolean` | no | `true` | Whether to enable High Availability for the virtual machine. |
| `host_monitoring` | [`dell.types.vsphere.HostMonitoring`](#delltypesvspherehostmonitoring) | no |  | Host monitoring settings for HA failover detection. |
| `vm_monitoring` | [`dell.types.vsphere.VMMonitoring`](#delltypesvspherevmmonitoring) | no |  | Virtual machine monitoring settings for HA failover detection. |

### `dell.types.vsphere.VMMonitoring`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `enable_vmmonitoring` | `boolean` | no | `true` | Indicating whether or not the Virtual Machine Health Monitoring service is enabled. |
| `vm_monitoring_type` | `string` | no | `vmMonitoringOnly` | Indicates the type of virtual machine monitoring. Allowed values: `vmMonitoringOnly`, `vmAndAppMonitoring`. |
| `vm_failure_interval` | `integer` | no | `30` | If no heartbeat has been received for at least the specified number of seconds, the virtual machine is declared as failed. |
| `vm_min_uptime` | `integer` | no | `120` | The number of seconds for the virtual machine's heartbeats to stabilize after the virtual machine has been powered on. |
| `vm_max_resets` | `integer` | no | `3` | Maximum number of automated resets allowed during the time that maxFailureWindow specifies. |
| `vm_max_failure_window` | `integer` | no | `-1` | The number of seconds for the window during which up to maxFailures resets can occur before automated responses stop. |

### `dell.types.vsphere.HostMonitoring`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `enable_hostmonitoring` | `boolean` | no | `true` | Indicating whether or not the Host Health Monitoring service is enabled. |
| `vm_restart_priority` | `string` | no | `medium` | Priority level for restarting virtual machines after host failure. Allowed values: `lowest`, `low`, `medium`, `high`, `highest`. |
| `vm_restart_timeout` | `integer` | no | `120` | Maximum time to wait for virtual machine restart. |
| `host_isolation_response` | `string` | no | `none` | Action to take when a host becomes isolated from the network. Allowed values: `powerOff`, `shutdown`, `none`. |
| `datastore_pdl_response` | `string` | no | `disabled` | Response when a datastore enters permanent device loss state. Allowed values: `disabled`, `warning`, `restartAggressive`, `clusterDefault`. |
| `datastore_apd_response` | `string` | no | `disabled` | Response when a datastore enters all paths down state. Allowed values: `disabled`, `warning`, `restartAggressive`, `restartConservative`, `clusterDefault`. |
| `datastore_apd_recovery_action` | `string` | no | `none` | Recovery action to take after APD response. Allowed values: `none`, `reset`, `useClusterDefault`. |
| `datastore_apd_response_delay` | `integer` | no | `180` | The number of seconds to wait after an APD response before attempting to recover the datastore. |

### `dell.types.vsphere.DRS`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `enabled` | `boolean` | no | `true` | Whether DRS is enabled for the cluster. |
| `automation_level` | `string` | no | `fullyAutomated` | Specifies the cluster-wide default DRS behavior for virtual machines. Allowed values: `manual`, `partiallyAutomated`, `fullyAutomated`. |
| `migration_threshold` | `integer` | no | `3` | The automation sensitivity of the cluster, on a scale of 1 to 5. Higher values make the cluster more aggressive in migrating virtual machines. Constraint `in_range`: `1`, `5`. |
| `enable_vm_overrides` | `boolean` | no | `true` | Whether to allow per-VM DRS settings to override the cluster's default DRS automation level. |
| `enable_proactive_drs` | `boolean` | no | `false` | Whether to enable Proactive DRS, which automatically analyzes and recommends DRS migration actions. |
| `scale_descendants_shares` | `boolean` | no | `false` | Whether to scale the shares of descendant resource pools when adjusting the parent resource pool's shares. |
| `advanced_options` | `dict` | no | `{}` | Advanced DRS options for fine-tuning DRS behavior. |

### `dell.types.vsphere.VMTemplateHardwareConfig`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `guest_os_id` | `string` | yes |  | vSphere guest OS identifier (e.g. rhel9_64Guest, windows2019srv_64Guest). |
| `num_cpus` | `integer` | no | `2` | Number of virtual CPUs. |
| `memory_mb` | `integer` | no | `4096` | Memory in megabytes. |
| `scsi_controller` | `string` | no |  | SCSI controller type: pvscsi or lsilogicsas. Defaults to OS-aware value based on guest_os_id. |
| `network_adapter` | `string` | no | `vmxnet3` | Virtual network adapter type. |
