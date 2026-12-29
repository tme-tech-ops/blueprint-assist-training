---
title: "Entrust Certificate Plugin: Operations"
---


# Entrust Certificate Plugin: Operations

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.0.0.1**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Lifecycle operations run as the orchestrator installs, updates, or uninstalls a deployment. Relationship operations run when two nodes are connected. Workflows are operations you can trigger on a running deployment (day-2).

## Node type lifecycle operations

### `dell.nodes.entrust.Certificate`

| Interface | Operation | Implementation | Inputs (default) |
|---|---|---|---|
| `dell.interfaces.validation` | `check_status` | `entrust.entrust_certificate.resource_operations.check_status` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}`, `vault_secret_path` = `{"get_attribute": ["SELF", "vault_secret_path"]}`, `vault_type` = `{"get_attribute": ["SELF", "vault_type"]}`, `serial_number` = `{"get_attribute": ["SELF", "serial_number"]}`, `status` = `{"get_attribute": ["SELF", "status"]}`, `expires_at` = `{"get_attribute": ["SELF", "expires_at"]}` |
| `entrust` | `check_cagw_health` | `entrust.entrust_certificate.workflows.check_cagw_health_operation` | `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}` |
| `dell.interfaces.lifecycle` | `create` | `entrust.entrust_certificate.resource_operations.create` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}` |
| `dell.interfaces.lifecycle` | `configure` | `entrust.entrust_certificate.resource_operations.configure` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}` |
| `dell.interfaces.lifecycle` | `start` | `entrust.entrust_certificate.resource_operations.start` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}` |
| `dell.interfaces.lifecycle` | `stop` | `entrust.entrust_certificate.resource_operations.stop` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}` |
| `dell.interfaces.lifecycle` | `delete` | `entrust.entrust_certificate.resource_operations.delete` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}`, `vault_secret_path` = `{"get_attribute": ["SELF", "vault_secret_path"]}`, `vault_type` = `{"get_attribute": ["SELF", "vault_type"]}`, `serial_number` = `{"get_attribute": ["SELF", "serial_number"]}`, `status` = `{"get_attribute": ["SELF", "status"]}`, `expires_at` = `{"get_attribute": ["SELF", "expires_at"]}` |
| `dell.interfaces.lifecycle` | `check_drift` | `entrust.entrust_certificate.resource_operations.check_drift` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_attribute": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}`, `vault_secret_path` = `{"get_attribute": ["SELF", "vault_secret_path"]}`, `vault_type` = `{"get_attribute": ["SELF", "vault_type"]}`, `serial_number` = `{"get_attribute": ["SELF", "serial_number"]}`, `status` = `{"get_attribute": ["SELF", "status"]}`, `expires_at` = `{"get_attribute": ["SELF", "expires_at"]}` |
| `dell.interfaces.lifecycle` | `update` | `entrust.entrust_certificate.resource_operations.update` | `use_external_resource` = `{"get_attribute": ["SELF", "use_external_resource"]}`, `resource_id` = `{"get_attribute": ["SELF", "resource_id"]}`, `resource_config` = `{"get_property": ["SELF", "resource_config"]}`, `manage_lifecycle` = `{"get_attribute": ["SELF", "manage_lifecycle"]}`, `vault_secret_path` = `{"get_attribute": ["SELF", "vault_secret_path"]}`, `vault_type` = `{"get_attribute": ["SELF", "vault_type"]}`, `serial_number` = `{"get_attribute": ["SELF", "serial_number"]}`, `status` = `{"get_attribute": ["SELF", "status"]}`, `expires_at` = `{"get_attribute": ["SELF", "expires_at"]}` |

## Workflows

### `check_cagw_health`

Validates mTLS authentication to CAGW without issuing a certificate. Returns health status and any errors.

**Implementation:** `entrust.entrust_certificate.workflows.check_cagw_health`

**Offered when:** needs a node of type `dell.nodes.entrust.Certificate`; needs a node that implements `entrust.check_cagw_health`.

_No parameters._
