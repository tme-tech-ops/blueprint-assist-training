---
title: "Kubernetes Plugin"
---

# Kubernetes Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Kubernetes plugin manages Kubernetes API objects declaratively from a blueprint. Each node template holds one native Kubernetes manifest (inline YAML, a manifest file packaged with the blueprint, or several files). The plugin creates the objects through the Kubernetes API, waits until they are ready, detects drift on day 2, and deletes the objects on uninstall. It can also connect to a cluster that another deployment exposes, so several deployments can share one cluster.

| Item | Value |
|---|---|
| Package name | `kubernetes-plugin` |
| Version documented | **3.4.3.5** |
| Executor | `central_deployment_agent` (runs on the orchestrator, calls the Kubernetes API remotely) |
| Supported targets | Any Kubernetes cluster with a reachable API server: upstream Kubernetes, K3s, and managed clusters. Google and Azure managed clusters can also authenticate with a cloud service account |
| Connection | HTTPS to the Kubernetes API with a kubeconfig, or a host plus bearer token or client certificate. Optional platform proxy (HTTP or SOCKS5) |
| Node types | 28 usable (24 typed resources, 2 file-defined, 1 custom-resource base, 1 shared cluster) plus 3 base types |
| Relationships | 1 |
| Day-2 workflows | 2 |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Kubernetes plugin when you want the blueprint to own **individual Kubernetes objects** and their lifecycle:

- Deploy an application from plain manifests: Namespace, ConfigMap, Secret, Deployment, Service, Ingress.
- Apply vendor-supplied manifest files unchanged, with optional template variables.
- Prepare a cluster for other workloads: namespaces, RBAC, service accounts, storage classes and persistent volume claims.
- Register custom resource definitions and create custom objects for operators.
- Run one-off Jobs or Pods, for example database initialisation or smoke tests.
- Give several deployments access to one cluster through a shared-cluster node.
- Detect drift on day 2, and push changes with `update` or `update_resource_definition`.

When the application is packaged as a Helm chart, use the [Helm plugin](../helm-plugin/content.md). The two plugins work well together. The Kubernetes plugin prepares namespaces, secrets and storage classes, and the Helm plugin installs the chart. Then point this plugin at the result.

---

## How it works

```mermaid
flowchart LR
    U[Operator / Portal] -->|deploy blueprint| O[Dell Automation Platform<br/>Orchestrator]
    S[(Secrets<br/>kubeconfig · token · CA)] -.->|get_secret| O
    O -->|runs node<br/>operations| P[Kubernetes plugin<br/>central deployment agent]
    P -->|HTTPS Kubernetes API| X{Proxy?}
    X -->|direct| K[Kubernetes API server]
    X -->|OXY · HTTP / SOCKS5| K
    K --> W[Namespaces · Workloads ·<br/>Services · Storage · RBAC · CRDs]
    SC[Shared cluster<br/>from another deployment] -.->|endpoint, token, CA| P
```

### Three ways to supply the manifest

| Family | Node types | Manifest source | Lifecycle |
|---|---|---|---|
| **Typed resources** | `dell.nodes.kubernetes.resources.<Kind>` (for example `Deployment`, `Service`, `Secret`) | Inline `definition` in the node template | create → poststart (read and wait for ready) → update → delete. Supports `check_status`, `check_drift`, `pull` |
| **File-defined resources** | `FileDefinedResource`, `MultipleFileDefinedResources` | One file (`file.resource_path`) or a list of files (`files`) packaged with the blueprint. A file can contain several YAML documents | Same lifecycle. Every object in the file is created, read, updated and deleted |
| **Custom API mapping** | `CustomBlueprintDefinedResource` | Inline `definition` plus an `api_mapping` that names the Python Kubernetes client API class and methods | create → delete with `api_mapping`. Supports `check_status` and `check_drift`. `poststart`, `update` and `pull` are inherited from `BlueprintDefinedResource` and do not use `api_mapping` |

### Lifecycle

