---
title: "Infoblox DDI Plugin"
---

# Infoblox DDI Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Infoblox DDI plugin automates DNS, DHCP and IP address management (DDI) on an Infoblox Grid through the Infoblox WAPI REST API. Each node type in a blueprint maps to one Infoblox object or check: a fixed-address IP allocation, a DNS record, the DHCP options of a network, an IPv4 network, an extensible attribute, or a hostname validation. Install creates or applies the object and records its Infoblox object reference (`_ref`). Uninstall uses that reference to release or remove it again.

| Item | Value |
|---|---|
| Package name | `infoblox-ddi-plugin` |
| Version documented | **1.0.0.2** |
| Executor | `central_deployment_agent` (runs on the orchestrator, not on the Infoblox appliance) |
| Supported targets | Infoblox Grid Manager or Grid Member with WAPI. Default WAPI version `2.12` |
| Connection | HTTPS or HTTP to the WAPI base URL, with basic (username and password) or client-certificate authentication |
| Node types | 9 |
| Relationships | None. Order nodes with `dell.relationships.depends_on` |
| Plugin workflows | None. Extra node operations run with the built-in `execute_operation` workflow |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Infoblox DDI plugin when a deployment needs **network identity from Infoblox** before, or alongside, the compute it builds:

- Reserve an IPv4 address for a new VM, bare-metal server or service: the next free address in a network, or a specific address.
- Register forward and reverse DNS for that address (A, AAAA, PTR), plus CNAME aliases and TXT records.
- Enforce a hostname naming standard, and stop a deployment before it creates a duplicate A record.
- Onboard a new IPv4 network, set its DHCP gateway, lease time and options, and tag it with extensible attributes.
- Look up the CIDR and gateway of a network from its CIDR, or from a vSphere network name stored as an extensible attribute.
- Release everything again when the deployment is uninstalled, in reverse dependency order.

Typical pairings: the [vSphere plugin](../vsphere-plugin/content.md) builds the VM on the address Infoblox allocated, and the [Entrust Certificate plugin](../entrust-certificate-plugin/content.md) issues the TLS certificate for the new DNS name.

---

## How it works

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Operator or catalog order]
    end
    subgraph DAP[Dell Automation Platform]
        S[(Secrets)] -.->|WAPI credentials| O
        O[Orchestrator] -->|runs node operations| P[Infoblox DDI plugin<br/>central deployment agent]
    end
    subgraph IB[Infoblox Grid]
        W[WAPI REST API]
        W --> IPAM[IPAM<br/>networks · fixed addresses]
        W --> DNS[DNS<br/>A · AAAA · PTR · CNAME · TXT]
        W --> DHCP[DHCP options<br/>per network]
        W --> EA[Extensible attributes]
    end
    U -->|deploy blueprint| O
    P -->|HTTPS WAPI calls| W
    P -.->|allocated_ip, fqdn,<br/>object refs| O
