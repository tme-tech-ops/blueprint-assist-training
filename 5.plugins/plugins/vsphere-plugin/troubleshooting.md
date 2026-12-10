---
title: "vSphere Plugin: Troubleshooting"
---

# vSphere Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The plugin records what it found in vCenter on each node instance. Check these runtime properties in the deployment before reading logs:

| Runtime property | Node type | Tells you |
|---|---|---|
| `vsphere_server_id`, `name` | Server, OvfDeployment, ContentLibraryDeployment | Whether the VM was created or found, and its final name. ContentLibraryDeployment writes `vsphere_server_id` without declaring it |
| `ip`, `ip_v4`, `public_ip`, `networks` | Server | Which addresses the guest reported, per network |
| `host_server`, `cluster_name`, `datastores` | Server | Where vCenter placed the VM |
| `is_server_poweredon`, `is_server_guest_running`, `is_server_suspended` | Server | Power and guest state, refreshed by `get_state` |
| `power_state`, `snapshots_list` | Server | Power state after the last successful power operation, and the snapshots found by `snapshot.list` |
| `expected_configuration` | Server | The baseline `check_drift` compares against |
| `use_external_resource` | Server, Storage | Whether the node adopted an existing object |
| `datastore_file_name`, `scsi_id`, `attached_vm_id` | Storage | Which VMDK the node manages and on which VM |
| `vsphere_network_id`, `switch_distributed` | Network | Which port group was found or created, and its switch type |
| `diff` | Cluster, Host, HostGroup, VMGroup, VMRule types, VMTemplate, Server | Drift found by the last `check_drift`. Declared only on HostGroup, VMGroup and VMRule types. On Server it holds tag drift found through `server_tagged_with` |
| `vsphere_vm_host_rules`, `vsphere_vm_dependency_rules` | VMGroup | Rules the relationships created in the cluster |
| `template_moid`, `vmdk_sha256` | VMTemplate | Template identity and checksum of the uploaded image |

