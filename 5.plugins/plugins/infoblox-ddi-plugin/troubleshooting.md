---
title: "Infoblox DDI Plugin: Troubleshooting"
---

# Infoblox DDI Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The plugin records the Infoblox object it manages, and an audit trail, on each node instance. Check these runtime properties in the deployment before reading logs:

| Runtime property | Node type | Tells you |
|---|---|---|
| `allocated_ip`, `allocated_ref` | IPAllocation | The address and fixed-address reference this node owns. Empty `allocated_ref` means nothing will be released on uninstall |
| `allocation_type` | IPAllocation | Set to `skip` when no address was allocated |
| `dns_ref`, `fqdn`, `record_type` | DNSRecord | The record this node will delete on uninstall, including an adopted record |
| `validated_hostname`, `validation_status` | NamingPolicy | Whether the hostname check passed |
| `dhcp_ref`, `network_ref` | DHCPOption, Network, NetworkDiscovery | Which Infoblox network object was used |
| `gateway`, `discovered_networks`, `discovered_cidrs` | NetworkDiscovery | What a lookup returned |
| `infoblox_audit_log` | Most node types | Last 100 events with `operation`, `status`, `resource_id`, `resource_ref`, `details` and `error` |
| `last_cleanup_report` | IPAllocation | Result of the last `cleanup` run |

In the execution log, filter for `[AUDIT]` to see one JSON event per Infoblox change. Credentials and certificate material are masked (`sensitive_keys`), and passwords, tokens and secret paths are redacted from audit events.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| `'infoblox_server' must include the scheme` on `Connection` install | URL without `https://`. Only the `Connection` node checks this. Other node types fail later with a connection error | Set the full base URL, for example `https://infoblox.example.com` |
| `Basic authentication failed: invalid username or password` | Wrong secret, or the WAPI user is not allowed API access | Check the secret the blueprint reads. Check the user's API permission in Infoblox |
| `Certificate authentication failed: certificate rejected` | Client certificate not trusted or not mapped to a WAPI user | Check the Grid's certificate authentication setup. Set `use_certificate: true` and fill `infoblox_certificate_credentials` with `cert` and `private_key` |
| `Certificate auth requires 'cert' and 'private_key'` | Certificate authentication selected, but the certificate secret is empty | Point `infoblox_certificate_credentials` at the secret keys holding the PEM values |
| Operation fails after "cannot reach server" or "Connection Timeout" | Grid not reachable from the orchestrator, or slow responses | Check routing and firewall to the Grid. Raise `connection_timeout`. The plugin retries up to `max_retries` before failing |
| TLS verification errors | `certificate_data` does not contain the CA that signed the Grid certificate | Supply the Grid CA bundle in `certificate_data`. Without `certificate_data`, verification is off, even with `verify_ssl: true` |
| `Failed to validate connection: HTTP ...` | WAPI rejected the probe request, for example because `wapi_version` is not supported by the Grid | Set a WAPI version that the Grid supports |
| `IP pool exhausted for network` | No free address left in `ipam_network` | Free addresses, extend the network, or allocate from another network |
| `Static IP ... is already allocated in Infoblox by another resource` | A fixed address exists at `ip_address` that this node did not create | Choose a free address, remove the stale fixed address, or use `dynamic` |
| `'ip_address' is required when allocation_type is 'static'` | Static mode without an address | Set `ip_address`, or pass `allocation_type` as an input of the `create` operation |
| `'record_value' for an A record must be a valid IPv4 address` | `record_value` was empty or unresolved when the node ran | Pass `record_value` as an input of the `create` operation with `get_attribute`, and make the DNS node depend on the `IPAllocation` node |
| DNS create fails with a WAPI error | Zone missing in the DNS `view`, or the reverse zone missing for a PTR | Create the forward and reverse zones in Infoblox. Check `view` |
| DNS install succeeds, but the record has another value | A record of the same type and name already existed and was adopted | Check `dns_ref`. Remove or rename the existing record and reinstall. Use `NamingPolicy` with `check_conflict: true` |
| `Hostname conflict: an A record for ... already exists` | `check_conflict` found an existing A record | Pick another hostname, or remove the stale record. Then reinstall the `NamingPolicy` node. Do not resume or retry: the node already marked the hostname as validated, so a re-run skips the conflict check |
| `does not match naming pattern` or `exceeds max length` | Hostname fails the `NamingPolicy` rules | Fix the hostname, or adjust `naming_pattern` and `max_length` |
| `Network ... not found in Infoblox` from DHCPOption | `dhcp_network` does not exist as a network object | Create the network first, for example with a `Network` node and `depends_on` |
| `Extensible attribute 'vsphere_network_name' does not exist` | Attribute definition missing | Create it in Infoblox, or with an `ExtensibleAttribute` node |
| `No CIDR tagged for network name` | No network has `vsphere_network_name` equal to the given name | Tag the network with `NetworkExtensibleAttribute`. The value must match exactly |
| `Attribute ... is not defined as an extensible attribute` | `extattrs` uses an attribute that has no definition | Create the definition first and add `depends_on` |
| `is of type INTEGER` (or EMAIL, URL, DATE) `but value ... is not valid` | Value does not match the attribute type | Fix the value. Dates use `YYYY-MM-DD` |
| NetworkExtensibleAttribute uninstall fails with `is not defined as an extensible attribute` | The attribute definition was deleted before the attribute values | Add a `depends_on` relationship from the `NetworkExtensibleAttribute` node to the `ExtensibleAttribute` node, so uninstall removes the values first |
| ExtensibleAttribute install fails with an HTTP error | A definition with that name already exists | Remove the node and use the existing definition. Do not let the node own a shared definition |
| `gateway` is empty after a lookup | Network has neither a `gateway_address` attribute nor a `routers` DHCP option | Set one of them on the network |

## Rolling back

- **Uninstall** releases what each node recorded: the fixed address (`allocated_ref`), the DNS record (`dns_ref`), the network's DHCP options (all of them), the extensible attribute values it set, any network it created or adopted, and any attribute definition with the configured name. `ExtensibleAttribute` does not adopt an existing definition, but its uninstall deletes the definition by name. `NetworkExtensibleAttribute` needs the attribute definitions to still exist when it is uninstalled, so make it depend on the `ExtensibleAttribute` nodes. Objects already gone from Infoblox are treated as clean.
- **Not restored by uninstall:** DHCP options and attribute values that existed before install, adopted DNS records, and adopted networks (which are deleted). Record what exists in Infoblox before pointing these nodes at shared objects.
- **Addresses left by failed runs:** run `dell.interfaces.infoblox.maintenance.cleanup` on an `IPAllocation` node with the list of addresses. See [Use cases](use-cases.md#5-audit-review-and-orphaned-address-cleanup).
