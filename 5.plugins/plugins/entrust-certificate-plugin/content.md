---
title: "Entrust Certificate Plugin"
---

# Entrust Certificate Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Entrust Certificate plugin obtains TLS certificates from Entrust through the **Entrust Certificate Authority Gateway (CAGW) REST API**, authenticating with mutual TLS (mTLS). You supply a certificate signing request (CSR). The plugin submits it to an issuing CA in an Entrust PKI Hub partition, checks the certificate it gets back, and stores the certificate and CA chain in a platform secret. On uninstall it revokes the certificate and removes the stored copy. On day 2 it reports expiry and revocation.

| Item | Value |
|---|---|
| Package name | `entrust-certificate-plugin` |
| Version documented | **1.0.0.1** |
| Executor | `central_deployment_agent` (runs on the orchestrator) |
| Supported targets | Entrust Certificate Authority Gateway, REST API `v1`, with issuing CAs in an Entrust PKI Hub partition |
| Connection | HTTPS with mTLS: a PKCS#12 client credential from platform secrets, TLS 1.2 or later, server verified against `ca_trust_bundle` |
| Node types | 1 (`dell.nodes.entrust.Certificate`) |
| Data types | 5 |
| Relationships | None. Order nodes with `dell.relationships.depends_on` |
| Plugin workflows | 1 (`check_cagw_health`) |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Entrust Certificate plugin when a deployment needs a **CA-issued certificate for something it builds**:

- Issue a server certificate for a new VM, bare-metal server, container service or appliance, as part of the same deployment.
- Keep the private key out of the platform: only the CSR is sent, and only the certificate and chain are stored.
- Store issued certificates in platform secrets, either a new secret per certificate or an existing secret that other steps already read.
- Revoke the certificate automatically when the deployment is uninstalled.
- Check on day 2 whether a certificate has expired, is close to expiry, or was revoked at the CA.

Typical pairings: <!-- exclude-if:infoblox-ddi-plugin -->the [Infoblox DDI plugin](../infoblox-ddi-plugin/content.md) creates the DNS name that the certificate covers, and <!-- /exclude-if -->the [vSphere plugin](../vsphere-plugin/content.md) builds the VM that uses it.

---

## How it works

```mermaid
flowchart LR
    subgraph USER[User / Portal]
        U[Order with CSR]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] -->|runs node operations| P[Entrust Certificate plugin<br/>central deployment agent]
        S[(Platform secrets)]
        S -.->|PKCS#12 credential<br/>and password| P
        P -->|certificate and<br/>CA chain| S
    end
    subgraph ENT[Entrust]
        G[CA Gateway REST API]
        G --> CA[Issuing CA<br/>PKI Hub partition]
    end
    U -->|deploy blueprint| O
    P -->|mTLS: enroll, status,<br/>revoke| G
    P -.->|serial, expiry,<br/>secret name| O
```

### Install: enrollment

`create` does all the work. `configure` and `start` only log.

