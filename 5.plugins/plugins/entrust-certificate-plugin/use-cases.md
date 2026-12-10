---
title: "Entrust Certificate Plugin: Use Cases"
---

# Entrust Certificate Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share one CA Gateway connection, defined once with a YAML anchor. The secrets `entrust-cagw-pkcs12` (base64-encoded PKCS#12 client credential), `entrust-cagw-pkcs12-password` and `entrust-cagw-ca-bundle` (PEM CA bundle for the gateway's server certificate) are created in the platform beforehand:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:entrust-certificate-plugin?version=>=1.0.0.1,<2.0.0.0

dsl_definitions:
  cagw: &cagw
    cagw_endpoint: https://cagw.example.com
    cagw_credential_secret: entrust-cagw-pkcs12
    cagw_credential_password_secret: entrust-cagw-pkcs12-password
    ca_trust_bundle: { get_secret: entrust-cagw-ca-bundle }
    log_level: INFO
```

| # | Use case | Main node types and workflows |
|---|---|---|
| 1 | [TLS certificate for a new VM](#1-tls-certificate-for-a-new-vm) | `Certificate`, with <!-- exclude-if:infoblox-ddi-plugin -->Infoblox `IPAllocation`, `DNSRecord` and <!-- /exclude-if -->vSphere `Server` |
| 2 | [Certificate delivered to a known secret](#2-certificate-delivered-to-a-known-secret) | `Certificate` with `vault.secret_name` |
| 3 | [Expiry and revocation monitoring](#3-expiry-and-revocation-monitoring) | `check_status`, `check_drift` |
| 4 | [Gateway health check before enrolling](#4-gateway-health-check-before-enrolling) | `check_cagw_health` workflow |

---

## 1. TLS certificate for a new VM

**Goal:** In one deployment, <!-- exclude-if:infoblox-ddi-plugin -->give a new VM an address and DNS name from Infoblox, build it on vSphere, and issue<!-- /exclude-if --><!-- public-only:infoblox-ddi-plugin build a new VM on vSphere, and issue --> its TLS server certificate from Entrust for that DNS name. On uninstall the certificate is revoked <!-- exclude-if:infoblox-ddi-plugin -->before the VM and its DNS records are removed.<!-- /exclude-if --><!-- public-only:infoblox-ddi-plugin before the VM is removed. -->

**Flow:**
<!-- exclude-if:infoblox-ddi-plugin -->1. The [Infoblox DDI plugin](../infoblox-ddi-plugin/content.md) allocates the IP and creates the A and PTR records for `app-web-01.example.com`.
2. The [vSphere plugin](../vsphere-plugin/content.md) clones the VM with that IP.
3. The Entrust Certificate plugin enrolls the CSR for `app-web-01.example.com`, verifies the certificate, and stores it in the secret `app-web-01-tls`.
4. A configuration step, for example with the [Ansible](../ansible-plugin/content.md) plugin, reads the certificate from the secret and installs it with the private key on the VM.<!-- /exclude-if -->
<!-- public-only:infoblox-ddi-plugin 1. The [vSphere plugin](../vsphere-plugin/content.md) clones the VM.
2. The Entrust Certificate plugin enrolls the CSR for `app-web-01.example.com`, verifies the certificate, and stores it in the secret `app-web-01-tls`.
3. A configuration step, for example with the [Ansible](../ansible-plugin/content.md) plugin, reads the certificate from the secret and installs it with the private key on the VM. -->

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Order VM<br/>with CSR]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator]
        %% exclude-next:infoblox-ddi-plugin
        O --> P1[Infoblox DDI plugin]
        O --> P2[vSphere plugin]
        O --> P3[Entrust Certificate plugin]
        S[(Secret<br/>app-web-01-tls)]
        P3 -->|certificate and chain| S
    end
    U --> O
    %% exclude-next:infoblox-ddi-plugin
    P1 -->|IP, A and PTR| IB[Infoblox WAPI]
    P2 -->|clone VM| VC[vCenter]
    P3 -->|enroll CSR over mTLS| G[Entrust CA Gateway]
    S -.->|install on VM| VM[New VM]
    VC --> VM
```

