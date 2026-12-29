---
title: "Entrust Certificate Plugin: Inputs"
---


# Entrust Certificate Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.0.0.1**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.entrust.Certificate`](#dellnodesentrustcertificate) | `dell.nodes.Root` | 4 |

### `dell.nodes.entrust.Certificate`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_external_resource` | `boolean` | no | `false` | If true, the resource must or may already exist |
| `resource_id` | `string` | no | `""` | Resource identifier in the external system (certificate serial number) |
| `resource_config` | [`dell.types.entrust.ResourceConfig`](#delltypesentrustresourceconfig) | no | `{}` | Complete resource configuration for certificate enrollment |
| `manage_lifecycle` | `boolean` | no | `false` | If true, the plugin manages the resource's full lifecycle |

## Data types

### `dell.types.entrust.ConnectionConfig`

CAGW connection configuration including endpoint and authentication credentials.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `cagw_endpoint` | `string` | yes |  | CAGW REST API base URL |
| `cagw_credential_secret` | `string` | yes |  | DAP secret path for PKCS#12 client credential |
| `cagw_credential_password_secret` | `string` | yes |  | DAP secret path for PKCS#12 password |
| `ca_trust_bundle` | `string` | yes |  | PEM-encoded CA bundle used to validate the CAGW server |
| `log_level` | `string` | no | `INFO` | Log level for plugin operations Allowed values: `INFO`, `WARNING`, `ERROR`, `CRITICAL`. |

### `dell.types.entrust.CertificateRequest`

Certificate enrollment request configuration.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `csr` | `string` | yes |  | PEM-encoded Certificate Signing Request (consumer-supplied) |
| `asset_type` | `string` | yes |  | Asset type (e.g., 'server', 'switch', 'load_balancer') |
| `ca_instance` | `string` | yes |  | CA instance identifier ('in_band' or 'out_of_band') Allowed values: `in_band`, `out_of_band`. |
| `profile_id` | `string` | yes |  | CAGW profile ID for certificate enrollment |
| `partition` | `string` | yes |  | Entrust PKI Hub partition name (e.g., 'customerA') |
| `ca_name` | `string` | yes |  | Issuing CA name within the partition (e.g., 'issuing-ca-production') |

### `dell.types.entrust.VaultConfig`

Vault storage configuration for certificate persistence. Two modes: 1. Update existing secret: Provide secret_name (existing DAP secret) 2. Create new secret: Omit secret_name (creates a new DAP secret)

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `secret_name` | `string` | no |  | Existing DAP secret name. If provided, the plugin updates this secret instead of creating a new one. If not provided, the plugin creates a new DAP secret. |

### `dell.types.entrust.ValidationConfig`

Certificate validation and lifecycle management configuration.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `minimum_validity_days` | `integer` | no | `30` | Minimum remaining validity in days for certificate validation |
| `automatic_rotation_enabled` | `boolean` | no | `false` | Enable automatic certificate rotation on drift detection |

### `dell.types.entrust.ResourceConfig`

Complete resource configuration for Entrust certificate enrollment.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `connection` | [`dell.types.entrust.ConnectionConfig`](#delltypesentrustconnectionconfig) | yes |  |  |
| `certificate_request` | [`dell.types.entrust.CertificateRequest`](#delltypesentrustcertificaterequest) | yes |  |  |
| `vault` | [`dell.types.entrust.VaultConfig`](#delltypesentrustvaultconfig) | yes |  |  |
| `validation` | [`dell.types.entrust.ValidationConfig`](#delltypesentrustvalidationconfig) | no | `{}` |  |