1. **Validate inputs.** All connection and request fields must be set. `use_external_resource: true` is rejected, because the current release only issues new certificates.
2. **Read credentials.** The plugin reads the two secrets named in `cagw_credential_secret` (the base64-encoded PKCS#12 bundle) and `cagw_credential_password_secret` (its password).
3. **Connect.** It prepares an mTLS session: TLS 1.2 or later, an allow-list of forward-secret AEAD cipher suites, hostname checking, and server verification against `ca_trust_bundle`. This step only loads the PKCS#12 credential and the trust bundle locally. It does not contact the gateway.
4. **Check the target.** It builds the CA ID `<partition>~<ca_name>`, and checks that this CA and the `profile_id` exist in the gateway. This is the first call to the gateway, so network and TLS problems show up here. If the CA or profile is missing, the error lists the CAs or profiles that are available.
5. **Enroll.** It submits the CSR. If the gateway answers that the request is pending, the plugin polls for up to 300 seconds. A request that gets HTTP 429 is tried up to 3 times in total, so 2 retries.
6. **Verify the result.** The CA chain must not be empty (if the gateway returns no chain, the plugin uses the leaf certificate as the chain, so this check rarely fails), the certificate's subject alternative names (DNS, IP and email) must equal the CSR's, and the remaining validity must be at least `minimum_validity_days`. If a check fails, the plugin **revokes the new certificate** and fails.
7. **Store.** It writes the certificate, chain and metadata to a platform secret, with up to 3 attempts. If storage still fails, the certificate is revoked.
8. **Record.** It sets `serial_number`, `resource_id`, `issued_at`, `expires_at`, `vault_secret_path`, `vault_type`, `resource_state: active` and `manage_lifecycle: true`. No certificate material is written to runtime properties.

### Where the certificate is stored

| `vault.secret_name` | Mode (`vault_type`) | Secret written | On uninstall |
|---|---|---|---|
| Set | `update` | The existing secret with that name is updated | The secret is kept, and its value is set to empty |
| Not set | `create` | A new secret named `entrust-<profile_id>-<serial_number>` | The secret is deleted |

The secret value is JSON with these keys: `certificate_pem`, `ca_chain_pem`, `serial_number`, `issued_at`, `expires_at`, `profile_id`, `ca_instance` and `asset_type`. The rotation path of `update` would also write `previous_serial`. `ca_chain_pem` holds the CA chain from the gateway, or the leaf certificate itself when the gateway returns no chain or the request was pending first. Read single fields with `get_secret`, for example `{ get_secret: [web-tls, certificate_pem] }`. The private key is never part of the request or the secret.

### Uninstall: revocation

When `manage_lifecycle` is `true` (set by a successful `create`), `delete` connects to the gateway, checks the CA and profile, and asks for the certificate's status. If the certificate is not already revoked, the plugin revokes it with reason `cessationOfOperation`. It then deletes or empties the secret, as shown above, and clears the runtime properties. `stop` only logs.

### Day 2

| Operation | Run with | What it does |
|---|---|---|
| `check_status` | Built-in `check_status` workflow | Reads the stored certificate and its status at the CA. Sets `status` to `revoked`, `expired`, `expiring_soon` (below `minimum_validity_days`) or `valid`, plus `resource_state` and `remaining_validity_days`. A revoked certificate sets only `status` and `resource_state`. If the stored `expires_at` is missing or cannot be read, only the CA status is logged and nothing is set |
| `check_drift` | Built-in `check_drift` workflow | Reports drift when the certificate is revoked at the CA, or its remaining validity is below `minimum_validity_days`. Changes nothing |
| `update` | Built-in `update` workflow, or a deployment update | Intended to enroll a new CSR when `automatic_rotation_enabled` is `true`. Skipped when it is `false`. It does not revoke the old certificate and does not check the CA or profile first. See [Limitations](#limitations-and-what-the-plugin-does-not-do) |
| `check_cagw_health` | `check_cagw_health` workflow | Tests mTLS authentication to the gateway on every certificate node, without issuing a certificate. Logs `healthy` or `unhealthy` with the failing stage |

Each operation has a 300-second timeout and up to 3 retries, 30 seconds apart. Every create, delete, status, drift and update run writes an audit record (operation, profile, result, serial number and, on failure, the failing stage) to the execution log.

---

## Inputs at a glance

The node takes one structured property, `resource_config`. The full tables are on the [Inputs](inputs.md) page.

| Path in `resource_config` | Required | Notes |
|---|---|---|
| `connection.cagw_endpoint` | yes | Gateway base URL, for example `https://cagw.example.com`. The plugin adds `/v1/...` to it, so do not end it with `/v1` |
| `connection.cagw_credential_secret` | yes | **Name** of the platform secret that holds the base64-encoded PKCS#12 client credential |
| `connection.cagw_credential_password_secret` | yes | **Name** of the secret that holds the PKCS#12 password |
| `connection.ca_trust_bundle` | yes | PEM bundle of the CA that signed the gateway's server certificate |
| `connection.log_level` | no | `INFO` (default), `WARNING`, `ERROR` or `CRITICAL` |
| `certificate_request.csr` | yes | PEM CSR. It must contain a subject alternative name extension |
| `certificate_request.partition`, `certificate_request.ca_name` | yes | Select the issuing CA. Neither may contain `~` |
| `certificate_request.profile_id` | yes | Enrollment profile on that CA |
| `certificate_request.asset_type` | yes | Free text, for example `server` or `switch`. Stored as metadata |
| `certificate_request.ca_instance` | yes | `in_band` or `out_of_band`. Stored as metadata. It does not select the CA |
| `vault.secret_name` | no | Existing secret to update. Leave out to create a new secret |
| `validation.minimum_validity_days` | no | Default `30`. Used at enrollment, and by `check_status` and `check_drift` |
| `validation.automatic_rotation_enabled` | no | Default `false` |

The node also has `use_external_resource` (must stay `false`), `resource_id` (not used by `create`) and `manage_lifecycle`.

The two credential fields take secret **names**, not values. The plugin reads the secrets itself, so the PKCS#12 bundle never appears in the blueprint or in node properties:

```yaml
resource_config:
  connection:
    cagw_endpoint: https://cagw.example.com
    cagw_credential_secret: entrust-cagw-pkcs12
    cagw_credential_password_secret: entrust-cagw-pkcs12-password
    ca_trust_bundle: { get_secret: entrust-cagw-ca-bundle }
```

## Outputs at a glance

The full list is on the [Outputs](outputs.md) page.

| Runtime property | Set by | Meaning |
|---|---|---|
| `serial_number`, `resource_id` | `create` | Serial number of the issued certificate |
| `issued_at`, `expires_at` | `create` | Validity period reported by the gateway |
| `vault_secret_path` | `create` | Name of the secret that holds the certificate |
| `vault_type` | `create` | `update` (existing secret) or `create` (new secret) |
| `manage_lifecycle` | `create` | `true` after a successful enrollment, so that uninstall revokes |
| `resource_state` | `create`, `check_status` | `active`, `expiring_soon`, `expired` or `revoked` |
| `status`, `remaining_validity_days` | `check_status` | `valid`, `expiring_soon`, `expired` or `revoked`, and days left |

The certificate PEM and chain are **not** runtime properties. Read them from the secret named in `vault_secret_path`.

---

## Limitations and what the plugin does not do

**Scope**
- One backend: the Entrust Certificate Authority Gateway. The plugin does not generate keys or CSRs, and it does not install the certificate on the target system.
- New enrollments only. `use_external_resource: true` is rejected, and an existing certificate cannot be adopted by serial number.
- `ca_instance` and `asset_type` are recorded with the certificate but do not change which CA is used. The CA comes only from `partition` and `ca_name`.
- The CSR's key type and size are not checked by the plugin. The enrollment profile on the CA decides what it accepts.

**Rotation**
- In 1.0.0.x the rotation path of `update` does not open a gateway session before it submits the new CSR, so with `automatic_rotation_enabled: true` the operation fails (`Session not established`). Leave `automatic_rotation_enabled` at `false`.
- To renew a certificate, uninstall and install the node again: uninstall revokes the old certificate and clears its secret, and install enrolls the CSR in the current properties. Keeping such certificates in their own deployment makes this easy. With `vault.secret_name` set, the secret name stays the same. Without it, the new certificate gets a new secret name.
- `create` has no "already enrolled" check. Every run of `create`, including a reinstall, issues a new certificate.

**Validation details**
- The SAN check compares DNS names, IP addresses and email addresses only. A CSR without a subject alternative name extension fails the check, and the certificate is revoked.
- The chain check requires a non-empty CA chain. It does not check the chain's structure. When the gateway returns no chain, or the request was pending first, the plugin stores the leaf certificate as `ca_chain_pem`, so the stored value is not always a CA chain.
- `check_drift` does not detect SAN changes. It only reports revocation and low remaining validity.

**Behavioural details**
- In `update` mode, the secret named in `vault.secret_name` must already exist. On uninstall it is emptied, not deleted.
- Failures to delete or empty the secret on uninstall are ignored, so a secret can be left behind if the platform refuses the change.
- `check_status` fails if `vault_secret_path` is not set, for example on a node that never enrolled.
- `check_cagw_health` does not fail on an unhealthy gateway. It logs the result. Read the execution log.

---

## Prerequisites

- An Entrust Certificate Authority Gateway reachable from the orchestrator over HTTPS.
- A gateway client credential as a PKCS#12 bundle, stored base64-encoded in one platform secret, with its password in a second secret.
- The PEM CA bundle that validates the gateway's server certificate.
- The PKI Hub partition, issuing CA name and enrollment profile ID to use, with permission for the client credential to enroll and revoke on them.
- A CSR for each certificate, with the names to certify as subject alternative names. Generate the key and CSR where the key will be used.
- For update mode: the target secret, created in advance.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:entrust-certificate-plugin?version=>=1.0.0.1,<2.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
