---
title: "Infoblox DDI Plugin: Use Cases"
---

# Infoblox DDI Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share one Infoblox connection, defined once with a YAML anchor. The secret `infoblox_wapi` holds the WAPI username, password and the Grid CA bundle:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:infoblox-ddi-plugin?version=>=1.0.0.2,<2.0.0.0

dsl_definitions:
  infoblox: &infoblox
    infoblox_server: https://infoblox.example.com
    infoblox_credentials:
      username: { get_secret: [infoblox_wapi, username] }
      password: { get_secret: [infoblox_wapi, password] }
    certificate_data: { get_secret: [infoblox_wapi, ca_bundle] }
    wapi_version: '2.12'
    max_retries: 3

node_templates:
  infoblox_connection:
    type: dell.nodes.infoblox.Connection
    properties: *infoblox
```

| # | Use case | Main node types |
|---|---|---|
| 1 | [VM build with IP, DNS and a TLS certificate](#1-vm-build-with-ip-dns-and-a-tls-certificate) | `NamingPolicy`, `IPAllocation`, `DNSRecord`, with vSphere `Server` and Entrust `Certificate` |
| 2 | [Onboard a network with DHCP options and attributes](#2-onboard-a-network-with-dhcp-options-and-attributes) | `Network`, `DHCPOption`, `ExtensibleAttribute`, `NetworkExtensibleAttribute` |
| 3 | [Find the CIDR and gateway before allocating](#3-find-the-cidr-and-gateway-before-allocating) | `NetworkDiscovery`, `IPAllocation` |
| 4 | [Service endpoint with a fixed address and aliases](#4-service-endpoint-with-a-fixed-address-and-aliases) | `IPAllocation` static, `DNSRecord` A, CNAME, TXT |
| 5 | [Audit review and orphaned address cleanup](#5-audit-review-and-orphaned-address-cleanup) | `IPAllocation`, `DNSRecord`, `DHCPOption` |

---

## 1. VM build with IP, DNS and a TLS certificate

**Goal:** Give a new VM its network identity from Infoblox, build it on vSphere with that address, and issue a TLS certificate for its DNS name. Uninstall reverses the chain: the certificate is revoked, the VM is deleted, and the DNS records and address are released.

**Flow:**
1. `NamingPolicy` checks the hostname against the naming standard and fails if an A record already exists for the FQDN.
2. `IPAllocation` reserves the next free address in the network, excluding the gateway.
3. `DNSRecord` creates the A and PTR records for that address.
4. The [vSphere plugin](../vsphere-plugin/content.md) clones the VM with the allocated address as its static IP.
5. The [Entrust Certificate plugin](../entrust-certificate-plugin/content.md) enrolls a CSR for the FQDN and stores the issued certificate in a platform secret.

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Order VM:<br/>hostname, network, CSR]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator]
        O --> P1[Infoblox DDI plugin]
        O --> P2[vSphere plugin]
        O --> P3[Entrust Certificate plugin]
    end
    U --> O
    P1 -->|1 name check<br/>2 next free IP<br/>3 A and PTR| IB[Infoblox WAPI]
    P2 -->|4 clone with static IP| VC[vCenter]
    P3 -->|5 enroll CSR over mTLS| CA[Entrust CA Gateway]
    VC --> VM[New VM]
    CA -.->|certificate stored<br/>in platform secret| O
```

