---
title: "Kubernetes Plugin: Outputs"
---


# Kubernetes Plugin: Outputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the runtime properties declared in the plugin definition, plus a static scan of the plugin code for version **3.4.3.5**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Outputs are **runtime properties**: values the plugin writes onto a node instance while it runs, such as IDs, IP addresses, or status. Read them in your blueprint with `get_attribute`, for example `{ get_attribute: [my_node, <property>] }`, and expose them as blueprint `outputs` or `capabilities`.

## Declared runtime properties by node type

These are declared in the plugin definition, so they are the supported outputs for each node type, unless a row says the code never writes it.

### `dell.nodes.kubernetes.resources.ResourceBase`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.RoleBinding`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Role`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.ClusterRole`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Secret`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.ServiceAccount`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Deployment`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Node`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Namespace`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Pod`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Job`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.ReplicaSet`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.ReplicationController`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.DaemonSet`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.CustomResourceDefinition`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.CustomObject`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Service`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.PersistentVolume`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.ConfigMap`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.StorageClass`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.StatefulSet`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.PodSecurityPolicy`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.NetworkPolicy`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.Ingress`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.PersistentVolumeClaim`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.CustomBlueprintDefinedResource`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.FileDefinedResource`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.MultipleFileDefinedResources`

| Runtime property | Type | Description |
|---|---|---|
| `kubernetes` | `dict` | The current API object or objects. |

### `dell.nodes.kubernetes.resources.SharedCluster`

| Runtime property | Type | Description |
|---|---|---|
| `capabilities` | `dict` | The capabilities of the deployment where that deployed the shared Kubernetes cluster. |
| `k8s-ip` | `string` | The IP of the shared Kubernetes cluster. |
| `service_account_response` | `string` | The content of the response when creating the service account. |
| `secret_response` | `string` | The content of the response when creating the secret. |
| `k8s-cacert` | `string` | The content of the CA. |
| `k8s-service-account-token` | `string` | The content of the service account token. |

## Additional runtime properties found in code

## Runtime properties written by code but not found by the scan

Confirmed by reading the plugin code. The names are set through variables or constants, so the static scan does not detect them.

| Runtime property | Node type(s) | Notes |
|---|---|---|
| `drift_result` | every resource node type | Written only during the update workflow. A dictionary keyed by Kind:name, where each value has resource_id, diff_count, diff, state_drift and time. |
| `cluster_role_binding_response` | SharedCluster | API response for the ClusterRoleBinding created with the service account token. |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- On `dell.nodes.kubernetes.SharedCluster`, `delete_token` removes only `k8s-service-account-token` and `k8s-cacert`. The other token properties remain.
