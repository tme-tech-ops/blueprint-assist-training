---
title: "vSphere Plugin"
---

# vSphere Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The vSphere plugin manages VMware vSphere virtual infrastructure through VMware vCenter Server. Each node type in a blueprint maps to one vSphere object: a virtual machine, a virtual disk, a NIC, a port group, a VM template, a DRS rule, a tag and so on. The plugin can create the object, or adopt one that already exists (`use_external_resource: true`). Most node types also support drift detection (`check_drift`) and in-place reconciliation (`update`) on day 2.

| Item | Value |
|---|---|
| Package name | `vsphere-plugin` |
| Version documented | **3.3.5.0** |
| Executor | `central_deployment_agent` (runs on the orchestrator, not on the ESXi hosts) |
| Supported targets | VMware vCenter Server and the ESXi hosts, clusters, datastores and networks it manages |
| Connection | HTTPS to vCenter: the vSphere Web Services API, plus the vSphere Automation REST API for content library and tags. Direct, or through a platform proxy (out-of-band or in-band) |
| Node types | 28 |
| Relationships | 27 |
| Plugin workflows | None. Day-2 actions are node operations run with the built-in `execute_operation`, `check_drift` and `update` workflows |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the vSphere plugin when the thing you want to automate is **virtual machines and their placement on a vSphere estate**:

- Provision Linux and Windows VMs from a template or by cloning a VM, with guest customization (static IP, DNS, hostname, Linux prep, native cloud-init, Windows sysprep).
- Add data disks, SCSI controllers, extra NICs, and PCI, USB or serial passthrough devices to a VM.
- Build golden VM templates from a VMDK image, and clone servers from them.
- Deploy virtual appliances from an OVF/OVA package or a vCenter content library item.
- Control placement and availability: HA and DRS settings on existing clusters, VM and host groups, VM-Host rules, VM affinity and anti-affinity rules, and HA restart ordering.
- Run day-2 operations: power, suspend and resume, snapshots, CPU and memory resize, disk resize, VM role permissions, and vSphere tags.
- Detect and correct drift between the blueprint and vCenter.

This is the plugin behind vSphere-based catalog offers such as **VM-as-a-Service** and the vSphere variants of application blueprints. To configure what runs *inside* the guest after it boots, combine it with the [Ansible](../ansible-plugin/content.md), [Utilities](../utilities-plugin/content.md) or [Fabric](../fabric-plugin/content.md) plugins.

---

## How it works

```mermaid
flowchart LR
    U[Operator / Portal] -->|deploy blueprint| O[Dell Automation Platform<br/>Orchestrator]
    S[(Secrets)] -.->|vCenter host,<br/>credentials, CA cert| O
    O -->|runs node<br/>operations| P[vSphere plugin<br/>central deployment agent]
    P -->|HTTPS vSphere API| X{Proxy?}
    X -->|direct| V[vCenter Server]
    X -->|OOB / INB| V
    V --> C[Clusters · ESXi hosts]
    V --> D[(Datastores)]
    V --> N[Port groups<br/>standard · distributed]
    C --> VM[Virtual machines<br/>templates · appliances]
    P -.->|reads IP, power state,<br/>IDs| R[Runtime properties]
```

### Create or adopt

Most node types take a `use_external_resource` flag:

| Value | Install | Uninstall |
|---|---|---|
| `false` (default for VMs, disks, NICs, groups, rules, templates, tags) | Creates the object in vCenter | Deletes it |
| `true` | Looks the object up by name and records its ID | Leaves it in place. For a VM, set `force_stop` / `force_delete` to stop or delete it anyway |

Inventory node types (`Datacenter`, `Datastore`, `Cluster`, `Host`, `VMFolder`) default to `true` and only reference existing objects. Their IDs (for example `vsphere_datastore_id`, `vsphere_cluster_id`) feed other nodes through `get_attribute`.

### VM lifecycle

For `dell.nodes.vsphere.Server` and `WindowsServer`, install runs:

1. **create**: clones the VM from `server.template`, `server.clone_vm` or a related `VMTemplate`, places it using `allowed_hosts`, `allowed_clusters`, `allowed_datastores` and the resource pool, sets CPU, memory and disk size, attaches the NICs listed in `networking.connect_networks`, and applies guest customization.
2. **start**: powers the VM on, unless `enable_start_vm` is `false`.
3. **poststart**: records the expected configuration used for drift detection.
4. IP discovery: the plugin waits for the guest to report addresses and stores `ip`, `ip_v4`, `public_ip` and `networks`.

