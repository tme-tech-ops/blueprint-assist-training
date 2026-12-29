---
title: "Entrust Certificate Plugin: Troubleshooting"
---

# Entrust Certificate Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The plugin keeps certificate material out of runtime properties, so start with the metadata on the node instance and the stored secret:

| Runtime property | Set by | Tells you |
|---|---|---|
| `serial_number`, `resource_id` | `create` | Whether enrollment finished, and which certificate to look up at the CA |
| `vault_secret_path`, `vault_type` | `create` | Which secret holds the certificate, and whether uninstall deletes it (`create`) or empties it (`update`) |
| `issued_at`, `expires_at` | `create` | Validity period reported by the gateway |
| `manage_lifecycle` | `create` | `true` means uninstall will revoke the certificate |
| `status`, `resource_state`, `remaining_validity_days` | `check_status` | Last known state at the CA, and days left |

Errors carry an error code, the failing stage and a remediation hint. `CAGW_CONNECT_ERROR`, `CAGW_AUTH_ERROR`, `CAGW_API_ERROR` and `VAULT_STORE_ERROR` are raised as recoverable, so the orchestrator retries the operation (up to 3 times, 30 seconds apart) before it fails. The other codes fail at once. Errors from the enrollment request itself carry no error code: they appear as `Certificate enrollment failed: ...` and fail at once. Each create, delete, status, drift and update run also logs an `AUDIT:` record with the operation, profile, result, serial number and, on failure, the failing stage. Certificates, keys and tokens are masked in the logs.

| Error code | Failing stage | Meaning |
|---|---|---|
| `INVALID_INPUT` | `input_validation`, `resource_flow`, `ca_validation`, `profile_validation` | Missing or wrong input, `use_external_resource: true`, or a CA or profile that does not exist |
| `VAULT_STORE_ERROR` | `vault_retrieval`, `vault_storage` | Credential secrets not readable, or the certificate could not be stored |
| `CAGW_CONNECT_ERROR` | `cagw_connection` | The PKCS#12 credential or `ca_trust_bundle` could not be loaded locally. No call to the gateway is made at this stage |
| `CAGW_AUTH_ERROR` | `cagw_authentication` | Same local step as `CAGW_CONNECT_ERROR`. The plugin picks one of the two codes from words in the underlying error text, so treat them as the same problem |
| `CAGW_API_ERROR` | `ca_validation`, `profile_validation` | Gateway not reachable, TLS failure, or an error returned while listing CAs or profiles. This is the first call to the gateway, so network and TLS problems show up here |
| `CAGW_POLICY_REJECT` | `cagw_enrollment` | Gateway response was missing the certificate, chain or serial number |
| No code: `Certificate enrollment failed: ...` | `enrollment` in the audit record | The enrollment request failed: a gateway error, a timeout while pending, or repeated HTTP 429. Not retried |
| `CHAIN_INCOMPLETE`, `SAN_MISMATCH`, `CERT_VALIDITY_TOO_LOW` | `certificate_validation` | Issued certificate failed a check, and was revoked. `CHAIN_INCOMPLETE` is rare, because the plugin uses the leaf certificate as the chain when the gateway returns none |

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| `Missing required inputs: cagw_endpoint, ...` | A `connection` or `certificate_request` field is empty | Set every required field. See [Inputs](inputs.md) |
| `use_external_resource=true is not supported` | Adopting an existing certificate was requested | Set `use_external_resource: false`. The current release only enrolls new certificates |
| `Failed to retrieve PKCS#12 credentials from vault` | Secret names wrong, secrets empty, or not visible to the deployment | `cagw_credential_secret` and `cagw_credential_password_secret` take secret **names**. Check that both secrets exist and have values |
| `CAGW authentication failed` or `CAGW connection failed` | The PKCS#12 credential or `ca_trust_bundle` could not be loaded locally, for example a wrong password, a bundle that is not base64-encoded, or a malformed PEM trust bundle | Store the PKCS#12 file base64-encoded. Check the password secret and that `ca_trust_bundle` is a valid PEM bundle. Run `check_cagw_health` |
| `Failed to validate CA in CAGW: ...` | Gateway not reachable, wrong `cagw_endpoint`, server certificate not trusted, or the credential was refused by the gateway | Check routing to the gateway. Set `ca_trust_bundle` to the CA that signed the gateway certificate. The host name in `cagw_endpoint` must match that certificate. Check the credential's permissions |
| HTTP 404 from the gateway on every call | `cagw_endpoint` already ends in `/v1` | Set the base URL only. The plugin adds `/v1/...` |
| `CA '<partition>~<ca_name>' not found in CAGW` | Wrong `partition` or `ca_name`, or the credential cannot see that CA | Use one of the CA IDs listed in the remediation text |
| `Profile '...' not available for CA '...'` | Wrong `profile_id` for that CA | Use one of the profiles listed in the remediation text |
| `Certificate enrollment failed: ... Certificate enrollment timeout ...` | Request still pending after 300 seconds, for example waiting for approval | Check the request at the CA. Approve it or remove the approval step from the profile, then reinstall |
| `Certificate enrollment failed: ... Rate limit exceeded after 3 retry attempts` | Gateway returned HTTP 429 on 3 attempts in a row | Reduce parallel enrollments and retry later |
| `SAN validation failed` or `SAN mismatch between CSR and certificate` | CSR has no SAN extension, or the profile changed the names | Put all names in the CSR's subject alternative names. Check what the profile adds or removes |
| `Certificate validity ... is below minimum requirement` | Profile validity shorter than `minimum_validity_days` | Lower `minimum_validity_days`, or use a profile with a longer validity |
| `CA chain is empty` | Rare. The chain could not be parsed as PEM certificates. When the gateway returns no chain at all, the plugin uses the leaf certificate instead and this check passes | Check the CA configuration at the gateway |
| `Failed to store certificate in vault after 3 retries ... Orphaned certificate revoked` | In update mode, the secret in `vault.secret_name` does not exist, or the platform refused the write | Create the secret first, or leave `secret_name` out to create a new secret. Then reinstall |
| `check_status` fails with `No vault secret path found` | Node never enrolled, or was uninstalled | Install the node first |
| `update` fails with `Session not established` | `automatic_rotation_enabled: true` in 1.0.0.x | Set `automatic_rotation_enabled: false`. Renew by uninstalling and installing the node with a new CSR |
| Uninstall succeeds but the certificate is still valid at the CA | `manage_lifecycle` was `false`, because `create` never finished | Revoke the certificate at the CA by serial number |
| Secret left behind after uninstall | Delete or empty failed, and the plugin ignores that error | Remove or clear the secret by hand |

## Rolling back

- **Uninstall** revokes the certificate with reason `cessationOfOperation` (unless it is already revoked), then deletes the secret it created, or empties the secret it updated.
- **Failed install:** if a validation check or the secret write fails after the CA issued a certificate, the plugin revokes that certificate before failing. If the revocation itself fails, it is logged. Look for `Failed to revoke orphaned certificate` and revoke that serial number at the CA.
- **Not reversible:** revocation. A revoked certificate cannot be reused. Reinstalling the node always enrolls a new certificate.