```yaml
imports:
  - dell/types/types.yaml
  - plugin:infoblox-ddi-plugin?version=>=1.0.0.2,<2.0.0.0
  - plugin:vsphere-plugin
  - plugin:entrust-certificate-plugin

node_templates:
  naming_policy:
    type: dell.nodes.infoblox.NamingPolicy
    properties:
      <<: *infoblox
      hostname: app-web-01
      domain: example.com
      naming_pattern: '^[a-z]{2,4}-[a-z0-9]{3,10}-[0-9]{2}$'
      check_conflict: true

  ip_allocation:
    type: dell.nodes.infoblox.IPAllocation
    properties:
      <<: *infoblox
      ipam_network: 192.0.2.0/24
      gateway: 192.0.2.1
      allocation_type: dynamic
      name: app-web-01.example.com
      comment: Allocated by Dell Automation Platform
    relationships:
      - type: dell.relationships.depends_on
        target: naming_policy

  dns_a:
    type: dell.nodes.infoblox.DNSRecord
    properties:
      <<: *infoblox
      hostname: app-web-01
      domain: example.com
      record_type: A
      record_value: ''               # supplied at run time below
    interfaces:
      dell.interfaces.lifecycle:
        create:
          inputs:
            record_value: { get_attribute: [ip_allocation, allocated_ip] }
    relationships:
      - type: dell.relationships.depends_on
        target: ip_allocation

  dns_ptr:
    type: dell.nodes.infoblox.DNSRecord
    properties:
      <<: *infoblox
      hostname: app-web-01
      domain: example.com
      record_type: PTR
      record_value: ''
    interfaces:
      dell.interfaces.lifecycle:
        create:
          inputs:
            record_value: { get_attribute: [ip_allocation, allocated_ip] }
    relationships:
      - type: dell.relationships.depends_on
        target: ip_allocation

  app_vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config: *vcenter    # see the vSphere use cases
      server: { name: app-web-01, template: rhel9-template, cpus: 2, memory: 4096 }
      networking:
        domain: example.com
        dns_servers: [192.0.2.53]
        connect_networks:
          - name: VM-Network-Prod
            management: true
            use_dhcp: false
            network: 192.0.2.0/24
            gateway: 192.0.2.1
            ip: { get_attribute: [ip_allocation, allocated_ip] }
    relationships:
      - type: dell.relationships.depends_on
        target: dns_a
      - type: dell.relationships.depends_on
        target: dns_ptr

  web_certificate:
    type: dell.nodes.entrust.Certificate
    properties:
      resource_config: *entrust_request   # see the Entrust use cases
    relationships:
      - type: dell.relationships.depends_on
        target: app_vm

capabilities:
  vm_ip:
    value: { get_attribute: [ip_allocation, allocated_ip] }
  vm_fqdn:
    value: { get_attribute: [dns_a, fqdn] }
  certificate_secret:
    value: { get_attribute: [web_certificate, vault_secret_path] }
```

The `vcenter` and `entrust_request` anchors are defined as in the [vSphere](../vsphere-plugin/use-cases.md) and [Entrust Certificate](../entrust-certificate-plugin/use-cases.md#1-tls-certificate-for-a-new-vm) use cases. The CSR in `entrust_request` must name `app-web-01.example.com` as a subject alternative name.

**Outputs:** `validated_hostname`, `allocated_ip`, `allocated_ref`, `dns_ref` and `fqdn` from Infoblox. `ip` and `vsphere_server_id` from vSphere. `serial_number`, `expires_at` and `vault_secret_path` from Entrust.

**Watch for:**
- Pass `record_value` as an input of the `create` operation, as shown. The address only exists after `ip_allocation` has run.
- The forward zone `example.com` and the reverse zone for `192.0.2.0/24` must exist in the DNS view, or record creation fails.
- `check_conflict` only looks for an A record. Without it, a `DNSRecord` that finds an existing record of the same name adopts it and deletes it on uninstall.
- If the conflict check fails, fix the cause and reinstall `naming_policy` rather than resuming. The hostname is marked as validated before the check runs, so a re-run on the same instance skips it.
- To give the VM a DHCP address instead, set `allocation_type: skip` and create the DNS records from the address the VM reports.

---

## 2. Onboard a network with DHCP options and attributes

**Goal:** Add a new IPv4 network to Infoblox, set its DHCP gateway, lease time and DNS servers, and tag it so that later blueprints can find it by vSphere network name.

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Network admin]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Infoblox DDI plugin]
    end
    U -->|deploy blueprint| O
    P -->|1 define attribute| EA[Attribute definition<br/>vsphere_network_name]
    P -->|2 create network| N[IPv4 network<br/>198.51.100.0/24]
    P -->|3 options 3, 6, 51| D[DHCP options<br/>on the network]
    P -->|4 tag network| T[Network attributes]
    EA & N & D & T --> IB[Infoblox Grid]