```

Every node type carries its own connection properties (`infoblox_server`, credentials, `wapi_version`, TLS settings). Each operation opens a new WAPI session and checks it with a request to the `grid` object before doing any work. The `Connection` node only validates the credentials early in the deployment. Other nodes do not read a session from it, so define the connection once with a YAML anchor and merge it into every Infoblox node.

### Lifecycle per node type

| Node type | Install | Uninstall | Other operations |
|---|---|---|---|
| `dell.nodes.infoblox.Connection` | Validates the server URL, credentials and WAPI version | Clears its runtime properties | |
| `dell.nodes.infoblox.IPAllocation` | Creates a `fixedaddress`: next available IP (`dynamic`) or a given IP (`static`). `skip` does nothing, for DHCP-addressed hosts | Deletes the fixed address it created | `audit_query`, `cleanup` |
| `dell.nodes.infoblox.DNSRecord` | Creates one A, AAAA, PTR, CNAME or TXT record | Deletes the record whose reference it stored | `audit_query` |
| `dell.nodes.infoblox.NamingPolicy` | Checks the hostname against `naming_pattern` and `max_length`. Optionally fails if an A record already exists for the FQDN. After a failed conflict check, reinstall the node, because a re-run skips the check (see [Limitations](#limitations-and-what-the-plugin-does-not-do)) | No-op. Nothing is written to Infoblox | |
| `dell.nodes.infoblox.DHCPOption` | Writes the gateway (option 3), lease time (option 51) and `option_sets` to an existing network | Clears **all** DHCP options on that network. The network stays | `update` re-applies the options, `audit_query` |
| `dell.nodes.infoblox.Network` | Creates an IPv4 network in a network view. Adopts the network if that CIDR already exists | **Deletes the network with that CIDR**, however it was created | |
| `dell.nodes.infoblox.NetworkDiscovery` | Lists the networks in `network_view` | No-op | `lookup_by_cidr`, `lookup_by_vsphere_name` |
| `dell.nodes.infoblox.ExtensibleAttribute` | Creates an extensible attribute definition | Deletes the definition with that name | |
| `dell.nodes.infoblox.NetworkExtensibleAttribute` | Merges `extattrs` into the attributes of an existing network | Removes the listed attribute names from the network | |

Run the operations in the last column on a deployment with the built-in `execute_operation` workflow, for example `dell.interfaces.infoblox.lookup.lookup_by_cidr`. You can also make one the `create` implementation of a node, so it runs during install. The [Use cases](use-cases.md) page shows this pattern for the lookups. Full operation names are on the [Operations](operations.md) page.

### Idempotency and ownership

- **IPAllocation, dynamic:** on a re-run, the node looks up the address in its own `allocated_ip`. If that address is still allocated, nothing new is created.
- **IPAllocation, static:** if the requested address already has a fixed address that this node instance did not create (its `_ref` differs from `allocated_ref`), the node fails instead of adopting it. This stops two deployments from sharing one address.
- **DNSRecord:** if a record of the same type and name already exists, the node **adopts** it and stores its reference. On uninstall the node deletes the adopted record. See [Limitations](#limitations-and-what-the-plugin-does-not-do).
- **Network:** an existing network with the same CIDR in the same view is adopted, and deleted on uninstall.

### Retries and errors

Connection failures and timeouts are retried. The node stores an attempt counter, asks the orchestrator to retry the operation, and fails with a non-recoverable error once `max_retries` (default `3`) is reached. The `NetworkDiscovery` lookups (`lookup_by_cidr`, `lookup_by_vsphere_name`) are an exception: they ask for a retry directly, so `max_retries` does not cap them and the platform's own retry limit applies. WAPI error responses, an exhausted address pool, and a static IP conflict fail at once without retry. `ExtensibleAttribute` and `NamingPolicy` do not use this retry logic.

### Audit events

`Connection`, `IPAllocation`, `DNSRecord`, `DHCPOption`, `Network`, `NetworkDiscovery` and `NetworkExtensibleAttribute` write a structured event for each operation. Each event has `event_id`, `timestamp`, `operation`, `resource_type`, `resource_id`, `resource_ref`, `status` (`success`, `failed` or `skipped`), `actor` (deployment, execution, node, blueprint and user) and `details`. Each event appears twice:

- in the execution log, as one JSON line prefixed with `[AUDIT]`
- in the node's `infoblox_audit_log` runtime property, which keeps the last 100 events

Passwords, tokens, API keys and secret paths are redacted from events. The `audit_query` operation copies the log into `audit_query_result`.

---

## Capabilities

### IP address management

| Setting | Values | Notes |
|---|---|---|
| `allocation_type` | `dynamic` (default), `static`, `skip` | Can also be set at run time with the `allocation_type` input of the `create` operation, which overrides the property |
| `ipam_network` | IPv4 CIDR | Must already exist as an Infoblox network. Dynamic allocation uses Infoblox next-available-IP on this network |
| `ip_address` | IPv4 address | Required for `static` |
| `gateway` | IPv4 address | Dynamic allocation excludes this address from the candidates |
| `name`, `comment`, `mac_address` | Strings | Stored on the fixed address. With `mac_address` (format `xx:xx:xx:xx:xx:xx`) the record matches on MAC. Without it the address is created as `RESERVED` |

### DNS

| `record_type` | `record_value` | Created as |
|---|---|---|
| `A` | IPv4 address | `hostname.domain` → address |
| `AAAA` | IPv6 address | `hostname.domain` → address |
| `PTR` | IPv4 address | address → `hostname.domain` |
| `CNAME` | Canonical (target) name | `hostname.domain` → target |
| `TXT` | Text | `hostname.domain` with the text value |

The FQDN is `hostname` + `.` + `domain`, unless `hostname` already ends in the domain. Records go into the DNS `view` (default `default`). When the value comes from another node, such as `allocated_ip`, pass it as the `record_value` input of the `create` operation. The operation input is evaluated when `create` runs, and it takes precedence over the `record_value` property.

### Networks, DHCP and extensible attributes

- `Network` creates an IPv4 network (`network`, `network_view`, `comment`).
- `DHCPOption` writes to the network given in `dhcp_network`: `gateway` as option 3 (`routers`), `lease_time` as option 51 (`dhcp-lease-time`, default 86400 s, `0` to omit), and any `option_sets` entries (`name`, `num`, `value`, `use_option`).
- `ExtensibleAttribute` defines an attribute (`attribute_name`, `attribute_type` `STRING`, `INTEGER`, `EMAIL`, `URL` or `DATE`).
- `NetworkExtensibleAttribute` sets attribute values on a network. Each value is checked against the attribute's type in Infoblox first. `LIST` attributes are not supported.

### Network lookups

| Operation on `NetworkDiscovery` | Input property | Writes |
|---|---|---|
| `create` (discover) | `network_view`. Empty means all views | `discovered_networks` (CIDR, `_ref`, view), `network_count` |
| `lookup_by_cidr` | `network_cidr`, `network_view` | `network_cidr`, `network_ref`, `extattrs`, `options`, `gateway`, `discovered_networks` |
| `lookup_by_vsphere_name` | `vsphere_network_name` | `discovered_cidrs`, `cidr_count`, `discovered_networks` with `gateway` per network |

The gateway is read from the network's `gateway_address` extensible attribute first, then from the DHCP `routers` option. `lookup_by_vsphere_name` finds networks whose `vsphere_network_name` extensible attribute equals the given name. That attribute definition must exist in Infoblox.

---

## Inputs at a glance

Every node type that talks to Infoblox takes the same connection properties. The full tables are on the [Inputs](inputs.md) page.

| Property | Default | Notes |
|---|---|---|
| `infoblox_server` | (required) | Base URL with scheme, for example `https://infoblox.example.com` |
| `infoblox_credentials` | (required) | `{username, password}` for basic authentication, resolved with `get_secret` |
| `infoblox_certificate_credentials` | `{}` | `{cert, private_key}` PEM for client-certificate authentication |
| `use_certificate` | `false` | `true` selects certificate authentication with `infoblox_certificate_credentials`. Takes precedence over `authentication_method` |
| `authentication_method` | `basic` | `basic` or `certificate` |
| `wapi_version` | `2.12` | WAPI version in the URL path |
| `connection_timeout` | `30` | Seconds per request. Not applied by every node type, see [Limitations](#limitations-and-what-the-plugin-does-not-do) |
| `verify_ssl` | `false` | See the TLS note below |
| `certificate_data` | `""` | PEM CA bundle that signed the Grid's HTTPS certificate. When set, the plugin verifies the server against it. When empty, verification is off and `verify_ssl` is ignored |
| `max_retries` | `3` | Retry limit for connection failures and timeouts |
| `sensitive_keys` | credentials and `certificate_data` | Masked in logs and stored deployment state |

> **TLS verification:** in the current release (1.0.0.2) the server certificate is verified only when `certificate_data` is set. If `certificate_data` is empty, verification is turned off even when `verify_ssl` is `true`. For a verified connection, supply the Grid CA bundle in `certificate_data`.

Read credentials and the CA bundle from platform secrets:

```yaml
dsl_definitions:
  infoblox: &infoblox
    infoblox_server: https://infoblox.example.com
    infoblox_credentials:
      username: { get_secret: [infoblox_wapi, username] }
      password: { get_secret: [infoblox_wapi, password] }
    certificate_data: { get_secret: [infoblox_wapi, ca_bundle] }
    wapi_version: '2.12'
```

For certificate authentication, add `use_certificate: true` and set `infoblox_certificate_credentials` to `cert` and `private_key` values from a secret. `infoblox_credentials` is still a required property, so keep it set (it may point to the same secret).

## Outputs at a glance

The full list is on the [Outputs](outputs.md) page.

| Runtime property | Node type | Meaning |
|---|---|---|
| `allocated_ip`, `allocated_ref`, `ipam_network` | IPAllocation | Allocated address, its fixed-address reference, and the network. `allocated_ip` is empty for `skip` |
| `dns_ref`, `fqdn`, `record_type` | DNSRecord | Record reference, full name, and type |
| `validated_hostname`, `validation_status` | NamingPolicy | Hostname that passed, and `passed` |
| `dhcp_ref`, `dhcp_network` | DHCPOption | Network reference and CIDR the options were written to |
| `network_ref`, `network`, `network_view` | Network | Created or adopted network |
| `gateway`, `network_cidr`, `extattrs`, `options`, `discovered_networks`, `discovered_cidrs` | NetworkDiscovery | Lookup results |
| `attribute_name`, `attribute_type`, `attribute_ref` | ExtensibleAttribute | Created definition |
| `extattrs` | NetworkExtensibleAttribute | Merged attributes after the change |
| `infoblox_audit_log`, `audit_query_result` | Most node types | Audit events, and the copy written by `audit_query` |
| `last_cleanup_report` | IPAllocation | `released`, `not_found` and `failed` lists from the last `cleanup` |

---

## Limitations and what the plugin does not do

**Scope**
- IP allocation, the `Network` node and the lookups are **IPv4 only**. IPv6 is supported only as an `AAAA` DNS record.
- The plugin manages networks, fixed addresses, DNS records, DHCP options on a network, and extensible attributes. It does not create network views, DNS views, DNS zones, DHCP ranges or Grid members. Create those in Infoblox first.
- There is no DNS host record (`record:host`) node, and no TTL or MX, SRV or NS records.
- `user_context` on `NetworkDiscovery` is accepted but not used. Lookups are not filtered by user or tenant.
- `lookup_by_vsphere_name` searches every network view, and it always uses the attribute name `vsphere_network_name`.

**Changes to existing objects**
- **DNSRecord adopts and then deletes existing records.** If a record of the same type and name already exists in Infoblox, for example created by hand or by another deployment, the node records it as its own and **deletes it on uninstall**. The lookup matches on name only. It does not compare the value or the DNS view. Use `NamingPolicy` with `check_conflict: true` to stop on an existing A record before DNS nodes run.
- **Network deletes by CIDR.** Uninstall deletes the network with that CIDR in that view, even if the node adopted a network that already existed. Infoblox also deletes the network's child objects, such as fixed addresses. Use `Network` only for networks owned by the deployment.
- **DHCPOption replaces and then clears options.** Install writes the network's DHCP option list from the node's properties. Uninstall writes an empty list. Options that were on the network before install are not restored.
- **NetworkExtensibleAttribute** overwrites existing values of the attributes it sets. Uninstall removes those attributes from the network, whatever their value was before. Uninstall also checks each attribute against its definition, so it fails if a definition was deleted first. Give the node a `depends_on` relationship to any `ExtensibleAttribute` node that defines its attributes, so uninstall removes the values before the definitions.
- **ExtensibleAttribute** does not check for an existing definition on install. Uninstall deletes the definition with that name, even one created outside the deployment.

**Behavioural details**
- Changing node properties does not edit the Infoblox object in place, except through the `DHCPOption` `update` operation. To change an address or a record, reinstall the node.
- Static allocation does not check that `ip_address` lies inside `ipam_network`.
- `NamingPolicy` checks `max_length` against the short hostname, not the FQDN. `check_conflict` looks only for an A record, and only when `domain` is set.
- `NamingPolicy` records the hostname as validated before it runs the conflict check. If the check fails and the operation runs again on the same node instance, the node sees the hostname as already validated and skips the check. After a failed conflict check, fix the cause and reinstall the node rather than resuming or retrying.
- `NetworkDiscovery` discover sends a single query with no paging. It does not page through large network lists, so very large results may be incomplete.
- Lookup operations use a fixed 30-second request timeout, not `connection_timeout`. The `ExtensibleAttribute` requests, and the attribute-definition and network reads of `NetworkExtensibleAttribute`, are sent with no request timeout at all.

---

## Prerequisites

- An Infoblox Grid reachable from the orchestrator on HTTPS, with WAPI enabled.
- A WAPI user (or client certificate) with permission for the objects the blueprint manages, stored as a platform secret.
- In Infoblox: the networks used for allocation and DHCP, the network and DNS views, and the forward and reverse DNS zones for the records you create.
- For `lookup_by_vsphere_name`: the `vsphere_network_name` extensible attribute definition, set on each network. `ExtensibleAttribute` and `NetworkExtensibleAttribute` can create and set it.
- Optionally, the Grid CA certificate, for `certificate_data`.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:infoblox-ddi-plugin?version=>=1.0.0.2,<2.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
