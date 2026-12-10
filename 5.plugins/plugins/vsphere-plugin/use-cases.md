---
title: "vSphere Plugin: Use Cases"
---

# vSphere Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share one vCenter connection, defined once with a YAML anchor. The secret `vsphere_credentials` holds the vCenter host, account, datacenter name and CA certificate:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:vsphere-plugin?version=>=3.3.5.0,<4.0.0.0

dsl_definitions:
  vcenter: &vcenter
    host: { get_secret: [vsphere_credentials, host] }
    username: { get_secret: [vsphere_credentials, username] }
    password: { get_secret: [vsphere_credentials, password] }
    datacenter_name: { get_secret: [vsphere_credentials, datacenter_name] }
    certificate_data: { get_secret: [vsphere_credentials, certificate_data] }
    resource_pool_name: Resources
    auto_placement: 'true'
```

| # | Use case | Main node types |
|---|---|---|
| 1 | [Linux VM from a template with static IP](#1-linux-vm-from-a-template-with-static-ip) | `Server` |
| 2 | [Windows VM with sysprep customization](#2-windows-vm-with-sysprep-customization) | `WindowsServer` |
| 3 | [Additional storage and devices for a VM](#3-additional-storage-and-devices-for-a-vm) | `Storage`, `SCSIController`, `NIC` |
| 4 | [Golden template from a VMDK image](#4-golden-template-from-a-vmdk-image) | `VMTemplate`, `Server` |
| 5 | [Virtual appliance from an OVF or OVA package](#5-virtual-appliance-from-an-ovf-or-ova-package) | `OvfDeployment`, `ContentLibraryDeployment`, `Server` |
| 6 | [Placement and availability with DRS and HA rules](#6-placement-and-availability-with-drs-and-ha-rules) | `Cluster`, `HostGroup`, `VMGroup`, `VMAntiAffinityRule` |
| 7 | [Day-2 operations, tags and permissions](#7-day-2-operations-tags-and-permissions) | `Server`, `TagCategory`, `Tag` |

---

## 1. Linux VM from a template with static IP

**Goal:** Provision a Linux VM from a vCenter template with a fixed address, DNS and hostname, ready for configuration management. This is the pattern behind VM-as-a-Service style offers.

**Flow:**
1. `create` clones the template into the allowed cluster and datastore, and sets CPU, memory and disk size.
2. Guest customization (`linux_prep`) sets the hostname, IP, gateway, DNS and timezone.
3. `start` powers the VM on. The plugin waits until the guest reports the management IP.
4. The IP is exposed as a capability for the next blueprint step.

```mermaid
flowchart LR
    U[Portal] -->|order VM| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
    end
    P -->|clone + customize| V[vCenter]
    T[(VM template)] -->|source| V
    V -->|place on cluster,<br/>datastore| VM[Linux VM]
    VM -->|VMware Tools<br/>reports IP| V
    P -.->|ip, vsphere_server_id| O
```

```yaml
node_templates:
  app_vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      agent_config:
        install_method: none
      allowed_clusters: [Cluster-A]
      allowed_datastores: [vsan-datastore-01]
      vm_folder: Linux/Apps
      server:
        name: app-vm-01
        template: rhel9-template
        cpus: 2
        memory: 4096
        disk_size: 60
      networking:
        domain: example.com
        dns_servers: [192.0.2.53]
        connect_networks:
          - name: VM-Network-Prod
            switch_distributed: true
            management: true
            use_dhcp: false
            network: 192.0.2.0/24
            gateway: 192.0.2.1
            ip: 192.0.2.20
      customization:
        hostname_strategy: vm_name
        linux_prep:
          linux_timezone: Etc/UTC
          hw_clock_utc: true

capabilities:
  vm_ip:
    value: { get_attribute: [app_vm, ip] }
```

For cloud-init images on vCenter 7.0 U3 or later, replace `linux_prep` with `customization.cloud_init.metadata` (and optional `userdata`).

**Outputs:** `ip`, `ip_v4`, `vsphere_server_id`, `name`, `host_server`, `cluster_name`, `datastores`, `networks`.

**Watch for:**
- `server.name` may contain only letters, numbers and hyphens. Underscores are converted to hyphens. When scaling to more than one instance, keep `add_scale_suffix: true`.
- Only one `management` and one `external` network per VM. `ip` is taken from the management network.
- The folder in `vm_folder` must already exist.
- `linux_prep` and `cloud_init` cannot be used together.

---

## 2. Windows VM with sysprep customization

**Goal:** Deploy a Windows Server VM with a unique SID, administrator password, organization and timezone set by sysprep.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
        K[(Secrets)] -.->|admin password| O
    end
    P -->|clone template| V[vCenter]
    P -->|sysprep spec:<br/>SID, password, timezone| V
    V --> W[Windows VM]
    W -->|reboot after sysprep,<br/>reports IP| V
    P -.->|ip| O
```