1. **create**: the plugin checks whether an object with the same kind, name and namespace exists. Then it creates it, adopts it, or fails, according to `use_external_resource`, `create_if_missing` and `use_if_exists`.
2. **poststart**: reads the object back, stores it in the `kubernetes` runtime property, and checks the status when `validate_resource_status` is `true`. The operation retries until the object is ready, for example until a Pod is `Running` or `Succeeded`, or a Deployment has no unavailable replicas.
3. **check_drift** (day 2): compares the live object with the stored state and returns a report with `diff_count` and `diff`. Kubernetes bookkeeping fields such as `resourceVersion`, `uid`, `managedFields` and timestamps are ignored (see Limitations for the full list).
4. **update**: during the platform `update` workflow, `check_drift` first compares both the fields you define and the fields changed outside the blueprint. Typed nodes then push the definition. File-defined nodes skip objects that show no drift.
5. **delete**: deletes the object and retries until it is gone. Objects that were adopted or expected to exist are left in place.

```mermaid
flowchart LR
    subgraph install
        A[check existing] --> B[create or adopt] --> C[read & wait for ready]
    end
    subgraph day2 [day 2]
        D[check_drift] -->|diff| E[update]
        F[update_resource_definition] --> E
        G[check_status]
    end
    subgraph uninstall
        H[delete & wait until gone]
    end
    C --> D
    E --> H
```

---

## Capabilities

### Typed resource node types

All typed nodes take an inline `definition` that is a native Kubernetes manifest (`apiVersion`, `kind`, `metadata`, `spec` or the kind-specific top-level fields).

| Node type | Kubernetes object | Waits for ready by default |
|---|---|---|
| `dell.nodes.kubernetes.resources.Namespace` | Namespace | No |
| `dell.nodes.kubernetes.resources.Deployment` | Deployment: waits until no replicas are unavailable | **Yes** |
| `dell.nodes.kubernetes.resources.StatefulSet` | StatefulSet | No |
| `dell.nodes.kubernetes.resources.DaemonSet` | DaemonSet | No |
| `dell.nodes.kubernetes.resources.ReplicaSet` | ReplicaSet | **Yes** |
| `dell.nodes.kubernetes.resources.ReplicationController` | ReplicationController | **Yes** |
| `dell.nodes.kubernetes.resources.Pod` | Pod: `Running` or `Succeeded` is ready, `Failed` fails the operation | **Yes** |
| `dell.nodes.kubernetes.resources.Job` | Batch Job | **Yes** |
| `dell.nodes.kubernetes.resources.Service` | Service | **Yes** |
| `dell.nodes.kubernetes.resources.Ingress` | Ingress | No |
| `dell.nodes.kubernetes.resources.NetworkPolicy` | NetworkPolicy | No |
| `dell.nodes.kubernetes.resources.ConfigMap` | ConfigMap (`data`) | No |
| `dell.nodes.kubernetes.resources.Secret` | Secret (`type`, `data`, `stringData`). `data` is always hidden in logs | No |
| `dell.nodes.kubernetes.resources.ServiceAccount` | ServiceAccount | No |
| `dell.nodes.kubernetes.resources.Role` | Role (`rules`) | No |
| `dell.nodes.kubernetes.resources.ClusterRole` | ClusterRole (`rules`) | No |
| `dell.nodes.kubernetes.resources.RoleBinding` | RoleBinding (`roleRef`, `subjects`) | No |
| `dell.nodes.kubernetes.resources.StorageClass` | StorageClass (`provisioner`, `parameters`) | No |
| `dell.nodes.kubernetes.resources.PersistentVolume` | PersistentVolume: `Bound` or `Available` | **Yes** |
| `dell.nodes.kubernetes.resources.PersistentVolumeClaim` | PersistentVolumeClaim | **Yes** |
| `dell.nodes.kubernetes.resources.CustomResourceDefinition` | CustomResourceDefinition | No |
| `dell.nodes.kubernetes.resources.CustomObject` | An instance of a custom resource. Set `options.group`, `options.version` and `options.plural` | No |
| `dell.nodes.kubernetes.resources.PodSecurityPolicy` | PodSecurityPolicy, for clusters that still serve this API | No |
| `dell.nodes.kubernetes.resources.Node` | Cluster Node object | No |