Passwords and other sensitive values are masked in the execution logs.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| Connection or TLS error on the first operation | vCenter not reachable from the orchestrator, wrong `host` or `port`, or certificate not trusted | Check routing and `proxy_settings` (`interface_type`, `auto_resolve`, `target_id`, or `disable: true` for direct). Provide the vCenter CA in `certificate_data` or `certificate_path`. The proxy does not support SOCKS5 |
| `Could not use existing ... as no ... by that name exists!` | An adopted object (datastore, cluster, folder, port group, VM) has a different name, or is in another datacenter | Check the exact name and `connection_config.datacenter_name`. For distributed port groups, set `switch_distributed: true` |
| `... cannot currently be created by this plugin.` | `use_external_resource: false` on a Datacenter, Datastore, Cluster, Host or VMFolder | These types only reference existing objects. Set `use_external_resource: true` |
| `No template/clone_vm provided.` | The Server has no source | Set `server.template` or `server.clone_vm`, or add `server_cloned_from_template` to a `VMTemplate` node |
| `Computer name must contain only A-Z, a-z, 0-9, and hyphens` | Invalid `server.name` | Use letters, numbers and hyphens, not all numbers |
| `No more than one management network can be specified.` (or external) | Two entries in `connect_networks` flagged the same way | Flag at most one `management` and one `external` network |
| Install keeps retrying with `Management IP addresses not yet assigned.` | Guest has not reported an IP: no VMware Tools, no DHCP lease, or wrong port group | Check VMware Tools in the template, DHCP or the static settings, and the network name. With `network_connected: false` on the management NIC the check is skipped |
| `customization.cloud_init requires ...` or cloud-init customization rejected | vCenter older than 7.0 U3, or `metadata` missing | Upgrade vCenter, set `customization.cloud_init.metadata`, or use `linux_prep` instead |
| `customization.linux_prep and customization.cloud_init cannot both be set` | Both customization types in one node | Keep one of them |
| `windows_password must be provided ...` / `windows_organization must be provided ...` | WindowsServer without the required sysprep values | Set both, with the password from `get_secret`, or provide `custom_sysprep` |
| Update fails with `Customization is not allowed when VM is turned on. Check turn_off_vm flag` | NIC IP, DNS or domain changed on a running VM | Set `turn_off_vm: true` on the Server and run the update again. The VM is powered off during re-customization |
| `NIC Customization is not allowed on this Virtual Machine` | The VM does not allow guest re-customization | Change network settings inside the guest instead, for example with the [Ansible](../ansible-plugin/content.md) plugin |
| `Cannot reduce disk size` | `server.disk_size` lowered in an update | Disks can only grow. Restore the previous value |
| `Memory must be at least 512MB` / `Memory must be an integer multiple of 128` | Invalid `server.memory` or resize input | Use a multiple of 128 MB, 512 MB or more |
| Memory error when resizing a running VM | Change exceeds what hot-add allows, or memory is reduced | Set `turn_off_vm: true` so the VM is powered off for the resize |
| `PCI Device can't be attached while VM is running` (or Serial Port) | Device attach on a powered-on VM | Set `turn_off_vm: true` on the `PCIDevice` or `SerialPort` node |
| `pci device ... not found on vm host ...` / `usb device ... not found` | The device is not on the ESXi host running the VM | Pin the VM with `allowed_hosts`, and check `device_name` |
| `storage may be connected to at most one VM` | Storage node related to zero or several Servers | Keep exactly one `storage_connected_to_server` relationship |
| `Error during trying to resize storage: invalid VM state - 'suspended'` | Disk resize on a suspended VM | Resume the VM first |
| Snapshot, suspend or resume does nothing | The Server is adopted (`use_external_resource: true`), or `snapshot_incremental: false` | Suspend and resume are always skipped for adopted VMs. For snapshot `create`, `apply` and `delete` on an adopted VM, pass `allow_external_resource: true`. `force` does not unlock it. Pass `snapshot_incremental: true` |
| Snapshot apply or delete fails although `snapshot_name` is set | `apply` and `delete` also need `snapshot_incremental`, which the definition does not declare | Pass both `snapshot_name` and `snapshot_incremental: true` |
| `Snapshot ... already exists.` | Name reused | Choose a new `snapshot_name`, or set `force: true` to replace it |
| `Sub snapshots ... found` on snapshot delete | The snapshot has children | Delete the child snapshots first |
| `cannot start: the VM is already in the requested power state` (or `stop`) | Strict power mode (`strict_power_state_validation: true`) and the VM is already on or off | Check `power_state` first, or leave strict mode off to keep the idempotent behaviour |
| `cannot ...: the VM is suspended` or `cannot ...: the VM is not powered on` | Strict power mode. A suspended VM is rejected, and `reset`, `reboot` and `shut_down` need a powered-on VM | Resume or power on the VM, then run the operation again |
| `cannot ...: another task (...) is blocking the VM.` | Strict power mode found a running vCenter task on the VM | Wait for the task to finish, then run the operation again |
| `cannot reboot: VMware Tools is not running in the guest operating system.` | Strict `reboot` needs VMware Tools running. No hardware reset is used as a fallback | Start VMware Tools in the guest, or use `reset` |
| `reboot completion cannot be verified because vCenter event history is unavailable.` | Strict `reboot` confirms the reboot through vCenter events | Make sure vCenter event history is available, or leave strict mode off |
| `... did not finish within max_wait_time (... seconds).` | Strict power mode does not retry when `max_wait_time` is reached | Raise `max_wait_time`. Check the VM state in vCenter before running the operation again |
| `power_task_check_interval must be an integer of at least 1 second` | Invalid check interval | Use a whole number of seconds, 1 or more |
| `Role '...' was not found in vCenter.` on `add_permission` | Role name mismatch | Use a role name listed in the error message |
| `Principal '...' could not be resolved as a user or a group` | Automatic detection does not work for the embedded SSO domain | Set `principal_type` to `user` or `group` |
| `vSphere requires at least one VM to be specified when creating ...` | A VM rule with no members at creation | List the first VM in `virtual_machine_ids` and add `depends_on` to it |
| VM rule rejects a VM that is in another rule | Default protection against overlapping rules | Set `force_overwrite_vmrule: true` to move the VM |
| `Could not find ...` from `OvfDeployment` | Resource pool, folder, host, datastore or network name not found in the first datacenter | Check names in `target`, `datastore_name` and `network_mappings` |
| OVF import from URL fails with `Site does not accept ranges` | The web server does not support HTTP range requests | Host the package on a server that supports range requests |
| `Library doesn't exist.` / `Template doesn't exist.` | Wrong `library_name` or `template_name` on `ContentLibraryDeployment` | Check the names in the vCenter content library |
| VMTemplate update fails for an adopted template | The template was deleted, or its disk files are missing | The plugin cannot restore adopted templates. Recreate it in vCenter, or manage it with `use_external_resource: false` |
| Tag detached in vCenter but drift summary shows nothing | Relationship-level drift is only logged | Check the execution log for `Drift detected` messages, then run `update` to re-attach |

## Rolling back

- **Created objects:** uninstall deletes VMs, disks, NICs, port groups, resource pools, groups, rules, templates and tags that the deployment created. A tag is kept while any object is still attached to it.
- **Adopted objects:** uninstall leaves them in place. A VM is stopped or deleted only with `force_stop` or `force_delete`. Membership added to an adopted group or rule by a relationship is removed. Members that were there before are kept.
- **Snapshots:** take one with `dell.interfaces.snapshot.create` before risky changes, and revert with `dell.interfaces.snapshot.apply`. On adopted VMs, snapshot operations need `allow_external_resource: true`.
- **Not reversible by uninstall:** HA and DRS settings applied to a `Cluster`, disk growth, and changes made inside the guest by customization.