```yaml
imports:
  - dell/types/types.yaml
  - plugin:infoblox-ddi-plugin
  - plugin:vsphere-plugin
  - plugin:entrust-certificate-plugin?version=>=1.0.0.1,<2.0.0.0

dsl_definitions:
  entrust_request: &entrust_request
    connection: *cagw
    certificate_request:
      csr: { get_input: csr_pem }      # SAN: DNS app-web-01.example.com
      asset_type: server
      ca_instance: in_band
      profile_id: tls-server-profile
      partition: examplepartition
      ca_name: issuing-ca
    vault:
      secret_name: app-web-01-tls      # created beforehand
    validation:
      minimum_validity_days: 30

node_templates:
  # exclude-next:infoblox-ddi-plugin
  # ip_allocation, dns_a, dns_ptr: Infoblox DDI use case 1
  # app_vm: dell.nodes.vsphere.Server (see the vSphere plugin use cases)

  web_certificate:
    type: dell.nodes.entrust.Certificate
    properties:
      resource_config: *entrust_request
    relationships:
      - type: dell.relationships.depends_on
        target: app_vm

capabilities:
  certificate_secret:
    value: { get_attribute: [web_certificate, vault_secret_path] }
  certificate_serial:
    value: { get_attribute: [web_certificate, serial_number] }
  certificate_expires:
    value: { get_attribute: [web_certificate, expires_at] }
```

<!-- exclude-if:infoblox-ddi-plugin -->The full Infoblox and vSphere nodes are in [Infoblox DDI use case 1](../infoblox-ddi-plugin/use-cases.md#1-vm-build-with-ip-dns-and-a-tls-certificate). <!-- /exclude-if -->The next step reads the certificate with `{ get_secret: [app-web-01-tls, certificate_pem] }` and the chain with `{ get_secret: [app-web-01-tls, ca_chain_pem] }`.

**Outputs:** `serial_number`, `issued_at`, `expires_at`, `vault_secret_path` (`app-web-01-tls`) and `vault_type` (`update`).

**Watch for:**
- The CSR must list `app-web-01.example.com` as a subject alternative name. The issued certificate's SANs must equal the CSR's, or the plugin revokes it and fails.
- Generate the private key and CSR where the key is meant to live. The plugin never receives the key, so the configuration step must bring the key to the VM separately.
- The certificate node depends on `app_vm`, so on uninstall it is revoked first, then the VM, DNS records and address are removed.
- `profile_id`, `partition` and `ca_name` above are examples. Use the values from your PKI Hub.

---

## 2. Certificate delivered to a known secret

**Goal:** Issue a certificate for an infrastructure asset, such as a switch, into a secret whose name is fixed, so that other blueprints and tools can read it without knowing the serial number.

| `vault` setting | Secret | Use when |
|---|---|---|
| `secret_name: <name>` | Existing secret is updated. Name never changes | Other steps read the certificate by name, or you renew by reinstalling |
| Not set | New secret `entrust-<profile_id>-<serial_number>` | Each certificate stands alone. Read the name from `vault_secret_path` |

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Network admin<br/>CSR from switch]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Entrust Certificate plugin]
        S[(Secret<br/>leaf-sw-01-tls)]
        P -->|update value| S
        C[Consumer blueprint<br/>or tool] -->|get_secret| S
    end
    U -->|deploy| O
    P -->|check CA and profile<br/>enroll CSR| G[Entrust CA Gateway]
    G --> CA[Issuing CA<br/>out-of-band partition]
```

```yaml
node_templates:
  switch_certificate:
    type: dell.nodes.entrust.Certificate
    properties:
      resource_config:
        connection: *cagw
        certificate_request:
          csr: { get_input: switch_csr_pem }
          asset_type: switch
          ca_instance: out_of_band
          profile_id: device-tls-profile
          partition: examplepartition
          ca_name: device-issuing-ca
        vault:
          secret_name: leaf-sw-01-tls
        validation:
          minimum_validity_days: 90