"Waits for ready" is the default of `validate_resource_status` for that node type. You can override it on any node.

### Other node types

| Node type | What it does | Install | Uninstall |
|---|---|---|---|
| `dell.nodes.kubernetes.resources.FileDefinedResource` | Applies every object in one manifest file. Jinja `template_variables` are rendered first | Creates all objects, waits for ready (default `true`) | Deletes the objects |
| `dell.nodes.kubernetes.resources.MultipleFileDefinedResources` | Applies several manifest files in one node | Creates all objects | Deletes the objects |
| `dell.nodes.kubernetes.resources.CustomBlueprintDefinedResource` | Base type for your own node type, for an API object that has no typed node. You supply `api_mapping` (`create`, `read`, `update`, `delete` entries, each with `api`, `method` and optional `payload`). Only create, delete, `check_status` and `check_drift` are overridden. `poststart`, `update` and `pull` are inherited | Creates the object | Deletes the object |
| `dell.nodes.kubernetes.resources.SharedCluster` | Connects to a cluster exposed by another deployment. Creates a ServiceAccount, a ClusterRoleBinding and a service-account token Secret, and publishes the endpoint, token and CA for other nodes. Derived from the platform type `dell.nodes.SharedResource` and inherits its properties, for example the reference to the deployment that exposes the cluster | Creates the account and token | Deletes the token, account and binding |

The base types `ResourceBase`, `ResourceWithValidateStatus` and `BlueprintDefinedResource` are not meant to be used directly.

In manifest files, the plugin recognises the kinds listed above plus `ClusterRoleBinding`, `MutatingWebhookConfiguration` and `ValidatingWebhookConfiguration`. Custom objects in a file are recognised by the annotations `nativeedge-crd-group`, `nativeedge-crd-plural` and `nativeedge-crd-version`.

### Day-2 workflows

| Workflow | Applies to | Purpose |
|---|---|---|
| `update_resource_definition` | Nodes with `poststart` and `update` | Reads the object, merges `resource_definition_changes` (a dict, for example a new `spec.replicas`) into its definition, and pushes the result. The object is not recreated |
| `refresh_and_store_token` | Deployments that contain a `SharedCluster` node | Refreshes a cluster service-account token in a cluster deployment. In order, it runs `poststart` and `check_drift` on the cluster node, creates a platform secret named `kubernetes_config` from a deployment capability, runs `update` and `poststart` on the service-account node, `delete` and `create` on the token secret node, and `create` on the store node. If `kubernetes_config` already exists, it is not overwritten: the error is only logged and the workflow continues. Parameters name the node IDs to use |

The platform's standard `check_status`, `check_drift`, `update` and `heal` workflows also run the node operations. During `heal`, a missing object is recreated. Full parameters are in [Operations](operations.md).

### Relationships

| Relationship | From → To | Purpose |
|---|---|---|
| `dell.relationships.kubernetes.connected_to_shared_cluster` | Any resource node → `SharedCluster` | The resource uses the shared cluster's endpoint, service-account token and CA instead of its own `client_config` |
| `dell.relationships.depends_on` (generic) | Resource → Namespace, Secret, CRD, … | Orders creation, for example the namespace before the workloads in it |

---

## Inputs at a glance

Every resource node needs a connection to the cluster (`client_config`) and a manifest (`definition`, `file` or `files`). The full property tables are on the [Inputs](inputs.md) page.