```

```yaml
node_templates:
  ea_vsphere_name:
    type: dell.nodes.infoblox.ExtensibleAttribute
    properties:
      <<: *infoblox
      attribute_name: vsphere_network_name
      attribute_type: STRING
      attribute_comment: vSphere port group mapped to this network

  prod_network:
    type: dell.nodes.infoblox.Network
    properties:
      <<: *infoblox
      network: 198.51.100.0/24
      network_view: default
      comment: Production VM network

  prod_dhcp:
    type: dell.nodes.infoblox.DHCPOption
    properties:
      <<: *infoblox
      dhcp_network: 198.51.100.0/24
      gateway: 198.51.100.1
      lease_time: 43200
      option_sets:
        - { name: domain-name-servers, num: 6, value: '198.51.100.53', use_option: true }
    relationships:
      - type: dell.relationships.depends_on
        target: prod_network

  prod_tags:
    type: dell.nodes.infoblox.NetworkExtensibleAttribute
    properties:
      <<: *infoblox
      network_cidr: 198.51.100.0/24
      network_view: default
      extattrs:
        vsphere_network_name: { value: VM-Network-Prod }
    relationships:
      - type: dell.relationships.depends_on
        target: prod_network
      - type: dell.relationships.depends_on
        target: ea_vsphere_name
```

**Outputs:** `network_ref`, `network` and `network_view` on the network. `dhcp_ref` and `dhcp_network` on the DHCP node. `extattrs` (merged result) on the tag node. `attribute_ref` on the definition.

**Watch for:**
- Uninstalling `prod_network` **deletes the network and its fixed addresses**, even if it already existed when the blueprint was installed. Keep this blueprint for networks the deployment owns.
- `DHCPOption` writes the whole option list from its properties, and uninstall clears all options on the network.
- If the `vsphere_network_name` definition already exists in Infoblox, leave out `ea_vsphere_name`. The node does not adopt an existing definition, and its uninstall deletes the definition by name.
- Attribute values are checked against the attribute's type in Infoblox. `LIST` attributes are not supported.
- To change the gateway, lease time or options later, change the properties and run a deployment update. `DHCPOption` has an `update` operation that writes the new values to the same network.

---

## 3. Find the CIDR and gateway before allocating

**Goal:** Let a catalog user choose a network by name or CIDR, and read the CIDR and gateway from Infoblox instead of typing them. This is the pattern behind VM-as-a-Service and bare-metal offers.

| Mode | Operation | Input | Typical use |
|---|---|---|---|
| By CIDR | `lookup_by_cidr` | `network_cidr`, `network_view` | Bare-metal servers, where the CIDR is known |
| By vSphere name | `lookup_by_vsphere_name` | `vsphere_network_name` | VMs, where the user picks a port group |

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Pick network<br/>name or CIDR]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Infoblox DDI plugin]
        P -.->|gateway, CIDR| A[IPAllocation node]
    end
    U --> O
    P -->|query network<br/>with extattrs and options| IB[Infoblox WAPI]
    IB -->|gateway_address attribute<br/>or routers option| P
    A -->|next free IP,<br/>gateway excluded| IB
```

```yaml
node_templates:
  net_lookup:
    type: dell.nodes.infoblox.NetworkDiscovery
    properties:
      <<: *infoblox
      network_cidr: 192.0.2.0/24
      network_view: default
    interfaces:
      dell.interfaces.lifecycle:
        create:
          implementation: ib.infoblox_ddi_plugin.network_discovery.lookup_by_cidr
          inputs: {}

  ip_allocation:
    type: dell.nodes.infoblox.IPAllocation
    properties:
      <<: *infoblox
      ipam_network: { get_attribute: [net_lookup, network_cidr] }
      gateway: { get_attribute: [net_lookup, gateway] }
      allocation_type: dynamic
      name: bm-node-07.example.com
    relationships:
      - type: dell.relationships.depends_on
        target: net_lookup
```

For the vSphere mode, set `vsphere_network_name: VM-Network-Prod` instead of `network_cidr`, use `ib.infoblox_ddi_plugin.network_discovery.lookup_by_vsphere_name` as the `create` implementation, and read the first network from `discovered_networks` or `discovered_cidrs`.

**Outputs:** `gateway`, `network_cidr`, `network_ref`, `extattrs`, `options` and `discovered_networks` for a CIDR lookup. `discovered_cidrs`, `cidr_count` and `discovered_networks` (each with `gateway`) for a vSphere name lookup.