```yaml
node_templates:
  win_vm:
    type: dell.nodes.vsphere.WindowsServer
    properties:
      connection_config: *vcenter
      agent_config:
        install_method: none
      server:
        name: win-app-01
        template: win2022-template
        cpus: 4
        memory: 8192
      networking:
        connect_networks:
          - name: VM-Network-Prod
            management: true
            use_dhcp: true
      windows_password: { get_secret: win_admin_password }
      windows_organization: Example Corp
      customization:
        windows:
          change_sid: true
          sysprep_reboot: reboot
          auto_logon: false
```

**Outputs:** `ip`, `vsphere_server_id`, `windows_details` (timezone and organization), `os_family`.

**Watch for:**
- `windows_password` is a top-level property. Do not put password material under `customization.windows`.
- `sysprep_reboot` accepts `reboot`, `noreboot` or `shutdown`. `netbios_mode` accepts `disableNetBIOS`, `enableNetBIOS` or `enableNetBIOSViaDhcp`.
- With `custom_sysprep`, the plugin returns as soon as IPs are assigned, before sysprep finishes. Later steps must retry.
- `windows_timezone` is a Windows timezone index. The default `90` is GMT without daylight saving.

---

## 3. Additional storage and devices for a VM

**Goal:** Add a data disk on its own SCSI controller and a second NIC to a VM, then grow the disk on day 2.

<!-- {% raw %} -->
```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
        R{{resize / update}} -.-> P
    end
    VM[Server]
    C[SCSIController<br/>paravirtual] -->|controller_connected_to_vm| VM
    D[Storage<br/>200 GB thin] -->|storage_connected_to_server| VM
    N[NIC<br/>VMXNET3] -->|nic_connected_to_server| VM
    P -->|reconfigure VM| V[vCenter]
    V --> DS[(Datastore<br/>VMDK file)]
```
<!-- {% endraw %} -->

```yaml
node_templates:
  app_vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      agent_config:
        install_method: none
      server:
        name: db-vm-01
        template: rhel9-template
        cpus: 4
        memory: 16384
      networking:
        connect_networks:
          - name: VM-Network-Prod
            management: true
            use_dhcp: true

  data_controller:
    type: dell.nodes.vsphere.SCSIController
    properties:
      connection_config: *vcenter
      busNumber: 1
      adapterType: paravirtual
    relationships:
      - type: dell.relationships.vsphere.controller_connected_to_vm
        target: app_vm

  data_disk:
    type: dell.nodes.vsphere.Storage
    properties:
      connection_config: *vcenter
      storage:
        storage_size: 200
        thin_provision: true
        mode: persistent
    relationships:
      - type: dell.relationships.vsphere.storage_connected_to_server
        target: app_vm
      - type: dell.relationships.depends_on
        target: data_controller

  backup_nic:
    type: dell.nodes.vsphere.NIC
    properties:
      connection_config: *vcenter
      name: VM-Network-Backup
      switch_distributed: true
      adapter_type: Vmxnet3
    relationships:
      - type: dell.relationships.vsphere.nic_connected_to_server
        target: app_vm
```