| Property | Applies to | Notes |
|---|---|---|
| `client_config.configuration` | All nodes | Choose **one** source: `file_content` (kubeconfig YAML, usually from a secret), `blueprint_file_name` (kubeconfig packaged with the blueprint), `manager_file_path` (kubeconfig on the orchestrator), or `api_options` (`host`, `api_key`, `ssl_ca_cert`, `cert_file`, `key_file`, `verify_ssl`) |
| `client_config.host`, `port`, `token`, `ssl_ca_cert`, `verify_ssl`, `cert_file`, `key_file` | All nodes | Short form without a kubeconfig. `verify_ssl` is `Token` (bearer token) or `TLS` (client certificate and key) |
| `client_config.authentication` | All nodes | Optional cloud login: `gcp_service_account` (JSON key) or `azure_service_account` (Azure credentials plus `resource_group_name` and `cluster_name`) |
| `client_config.configuration.proxy_settings` | All nodes | Platform proxy: `auto_resolve` (default `true`), `target_id`, `oxy_id`, `enable_socks5` (default `false`), `interface_type` (`OOB` default or `INB`), `disable`. `proxies.proxy_url` sets an external proxy without resolution |
| `definition` | Typed nodes | Native manifest. `metadata.namespace` selects the namespace |
| `file.resource_path`, `file.template_variables` / `files` | File-defined nodes | Paths are relative to the blueprint archive |
| `options` | All nodes | `namespace` (default `default`), `grace_period_seconds`, `propagation_policy`. For `CustomObject`: `group`, `version`, `plural` |
| `validate_resource_status` | All resource nodes | Wait for a ready state during poststart. Default depends on the node type |
| `use_external_resource`, `create_if_missing`, `use_if_exists` | All resource nodes | Control adoption of existing objects (see Limitations) |
| `allow_node_redefinition` | All resource nodes | Allow a changed name, kind or number of objects. Default `true` for typed nodes, `false` for file-defined nodes |
| `labels.user`, `labels.system` | All resource nodes | Extra labels. `system: true` (default) adds deployment ID and name labels |
| `sensitive_keys` | All resource nodes | Extra keys to hide in logs |

Read the kubeconfig or token from platform secrets rather than typing it into the blueprint:

```yaml
client_config:
  configuration:
    file_content: { get_secret: k8s_kubeconfig }
```

or, without a kubeconfig:

```yaml
client_config:
  host: { get_input: api_endpoint }       # for example https://k8s.example.com
  port: 6443
  verify_ssl: Token
  token: { get_secret: k8s_token }
  ssl_ca_cert: { get_secret: k8s_ca_cert }
```

## Outputs at a glance

The plugin writes runtime properties that later nodes, outputs and capabilities can read with `get_attribute`. The [Outputs](outputs.md) page lists the runtime properties declared per node type and those found by a static scan of the code. The table below summarises the ones you will use most, including names the code sets through constants.

| Runtime property | Node types | Meaning |
|---|---|---|
| `kubernetes` | All resource nodes | Last API response for the object, for example its `metadata`, `spec` and `status`. For file-defined nodes, a dict keyed by `<file>#<index>`, one entry per object in the file |
| `__perform_task` | All resource nodes | Internal flag that tells the next step whether to create the object or skip it, for example when it is adopted. Not for use in blueprints |
| `__resource_definitions` | All resource nodes | The definitions the plugin has applied. Used to find the objects again on update and delete |
| `__preexisting_resources` | All resource nodes | Objects that existed before install and were adopted (`use_if_exists`). They are not deleted on uninstall |
| `drift_result` | All resource nodes | Undeclared, written by code only during the `update` workflow. A dict keyed by `<Kind>:<name>`. Each value has `resource_id`, `diff_count`, `diff`, `state_drift` and `time` |
| `capabilities` | SharedCluster | Capabilities of the deployment that exposes the cluster. `endpoint` is required |
| `k8s-ip` | SharedCluster | API endpoint of the shared cluster |
| `k8s-service-account-token` | SharedCluster | Decoded service-account token. Treat as a secret. Removed on uninstall |
| `k8s-cacert` | SharedCluster | Cluster CA certificate. Removed on uninstall |
| `service_account_response`, `cluster_role_binding_response`, `secret_response` | SharedCluster | API responses for the ServiceAccount, ClusterRoleBinding and token Secret the node created. `cluster_role_binding_response` is written by code but not declared |

On SharedCluster uninstall, only `k8s-service-account-token` and `k8s-cacert` are removed. The other SharedCluster properties stay on the instance.

Example: expose the stored API object of a Service as a deployment output.

```yaml
outputs:
  app_service_object:
    value: { get_attribute: [app_service, kubernetes] }
```

---

## Limitations and what the plugin does not do