```

**Outputs:** `vault_secret_path` (`leaf-sw-01-tls`), `vault_type` (`update`), `serial_number`, `expires_at`.

**Watch for:**
- In update mode the secret must exist before install. Its whole value is replaced with the certificate JSON.
- Uninstall revokes the certificate and **empties** the secret, but keeps it. Consumers then read an empty value.
- `ca_instance` and `asset_type` are stored as metadata. The CA is chosen only by `partition` and `ca_name`.
- If the issued certificate has less than `minimum_validity_days` left, it is revoked and the install fails. Set the value to match the profile's validity period.

---

## 3. Expiry and revocation monitoring

**Goal:** On running deployments, find certificates that are expired, close to expiry, or revoked at the CA, and renew them in a controlled way.

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Operator or schedule]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Entrust Certificate plugin]
        S[(Certificate secret)]
        P -->|read expires_at| S
        R[status · remaining_validity_days<br/>drift report]
    end
    U -->|check_status<br/>check_drift| O
    P -->|certificate status| G[Entrust CA Gateway]
    P -.-> R
```

Run these node operations on the deployment through the built-in `check_status` and `check_drift` workflows:

| Operation | Result |
|---|---|
| `check_status` | Sets `status` (`valid`, `expiring_soon`, `expired` or `revoked`), `resource_state` and `remaining_validity_days`. A revoked certificate sets only `status` and `resource_state`. Nothing is set if the stored `expires_at` is missing |
| `check_drift` | Reports drift when the certificate is revoked at the CA or has fewer than `minimum_validity_days` left. Changes nothing |

```yaml
capabilities:
  certificate_status:
    value: { get_attribute: [web_certificate, status] }
  days_left:
    value: { get_attribute: [web_certificate, remaining_validity_days] }
```

**Renewing:** in the current release, renewal is a new install of the certificate node. Generate a new key and CSR, then uninstall and install the node with the new CSR. Uninstall revokes the old certificate. Install enrolls the new CSR and, if `vault.secret_name` is set, writes the result to the same secret. Certificates that you renew often are easier to handle in their own small deployment, which can be reinstalled without touching the VM or other resources.

**Outputs:** `status`, `resource_state`, `remaining_validity_days`, plus the drift report from `check_drift`.

**Watch for:**
- `status` and `remaining_validity_days` are only set by `check_status`. They are empty right after install.
- Keep `automatic_rotation_enabled` at `false` in 1.0.0.x. The `update` rotation path fails before it reaches the CA. It would also not revoke the old certificate or check the CA and profile. See [Limitations](content.md#limitations-and-what-the-plugin-does-not-do).
- `check_drift` does not detect a changed CSR or changed SANs.
- `expiring_soon` uses the same `minimum_validity_days` as enrollment. Choose a value that leaves time to renew.

---

## 4. Gateway health check before enrolling

**Goal:** Confirm that the platform can authenticate to the CA Gateway, for example after rotating the PKCS#12 client credential or changing the trust bundle, without issuing a certificate.

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Operator]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] -->|check_cagw_health<br/>per certificate node| P[Entrust Certificate plugin]
        S[(PKCS#12 credential<br/>and password)] -.-> P
        L[Execution log:<br/>healthy or unhealthy]
    end
    U -->|run workflow| O
    P -->|mTLS handshake<br/>GET v1| G[Entrust CA Gateway]
    P -.-> L
```

Run the `check_cagw_health` workflow on a deployment that contains `dell.nodes.entrust.Certificate` nodes. It takes no parameters. It runs `entrust.check_cagw_health` on each certificate node, using that node's `resource_config.connection`.

**Outputs:** a log entry per node with `status` (`healthy` or `unhealthy`), a message, and the failing stage when unhealthy.

**Watch for:**
- An `unhealthy` result does not fail the workflow. Read the execution log.
- A missing or unreadable secret, or a bad PKCS#12 password, fails the workflow with `Health check failed`.
- The check proves mTLS authentication only. It does not check that the CA, profile or enrollment permission are correct. Install checks the CA and profile.