**Watch for:**
- The gateway comes from the network's `gateway_address` extensible attribute, or else from DHCP option 3 (`routers`). If neither is set, `gateway` is empty.
- `lookup_by_vsphere_name` fails if the `vsphere_network_name` attribute definition does not exist, or if no network carries the name. It searches all network views. Use case 2 shows how to tag a network.
- A vSphere name can map to more than one CIDR. Decide in the blueprint which entry to use.
- Overriding `create` this way leaves the standard discover-all step out. `delete` is a no-op for both modes.

---

## 4. Service endpoint with a fixed address and aliases

**Goal:** Publish a service, such as a load-balancer or Kubernetes service address, at a known IP with a primary name, a friendly alias and an ownership TXT record.

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Service owner]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Infoblox DDI plugin]
    end
    U -->|deploy| O
    P -->|static fixed address| IP[192.0.2.80]
    P -->|A record| A[svc-shop-01.example.com]
    P -->|CNAME| C[shop.example.com]
    P -->|TXT| T[owner text]
    IP & A & C & T --> IB[Infoblox Grid]
```

```yaml
node_templates:
  vip:
    type: dell.nodes.infoblox.IPAllocation
    properties:
      <<: *infoblox
      ipam_network: 192.0.2.0/24
      allocation_type: static
      ip_address: 192.0.2.80
      name: svc-shop-01.example.com
      comment: Shop frontend service address

  vip_a:
    type: dell.nodes.infoblox.DNSRecord
    properties:
      <<: *infoblox
      hostname: svc-shop-01
      domain: example.com
      record_type: A
      record_value: ''
    interfaces:
      dell.interfaces.lifecycle:
        create:
          inputs:
            record_value: { get_attribute: [vip, allocated_ip] }
    relationships:
      - type: dell.relationships.depends_on
        target: vip

  vip_alias:
    type: dell.nodes.infoblox.DNSRecord
    properties:
      <<: *infoblox
      hostname: shop
      domain: example.com
      record_type: CNAME
      record_value: svc-shop-01.example.com
    relationships:
      - type: dell.relationships.depends_on
        target: vip_a

  vip_owner:
    type: dell.nodes.infoblox.DNSRecord
    properties:
      <<: *infoblox
      hostname: svc-shop-01
      domain: example.com
      record_type: TXT
      record_value: owner=shop-team
    relationships:
      - type: dell.relationships.depends_on
        target: vip_a
```

**Outputs:** `allocated_ip` and `allocated_ref` on the address. `dns_ref`, `fqdn` and `record_type` on each record.

**Watch for:**
- A static address that already has a fixed address in Infoblox, not created by this node instance, fails the install with an IP conflict. Choose a free address or use dynamic allocation.
- The plugin does not check that `ip_address` is inside `ipam_network`.
- Records are found by type and name. An existing CNAME `shop.example.com` would be adopted, and deleted on uninstall.
- To change the address or a record value, reinstall the node. Records are not edited in place.

---

## 5. Audit review and orphaned address cleanup

**Goal:** On a running deployment, review what the plugin did in Infoblox, and release addresses left behind by failed or abandoned runs.

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Infoblox DDI plugin]
        L[(Execution log<br/>AUDIT lines)]
        R[audit_query_result<br/>last_cleanup_report]
    end
    U -->|execute_operation| O
    P -->|query fixed address<br/>delete if found| IB[Infoblox WAPI]
    P -.-> L
    P -.-> R
```

Run these with `execute_operation`:

| Operation | Node | Example parameters |
|---|---|---|
| `dell.interfaces.infoblox.audit.audit_query` | `IPAllocation`, `DNSRecord`, `DHCPOption` | None |
| `dell.interfaces.infoblox.maintenance.cleanup` | `IPAllocation` | `orphaned_ips: [192.0.2.41, 192.0.2.42]` |

```yaml
operation: dell.interfaces.infoblox.maintenance.cleanup
node_ids: [ip_allocation]
operation_kwargs:
  orphaned_ips:
    - 192.0.2.41
    - 192.0.2.42
```

**Outputs:** `audit_query_result` (copy of the node's audit events), `infoblox_audit_log` (last 100 events), and `last_cleanup_report` with `released`, `not_found` and `failed` lists.

**Watch for:**
- `cleanup` releases **any** fixed address at the listed IPs, using this node's connection. It does not check who created it. Check the list before running it.
- Each address is handled on its own. One failure does not stop the rest, and the failed addresses are logged for manual action.
- Audit events stay on the node instance and in the execution log. The runtime property keeps only the most recent 100 events.