Plan blueprints around these behaviours:

**Scope**
- The plugin manages objects **inside** an existing cluster. It does not create, upgrade or delete the cluster itself.
- It does not render or install Helm charts. Use the [Helm plugin](../helm-plugin/content.md).
- Each typed node manages **one** object. Use a file-defined node to manage several objects together.
- `CustomBlueprintDefinedResource` overrides only create, delete, `check_status` and `check_drift` with `api_mapping`. It inherits `poststart`, `update` and `pull` from `BlueprintDefinedResource`, which do not use `api_mapping`. Test day-2 changes, or reinstall the node.
- Cloud authentication variants cover Google Cloud service accounts and Azure service accounts. For other managed clusters, supply a kubeconfig or token.

**Existing objects and uninstall**
- With the default `use_if_exists: true`, an object that already exists is **adopted** and left in place on uninstall. Set `use_if_exists: false` to make install fail instead.
- With `use_external_resource: true`, the object is expected to exist. If it is missing, create logs a message and skips it instead of failing, and later status checks fail. With `create_if_missing: true` as well, the plugin creates it if it is missing. In both cases, the object is not deleted on uninstall.
- Uninstall of objects the plugin created deletes them. Deleting a Namespace deletes everything in it, including objects created outside the blueprint.
- When a PersistentVolumeClaim is held by the `kubernetes.io/pvc-protection` finalizer, the plugin removes the finalizer so the delete can finish. The data on the volume is subject to the storage class reclaim policy.

**Day-2 changes**
- Kubernetes does not allow renaming an object or moving it to another namespace. If an update changes `metadata.name` or `metadata.namespace`, the drift check fails. Reinstall instead.
- Drift detection ignores fields Kubernetes manages itself: `resourceVersion`, `generation`, `uid`, `selfLink`, `creationTimestamp`, `managedFields`, `finalizers`, `deletionTimestamp`, `deletionGracePeriodSeconds`, `ownerReferences` and `generateName`, in camelCase and snake_case form. Other changes outside the blueprint, such as an extra label or a scaled replica count, are reported.
- If the object was deleted outside the blueprint, `check_drift` reports the whole definition as drift. Run `update` or `heal` to recreate it.
- For a file-defined node, changes passed to `update_resource_definition` must include `kind` and `metadata.name` so the plugin can find the right object in the file.

**Shared clusters and security**
- `SharedCluster` creates a ServiceAccount bound to the **`cluster-admin`** ClusterRole, plus a long-lived token Secret. Every node connected to it has full cluster rights. For least privilege, create a scoped ServiceAccount, Role and RoleBinding with typed nodes, and connect with that token instead.
- The ServiceAccount name is taken from the node instance ID, with underscores replaced by dashes. It is created in `options.namespace`.
- `refresh_and_store_token` expects a cluster deployment with specific node IDs (defaults `eks_cluster`, `new_service_account`, `secret`, `store_token_and_kubeconfig`). Override the parameters to match your blueprint. It creates the platform secret `kubernetes_config`, but does not overwrite an existing one. Delete the old secret first if it must be refreshed.

**Behavioural details**
- With `validate_resource_status: true`, poststart keeps retrying until the object is ready. An object that never becomes ready keeps the install waiting until the operation retries run out.
- A Pod in phase `Failed` fails the install immediately.
- System labels with the deployment ID and name are added to every object unless `labels.system` is `false`. Label values in `labels.user` must be strings.

---

## Prerequisites

- A running Kubernetes cluster whose API server is reachable from the orchestrator over HTTPS, directly or through a platform proxy.
- Credentials stored as platform secrets: a kubeconfig, or a bearer token with the cluster CA certificate, with the RBAC rights for the objects in your blueprint.
- Any container images, storage provisioners (for example a CSI driver) and ingress controllers that your manifests rely on are already available in the cluster.
- For `SharedCluster`, a deployment that exposes the cluster and has an `endpoint` capability.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:kubernetes-plugin?version=>=3.4.3.5,<4.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams, including a combined pattern with the [Helm plugin](../helm-plugin/content.md).