On day 2, `check_drift` compares CPU, memory, disk size, networks, `extra_config`, VM folder and name with vCenter, and `update` applies the differences.

<!-- {% raw %} -->
```mermaid
flowchart LR
    subgraph install
        A[create: clone + customize] --> B[start] --> C[poststart: save baseline] --> D[wait for IP]
    end
    subgraph day2 [day 2]
        E[check_drift] -->|flags changes| F[update]
        G{{execute_operation<br/>power · snapshot · resize}}
    end
    subgraph uninstall
        H[stop] --> I[delete]
    end
    D --> E
    F --> H
```
<!-- {% endraw %} -->

---

## Capabilities

### Compute and guest node types

| Node type | What it does | Install | Uninstall |
|---|---|---|---|
| `dell.nodes.vsphere.Server` | Linux or generic VM cloned from a template or VM, with networking, customization, boot order and `extra_config` | Creates and powers on (or adopts) | Deletes (adopted VMs are left in place) |
| `dell.nodes.vsphere.WindowsServer` | As `Server`, plus Windows sysprep: `windows_password`, `windows_organization`, `windows_timezone`, `custom_sysprep` | Creates and powers on | Deletes |
| `dell.nodes.vsphere.VMTemplate` | Downloads a VMDK over HTTP/HTTPS, uploads it to a datastore, registers a VM and marks it as a template | Creates (or adopts) template | Deletes template and its files |
| `dell.nodes.vsphere.OvfDeployment` | Deploys an OVF/OVA package from a local path or URL, maps its networks, optionally sets CPU, memory, disk, CD-ROM, boot settings | Imports and powers on | Deletes the VM |
| `dell.nodes.vsphere.ContentLibraryDeployment` | Deploys an OVF item from a vCenter content library | Deploys VM | Deletes the VM |

### Device and storage node types

| Node type | What it does | Install | Uninstall |
|---|---|---|---|
| `dell.nodes.vsphere.Storage` | Adds a virtual disk to one VM (size, thin provisioning, persistence mode) | Creates and attaches disk | Removes disk |
| `dell.nodes.vsphere.SCSIController` | Adds a SCSI controller (`paravirtual`, `lsilogic_sas`, `lsilogic`) | Attaches controller | Removes controller |
| `dell.nodes.vsphere.NIC` | Adds a network adapter to a VM, optionally with its own IP settings | Attaches NIC | Removes NIC |
| `dell.nodes.vsphere.PCIDevice` | PCI passthrough device from the VM's host | Attaches | Detaches |
| `dell.nodes.vsphere.USBDevice` | USB device from the VM's host | Attaches | Detaches |
| `dell.nodes.vsphere.SerialPort` | Host serial port | Attaches | Detaches |
| `dell.nodes.vsphere.ISO` | Uploads an ISO file to a datastore (or adopts one) | Uploads | Deletes (adopted ISO only with `force_delete`) |
| `dell.nodes.vsphere.CloudInitISO` | Builds a cloud-init seed ISO from inline or packaged files and stores it on a datastore | Builds and uploads | Deletes |

### Network node types

| Node type | What it does | Install | Uninstall |
|---|---|---|---|
| `dell.nodes.vsphere.Network` | Port group on a standard vSwitch or a distributed switch, with VLAN ID | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.IPPool` | vCenter IP pool (subnet, gateway, range) for a datacenter | Creates | Deletes |

### Inventory, cluster and placement node types

| Node type | What it does | Install | Uninstall |
|---|---|---|---|
| `dell.nodes.vsphere.Datacenter` | References an existing datacenter | Looks up | No change |
| `dell.nodes.vsphere.Datastore` | References an existing datastore | Looks up | No change |
| `dell.nodes.vsphere.VMFolder` | References an existing VM folder | Looks up | No change |
| `dell.nodes.vsphere.Host` | References an existing ESXi host. Source of `host_connected_to_host_group` | Looks up | No change |
| `dell.nodes.vsphere.Cluster` | References an existing cluster. Declares HA (`ha_config`, `hostmonitoring`, `vmmonitoring`) and DRS (`drs_config`) settings, which `update` applies | Looks up, records current HA settings | No change |
| `dell.nodes.vsphere.ResourcePool` | Resource pool on a host or cluster with CPU and memory allocation | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.HostGroup` | DRS host group | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.VMGroup` | DRS VM group, source of VM-Host and restart-dependency rules | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.VMAffinityRule` | Keeps the listed VMs on the same host | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.VMAntiAffinityRule` | Keeps the listed VMs on different hosts | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.VMRule` | Base type of the two rule types above | n/a | n/a |
| `dell.nodes.vsphere.TagCategory` | vSphere tag category (cardinality, associable types) | Creates (or adopts) | Deletes |
| `dell.nodes.vsphere.Tag` | vSphere tag in a category. If a tag with the same name already exists, the node reuses it and `update` does not change it | Creates (or adopts) | Deletes only if no object is still attached to the tag |