**Day 2:** to grow the disk, either change `storage.storage_size` in a deployment update (the Storage node's `check_drift` and `update` apply it), or run `dell.interfaces.modify.resize` on `data_disk` with `storage: { storage_size: 300 }` through `execute_operation`. Grow the file system inside the guest afterwards, for example with the [Ansible](../ansible-plugin/content.md) plugin.

**Outputs:** `datastore_file_name`, `scsi_id`, `attached_vm_id`, `attached_vm_name`, `storage_size` on the disk. `ip` and `ip_v4` on the NIC when it has a network configuration.

**Watch for:**
- A `Storage` node attaches to exactly one VM.
- Disks cannot be resized while the VM is suspended.
- To reuse an existing disk, set `use_external_resource: true` and supply `scsi_id`, `datastore_file_name` and `storage_size` in `storage`.
- PCI passthrough and serial ports cannot be attached to a running VM. Set `turn_off_vm: true` on `PCIDevice` or `SerialPort` nodes.

---

## 4. Golden template from a VMDK image

**Goal:** Turn a published VMDK image into a vCenter template, keep it under drift control, and clone servers from it.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
    end
    W[(Image server<br/>HTTPS VMDK)] -->|download,<br/>SHA-256 check| P
    P -->|upload VMDK| DS[(Datastore)]
    P -->|register VM,<br/>set hardware,<br/>mark as template| V[vCenter]
    DS --> T[VMTemplate]
    S[Server] -->|server_cloned_from_template| T
    T -->|clone| VM[New VM]
```

```yaml
node_templates:
  rhel_template:
    type: dell.nodes.vsphere.VMTemplate
    properties:
      connection_config: *vcenter
      template_name: rhel9-golden
      vmdk_url: https://images.example.com/rhel9/rhel9-golden.vmdk
      vmdk_url_credentials_secret_name: image_server_credentials
      datacenter_name: DC-01
      datastore_name: vsan-datastore-01
      resource_pool_name: Resources
      vm_folder: Templates
      storage_policy_name: vSAN Default Storage Policy
      hardware_config:
        guest_os_id: rhel9_64Guest
        num_cpus: 2
        memory_mb: 4096
        network_adapter: vmxnet3

  rhel_vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      agent_config:
        install_method: none
      server:
        name: rhel-from-golden
        template: ''
        cpus: 2
        memory: 4096
      networking:
        connect_networks:
          - name: VM-Network-Prod
            management: true
            use_dhcp: true
    relationships:
      - type: dell.relationships.vsphere.server_cloned_from_template
        target: rhel_template
```

**Day 2:** `check_drift` detects hardware drift, a deleted template, a missing VMDK and VMDK content changes. `update` reconfigures hardware in place, or deletes and recreates the template when the image or `vmdk_url` changes.

**Outputs:** `template_name`, `template_moid`, `vmdk_sha256`, `vmdk_source_url`, `diff`.

**Watch for:**
- Set `server.template: ''` on the Server. The relationship supplies the template name.
- `storage_policy_name` is required on vSAN datastores.
- The secret named in `vmdk_url_credentials_secret_name` must contain `username` and `password` keys.
- `on_name_update: rejoin` leaves the old managed template in vCenter. Adopted templates (`use_external_resource: true`) cannot change `vmdk_url` and cannot be restored if deleted.
- Deleting a managed template warns about VMs cloned from it, then removes the template and its files.

---

## 5. Virtual appliance from an OVF or OVA package

**Goal:** Deploy a vendor appliance shipped as an OVF/OVA package, then manage the resulting VM like any other server.

| Approach | Node type | Best for |
|---|---|---|
| Package file or URL | `dell.nodes.vsphere.OvfDeployment` | An OVF/OVA on a web server or local path, with network mapping and optional CPU, memory, disk and boot settings |
| Content library | `dell.nodes.vsphere.ContentLibraryDeployment` | An OVF item already published in a vCenter content library. Target and network mappings use vSphere object IDs |

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
    end
    F[(OVA on HTTPS<br/>web server)] -->|streamed by plugin| P
    P -->|import vApp,<br/>map networks| V[vCenter]
    V --> A[Appliance VM]
    S[Server<br/>use_external_resource] -.->|adopt by name| A
    P -.->|ip, power ops,<br/>snapshots| S
```

```yaml
node_templates:
  appliance:
    type: dell.nodes.vsphere.OvfDeployment
    properties:
      connection_config: *vcenter
      ovf_name: monitoring-appliance-01
      ovf_source: https://downloads.example.com/appliance/monitoring-1.4.ova
      datastore_name: vsan-datastore-01
      disk_provisioning: thin
      target:
        resource_pool: Resources
        folder: Appliances
      network_mappings:
        - key: VM Network
          value: VM-Network-Mgmt
      cpus: 4
      memory: 8192

  appliance_vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      use_external_resource: true
      agent_config:
        install_method: none
      server:
        name: monitoring-appliance-01
      networking: {}
    relationships:
      - type: dell.relationships.depends_on
        target: appliance
```

**Outputs:** `vsphere_server_id` on the deployment node. On the adopted server: `ip`, `vsphere_server_id`, `host_server`.

**Watch for:**
- `OvfDeployment` imports into the first datacenter in the vCenter inventory.
- Networks in the package that are not in `network_mappings` are mapped to the last listed network and disconnected.
- A URL source must support HTTP range requests.
- `ContentLibraryDeployment` accepts the item's EULAs automatically.
- Because `appliance_vm` is adopted, uninstalling it does not delete the VM. The `appliance` node deletes it. Suspend and resume are skipped on adopted servers. Snapshot operations are skipped too, unless you pass `allow_external_resource: true`.

---

## 6. Placement and availability with DRS and HA rules

**Goal:** Pin licensed workloads to a subset of hosts, keep redundant VMs on different hosts, and set cluster HA and DRS behaviour.

```mermaid
flowchart LR
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
    end
    P --> CL[Cluster<br/>HA + DRS settings]
    HG[HostGroup<br/>licensed hosts] -->|host_group_contained_in_cluster| CL
    H1[Host esxi-01] -->|host_connected_to_host_group| HG
    VG[VMGroup<br/>app VMs] -->|vm_group_contained_in_cluster| CL
    VG -->|vm_group_should_run_on_host_group| HG
    AR[VMAntiAffinityRule] -->|vm_rule_contained_in_cluster| CL
    VM1[Server app-01] -->|server_connected_to_vm_group| VG
    AR -->|virtual_machine_ids| VM1
    VM2[Server app-02] -->|server_connected_to_vm_rule| AR
    VM2 -->|server_connected_to_vm_group| VG
```

```yaml
node_templates:
  cluster:
    type: dell.nodes.vsphere.Cluster
    properties:
      connection_config: *vcenter
      name: Cluster-A
      use_external_resource: true
      vmmonitoring:
        enable_vmmonitoring: true
        vm_monitoring_type: vmMonitoringOnly
      hostmonitoring:
        enable_hostmonitoring: true
        vm_restart_priority: medium
        host_isolation_response: powerOff
      drs_config:
        enabled: true
        automation_level: fullyAutomated
        migration_threshold: 3

  esxi_01:
    type: dell.nodes.vsphere.Host
    properties:
      connection_config: *vcenter
      name: esxi-01.example.com
    relationships:
      - type: dell.relationships.vsphere.host_connected_to_host_group
        target: licensed_hosts

  licensed_hosts:
    type: dell.nodes.vsphere.HostGroup
    properties:
      connection_config: *vcenter
      name: licensed-hosts
    relationships:
      - type: dell.relationships.vsphere.host_group_contained_in_cluster
        target: cluster

  app_vms:
    type: dell.nodes.vsphere.VMGroup
    properties:
      connection_config: *vcenter
      name: app-vms
    relationships:
      - type: dell.relationships.vsphere.vm_group_contained_in_cluster
        target: cluster
      - type: dell.relationships.vsphere.vm_group_should_run_on_host_group
        target: licensed_hosts

  app_01:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      allowed_clusters: [Cluster-A]
      server: { name: app-01, template: rhel9-template, cpus: 2, memory: 4096 }
      networking:
        connect_networks:
          - { name: VM-Network-Prod, management: true, use_dhcp: true }
    relationships:
      - type: dell.relationships.vsphere.server_connected_to_vm_group
        target: app_vms

  keep_apart:
    type: dell.nodes.vsphere.VMAntiAffinityRule
    properties:
      connection_config: *vcenter
      name: app-keep-apart
      mandatory: false
      virtual_machine_ids:
        - { get_attribute: [app_01, vsphere_server_id] }
    relationships:
      - type: dell.relationships.vsphere.vm_rule_contained_in_cluster
        target: cluster
      - type: dell.relationships.depends_on
        target: app_01

  app_02:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      allowed_clusters: [Cluster-A]
      server: { name: app-02, template: rhel9-template, cpus: 2, memory: 4096 }
      networking:
        connect_networks:
          - { name: VM-Network-Prod, management: true, use_dhcp: true }
    relationships:
      - type: dell.relationships.vsphere.server_connected_to_vm_group
        target: app_vms
      - type: dell.relationships.vsphere.server_connected_to_vm_rule
        target: keep_apart
```

For HA restart ordering, add `dell.relationships.vsphere.vm_group_restart_depends_on_vm_group` from the dependent VM group (for example application VMs) to the group it depends on (for example database VMs).

**Day 2:** `check_drift` on `HostGroup`, `VMGroup` and the rule nodes detects membership changes made in vCenter and deleted groups or rules. `update` restores the declared membership. On `Cluster`, `update` applies the declared HA and DRS settings.

**Outputs:** `vsphere_cluster_id`, `vsphere_hypervisor_host_ids`, `vsphere_host_group_name`, `vsphere_vm_group_name`, `virtual_machine_ids`, `vsphere_vm_rule_id`, `vsphere_vm_host_rules`, `vsphere_vm_dependency_rules`, `diff`.

**Watch for:**
- The cluster must already exist and have DRS enabled for VM-Host rules. The plugin does not create clusters.
- Groups and rules must be in the same cluster as their members.
- vSphere needs at least one VM to create a rule, so the first VM is listed in `virtual_machine_ids` and the rule depends on it. Further VMs join through `server_connected_to_vm_rule`.
- A VM already in another rule is rejected unless `force_overwrite_vmrule: true`.
- `must_` relationships are hard constraints. DRS will not place VMs outside the rule, even at the cost of balance. Prefer `should_` rules unless licensing requires otherwise.
- Changing a VM group's cluster is not supported. Avoid circular restart dependencies.

---

## 7. Day-2 operations, tags and permissions

**Goal:** Operate VMs after deployment: classify them with vSphere tags, give an application team a role on their VM, and take snapshots before changes.

```mermaid
flowchart LR
    U[Operator] -->|execute_operation| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[vSphere plugin]
    end
    P -->|snapshot · power · resize| VM[VM]
    P -->|grant role| PERM[VM permissions<br/>users / AD groups]
    TC[TagCategory<br/>Environment] --> TG[Tag<br/>Production]
    VM -->|server_tagged_with| TG
    P -->|vSphere Automation API| TG
```

```yaml
node_templates:
  env_category:
    type: dell.nodes.vsphere.TagCategory
    properties:
      connection_config: *vcenter
      name: Environment
      cardinality: SINGLE
      associable_types: [VirtualMachine]

  prod_tag:
    type: dell.nodes.vsphere.Tag
    properties:
      connection_config: *vcenter
      name: Production
    relationships:
      - type: dell.relationships.vsphere.tag_belongs_to_category
        target: env_category

  app_vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter
      server: { name: app-vm-01, template: rhel9-template, cpus: 2, memory: 4096 }
      networking:
        connect_networks:
          - { name: VM-Network-Prod, management: true, use_dhcp: true }
    relationships:
      - type: dell.relationships.vsphere.server_tagged_with
        target: prod_tag
```

Run these on `app_vm` with `execute_operation`:

| Operation | Example parameters |
|---|---|
| `dell.interfaces.snapshot.create` | `snapshot_name: pre-upgrade`, `with_memory: false`, `description: Before app upgrade` |
| `dell.interfaces.snapshot.list` | None. Refreshes `snapshots_list` |
| `dell.interfaces.snapshot.apply` | `snapshot_name: pre-upgrade`, `snapshot_incremental: true` |
| `dell.interfaces.snapshot.delete` | `snapshot_name: pre-upgrade`, `snapshot_incremental: true` |
| `dell.interfaces.modify.add_permission` | `user_or_group_ids: [app-team]`, `domain: EXAMPLE.COM`, `role: App-Operator`, `principal_type: group` |
| `dell.interfaces.modify.resize` | `cpus: 4`, `memory: 8192` (accepted by the code, not declared in the definition) |
| `dell.interfaces.power.reboot` | `max_wait_time: 300`, optionally `strict_power_state_validation: true` |
| `dell.interfaces.host.get_state` | `check_power_state_only: true` |

**Outputs:** `is_server_poweredon`, `is_server_guest_running`, `is_server_suspended` after `get_state`. `power_state` after a power operation. `snapshots_list` after `snapshot.list`. `cpus` and `memory` after a resize.

**Watch for:**
- The tag can be attached to adopted VMs as well. The VM does not have to be created by this blueprint.
- With `SINGLE` cardinality, attaching a tag removes any other tag from the same category on that VM.
- A tag removed from the VM in vCenter is detected by `check_drift` and re-attached by `update`. This relationship-level drift is logged, but not shown in the drift summary.
- `add_permission` validates `role` against the roles in vCenter. For the embedded `vsphere.local` domain, set `principal_type` to `user` or `group`, because automatic detection only works with an attached directory such as Active Directory.
- Snapshots: `snapshot_name` is required. `apply` and `delete` do not declare `snapshot_name` or `snapshot_incremental`, so pass both. Snapshots with child snapshots cannot be deleted. Snapshot operations are skipped on adopted VMs unless you pass `allow_external_resource: true`.
- With `strict_power_state_validation: true`, `reboot` fails if the VM is not powered on, VMware Tools is not running, or another task is running on the VM. See [Strict power operations](content.md#strict-power-operations).