### Day-2 operations

The plugin defines no workflows of its own. Run these node operations on a running deployment with the built-in `execute_operation` workflow. `check_drift` and `update` also run through the built-in workflows of the same name.

| Operation | Node type | Purpose |
|---|---|---|
| `dell.interfaces.power.on` / `off` / `reset` / `reboot` / `shut_down` | Server | Power actions. `shut_down` asks the guest to shut down. Inputs: `max_wait_time`, `strict_power_state_validation` (default `false`) and `power_task_check_interval` (seconds, default `15`, at least 1). See [Strict power operations](#strict-power-operations) |
| `dell.interfaces.lifecycle.shutdown_guest` | Server | Guest OS shutdown |
| `dell.interfaces.freeze.suspend` / `resume` | Server | Suspend and resume the VM |
| `dell.interfaces.snapshot.list` | Server | Refresh the `snapshots_list` runtime property with every snapshot on the VM (name, ID, description, creation time) |
| `dell.interfaces.snapshot.create` | Server | Create a named snapshot (`snapshot_name`, `with_memory`, `description`, `force`, `allow_external_resource`) |
| `dell.interfaces.snapshot.apply` / `delete` | Server | Revert to, or delete, a named snapshot. The code needs `snapshot_name` and `snapshot_incremental: true`. The definition declares neither, so always pass both. Also takes `max_wait_time` and `allow_external_resource` |
| `dell.interfaces.modify.resize` | Server, Storage | Change CPU and memory (Server: pass `cpus` and `memory`, which the definition does not declare), or grow a disk (Storage, `storage.storage_size`) |
| `dell.interfaces.modify.add_permission` | Server | Grant a vSphere role on the VM to users or groups (`user_or_group_ids`, `role`, `domain`, `principal_type`) |
| `dell.interfaces.host.get_state` | Server | Refresh IP and power state. With `check_power_state_only: true`, only sets `is_server_poweredon`, `is_server_guest_running`, `is_server_suspended` |
| `dell.interfaces.lifecycle.check_drift` | Server, Storage, NIC, IPPool, Cluster, ResourcePool, Host, HostGroup, VMGroup, VMRule types, VMTemplate, TagCategory, Tag | Compare declared and actual state |
| `dell.interfaces.lifecycle.update` | Server, Storage, Cluster, Host, HostGroup, VMGroup, VMRule types, VMTemplate, TagCategory, Tag | Reconcile. On Server, `update_operation: disconnect-nic` disconnects all NICs, and the `turn_off_vm` input overrides the node property for this update |
| `dell.interfaces.operations.update` | ResourcePool | Reconcile a resource pool. ResourcePool declares `update` under `dell.interfaces.operations`, not `dell.interfaces.lifecycle` |

Full parameters for each operation are in [Operations](operations.md).

### Strict power operations

By default, `strict_power_state_validation` is `false` and the power operations keep their idempotent behaviour. For example, powering on a running VM succeeds. Set it to `true` on `dell.interfaces.power.on`, `off`, `reset`, `reboot` or `shut_down` to check the live vCenter state first and fail with a non-retryable error when:

- Another vCenter task is running on the VM.
- The VM is suspended.
- `on` or `off` is requested and the VM is already in that state.
- `reset`, `reboot` or `shut_down` is requested and the VM is not powered on.
- `reboot` is requested and VMware Tools is not running in the guest, or vCenter event history is not available. A hardware reset is not used as a fallback.

In strict mode, `reboot` is confirmed by a vCenter `VmGuestRebootEvent`, then a 15-second grace period, then a check for `poweredOn` with VMware Tools running. Reaching `max_wait_time` fails the operation instead of retrying. A transient vCenter communication error triggers a retry, and the retry resumes the operation already sent instead of sending it again. `power_task_check_interval` sets how often, in seconds, the plugin checks the vCenter task. It applies in both modes.

### Internal capability: resource fit

The Server code also contains resource-fit operations (`vsphere.vsphere_server_plugin.resource_fit.preflight` and `resolve_capacity_domain`). They are not declared in the plugin definition. They are an internal contract between the platform's VM service capacity tracker and the plugin. Workload blueprints must not call them.

### Relationships

| Relationship | From → To | Purpose |
|---|---|---|
| `dell.relationships.vsphere.storage_connected_to_server` | Storage → Server | Attach a disk to the VM |
| `dell.relationships.vsphere.controller_connected_to_vm` | SCSIController → Server | Attach a SCSI controller |
| `dell.relationships.vsphere.nic_connected_to_server` | NIC → Server | Attach a NIC |
| `dell.relationships.vsphere.server_connected_to_nic` | Server → NIC | Attach a NIC, declared from the server side |
| `dell.relationships.vsphere.nic_connected_to_network` | NIC → Network | Connect the NIC to a port group node (one per NIC) |
| `dell.relationships.vsphere.port_connected_to_network`, `port_connected_to_server` | Port → Network / Server | Generic connections |
| `dell.relationships.vsphere.pci_connected_to_server`, `usb_connected_to_server`, `serial_connected_to_server` | Device → Server | Attach passthrough devices |
| `dell.relationships.vsphere.ippool_connected_to_network` | IPPool → Network | IP pool for a network |
| `dell.relationships.vsphere.resource_pool_contained_in` | ResourcePool → Cluster / Host | Placement of the pool |
| `dell.relationships.vsphere.server_cloned_from_template` | Server → VMTemplate | Clone the VM from a template node |
| `dell.relationships.vsphere.host_group_contained_in_cluster` | HostGroup → Cluster | Create or validate the group in the cluster |
| `dell.relationships.vsphere.host_connected_to_host_group` | Host → HostGroup | Add the host to the group |
| `dell.relationships.vsphere.vm_group_contained_in_cluster` | VMGroup → Cluster | Create or validate the group in the cluster |
| `dell.relationships.vsphere.server_connected_to_vm_group` | Server → VMGroup | Add the VM to the group |
| `dell.relationships.vsphere.vm_group_must_run_on_host_group`, `vm_group_should_run_on_host_group`, `vm_group_should_not_run_on_host_group`, `vm_group_must_not_run_on_host_group` | VMGroup → HostGroup | Mandatory or preferential VM-Host affinity or anti-affinity rule |
| `dell.relationships.vsphere.vm_group_restart_depends_on_vm_group` | VMGroup → VMGroup | HA restart order: the source group restarts after the target |
| `dell.relationships.vsphere.vm_rule_contained_in_cluster` | VMRule type → Cluster | Create or validate the rule in the cluster |
| `dell.relationships.vsphere.server_connected_to_vm_rule` | Server → VMRule type | Add the VM to the rule |
| `dell.relationships.vsphere.drs_base_membership` | Base type | Base of the membership relationships above |
| `dell.relationships.vsphere.tag_belongs_to_category` | Tag → TagCategory | Create or resolve the tag in the category |
| `dell.relationships.vsphere.server_tagged_with` | Server → Tag | Attach the tag to the VM |

---

## Inputs at a glance

Every node needs a vCenter connection (`connection_config`, type `dell.types.vsphere.Config`). VM nodes also take `server` (sizing and source) and `networking`. The full property tables are on the [Inputs](inputs.md) page.

| Property | Applies to | Notes |
|---|---|---|
| `connection_config` | All nodes | `host`, `username`, `password`, `datacenter_name`, `resource_pool_name` (default `Resources`), `port`, `auto_placement` (declared as type `string`; set it to true for clusters), `allow_insecure`, `certificate_path` or `certificate_data` |
| `connection_config.proxy_settings` | All nodes | `interface_type` `OOB` (default) or `INB`, `auto_resolve` (default true), `target_id`, or `disable: true` for a direct connection |
| `server` | Server, WindowsServer | `name`, `template` or `clone_vm`, `cpus`, `memory` (MB), `disk_size` (GB), `disk_provision_type`, `add_scale_suffix`, CPU and memory hot-add flags |
| `networking` | Server, WindowsServer | `connect_networks` (per NIC: `name`, `management`, `external`, `switch_distributed`, `use_dhcp`, `ip`, `network`, `gateway`, `ipv6_addresses`, `adapter_type`, `network_connected`), `dns_servers`, `dns_suffix_list`, `domain` |
| `customization` | Server, WindowsServer | `linux_prep`, `cloud_init` (`metadata`, `userdata`), `windows` sysprep options, `hostname_strategy` (`fixed`, `prefix`, `vm_name`), `hostname_prefix` |
| `allowed_hosts`, `allowed_clusters`, `allowed_datastores`, `vm_folder` | Server, WindowsServer | Placement. The folder must already exist; nested paths like `Linux/Dev` work |
| `use_external_resource`, `force_stop`, `force_delete` | Most nodes | Adopt existing objects, and control stop or delete of adopted VMs |
| `turn_off_vm` | Server, NIC, PCIDevice, SerialPort | Allow the plugin to power the VM off for changes that need it |
| `on_name_update` | Server, VMTemplate | What a name change does on update. Server: `default`, `changeVmName` or `recreate`. VMTemplate: `default`, `changeTemplateName` or `rejoin` |

Keep vCenter credentials in a platform secret and read them with `get_secret`:

```yaml
connection_config:
  host: { get_secret: [vsphere_credentials, host] }
  username: { get_secret: [vsphere_credentials, username] }
  password: { get_secret: [vsphere_credentials, password] }
  datacenter_name: { get_secret: [vsphere_credentials, datacenter_name] }
  certificate_data: { get_secret: [vsphere_credentials, certificate_data] }
  auto_placement: 'true'
```

## Outputs at a glance

The plugin writes runtime properties that later nodes, outputs and capabilities can read with `get_attribute`. The full list is on the [Outputs](outputs.md) page.

| Runtime property | Node type | Meaning |
|---|---|---|
| `vsphere_server_id` | Server, OvfDeployment, ContentLibraryDeployment | Managed object ID of the VM. ContentLibraryDeployment writes it but does not declare it |
| `name` | Server | Final VM name, including any scale suffix. An adopted VM keeps its configured name with no suffix |
| `ip`, `ip_v4` | Server, NIC | IP of the management network (or first reported IP), and the first routable IPv4 address |
| `public_ip`, `networks` | Server | IP on the external network, and per-network details |
| `host_server`, `hypervisor_hostname`, `cluster_name` | Server | Where the VM runs |
| `datastores`, `datastore_ids`, `connected_nics` | Server | Datastores and NICs of the VM |
| `is_server_poweredon`, `is_server_guest_running`, `is_server_suspended` | Server | Power state, from `get_state` |
| `power_state` | Server | Live power state (`poweredOn`, `poweredOff` or `suspended`) after the last successful power operation or lifecycle `start` / `stop` |
| `snapshots_list` | Server | Every snapshot on the VM, parents first, from `dell.interfaces.snapshot.list` |
| `expected_configuration` | Server | Baseline used by `check_drift` |
| `datastore_file_name`, `scsi_id`, `attached_vm_id`, `storage_size` | Storage | Disk file, SCSI position, owning VM and size |
| `storage_image`, `vsphere_datacenter_id` | ISO, CloudInitISO | Datastore path of the image, for use as `cdrom_image` |
| `vsphere_network_id`, `network_name`, `mtu`, `cidr` | Network | Port group identity and settings |
| `vsphere_datastore_id`, `vsphere_resource_pool_id`, `vsphere_vm_folder_id`, `vsphere_hypervisor_host_id` | Datastore, ResourcePool, VMFolder, Host | IDs to pass to other nodes |
| `vsphere_cluster_id`, `vsphere_hypervisor_host_ids`, `ha_config`, `drs_config` | Cluster | Cluster identity, hosts and recorded HA/DRS settings. Only `vsphere_cluster_id` and `drs_config` are declared. The code also writes `vsphere_hypervisor_host_ids` and `ha_config` |
| `vsphere_host_group_name`, `vsphere_vm_group_name`, `virtual_machine_ids`, `vsphere_vm_rule_id` | HostGroup, VMGroup, VMRule types | DRS group and rule identity and members |
| `vsphere_vm_host_rules`, `vsphere_vm_dependency_rules` | VMGroup | Rules created by the VM-Host and restart-dependency relationships |
| `template_name`, `template_moid`, `vmdk_sha256` | VMTemplate | Template identity and checksum of the uploaded VMDK |
| `diff` | Cluster, Host, HostGroup, VMGroup, VMRule types, VMTemplate, Server | Drift found by the last `check_drift`. Declared only on HostGroup, VMGroup and VMRule types. On Server it holds tag drift found through `server_tagged_with` |

---

## Limitations and what the plugin does not do

Plan blueprints around these behaviours:

**Scope**
- The plugin cannot create or delete datacenters, datastores, clusters, ESXi hosts or VM folders. These node types only reference existing objects, and a `Host` cannot be updated.
- `Cluster` configures HA and DRS on an existing cluster. It does not add or remove hosts.
- The proxy connection does not support SOCKS5.
- `OvfDeployment` deploys into the first datacenter in the vCenter inventory. Networks in the package that are not listed in `network_mappings` are mapped to the last listed network and left disconnected.
- An OVF/OVA given as a URL must come from a web server that supports HTTP range requests.
- `ContentLibraryDeployment` accepts all EULAs of the library item automatically.
- Native cloud-init customization (`customization.cloud_init`) needs vCenter 7.0 U3 or later. `linux_prep` and `cloud_init` cannot both be set. Prefer it over the older `CloudInitISO` pattern for new Linux blueprints.

**Adopted VMs**
- With `use_external_resource: true`, uninstall does not stop or delete the VM unless `force_stop` or `force_delete` is set.
- Suspend and resume are always skipped on adopted VMs.
- Snapshot `create`, `apply` and `delete` are skipped on adopted VMs unless you pass `allow_external_resource: true` (default `false`). On `create`, `force` only replaces a snapshot with the same name. It does not unlock adopted VMs.

**Adopted VMs, day 2**
- An adopted VM keeps its configured `server.name`. No scale suffix is added.
- When `update` remaps an adopted VM, it re-reads the VM from vCenter without the cache, so `expected_configuration` includes changes made earlier in the same update.
- `check_drift` compares network names without regard to case.
- VMs onboarded by an earlier plugin version may have no `connect_networks_info` runtime property. For those VMs, `check_drift` skips the Connect network comparison.

**Changes that need care**
- The VM disk set by `server.disk_size` can only grow. Reducing it fails with `Cannot reduce disk size`.
- Changing NIC IP settings, DNS or domain on update re-runs guest customization. This needs `turn_off_vm: true` and a VM that allows customization. The VM is powered off while it runs.
- CPU and memory changes are applied to the running VM when its hot-add settings allow it. For changes a running VM cannot accept, such as reducing memory, set `turn_off_vm: true` so the plugin powers the VM off first.
- `PCIDevice` and `SerialPort` cannot be attached or detached while the VM is running. Set `turn_off_vm: true`. A VM can have only one serial port from this plugin.
- A `Storage` node attaches to exactly one VM. Disks cannot be resized while the VM is suspended.
- A snapshot that has child snapshots cannot be deleted. Snapshot create, apply and delete need a `snapshot_name`. With `snapshot_incremental: false` they do nothing. Apply and delete do not declare either input, so pass both.
- A managed `Tag` is deleted on uninstall only when no object is still attached to it.

**Validation the plugin enforces**
- VM names may contain only ASCII letters, numbers and hyphens, and must not be all numbers. Underscores in `server.name` become hyphens.
- At most one `management` and one `external` network per VM.
- `cpus` at least 1. `memory` at least 512 MB and a multiple of 128.
- A VM needs a source: `server.template`, `server.clone_vm`, or a `server_cloned_from_template` relationship.
- WindowsServer needs `windows_password` (or `agent_config.password`) and `windows_organization`, unless `custom_sysprep` is used. The plugin cannot detect when a custom sysprep finishes, so later steps must tolerate retries.

**DRS groups, rules and templates**
- VM-Host rules need DRS enabled on the cluster, and the VM group and host group in the same cluster. Changing a VM group's cluster is not supported. Recreate the group.
- vSphere needs at least one VM to create a VM rule and at least two to update a non-adopted rule. By default the plugin refuses VMs that are already in another rule. Set `force_overwrite_vmrule: true` to move them.
- `VMTemplate` with `on_name_update: rejoin` leaves the old managed template in vCenter. For adopted templates, `vmdk_url` changes are blocked and a deleted template cannot be restored.
- Relationship-level drift, such as a tag removed from a VM, is detected and logged but does not appear in the deployment's drift summary.

---

## Prerequisites

- vCenter Server reachable from the orchestrator over HTTPS, directly or through a platform proxy.
- A vCenter account with privileges for the objects in your blueprint, stored as a platform secret. Provide the vCenter CA certificate (`certificate_data` or `certificate_path`) rather than `allow_insecure: true`.
- A VM template, a VM to clone, a VMDK URL, an OVF/OVA package or a content library item to build VMs from.
- For guest customization, VMware Tools in the template. For `wait_ip` and IP outputs, the guest must report its addresses to vCenter.
- Existing datacenter, cluster or host, datastore, port groups and any VM folder the blueprint references.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:vsphere-plugin?version=>=3.3.5.0,<4.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
