---
title: "Plugins SDK: Kubernetes (plugins_kube_sdk)"
---

# Kubernetes SDK (`plugins_kube_sdk`)

> **Back to:** [Plugins SDK overview](content.md) · [Core SDK](core.md)

| Item | Value |
|---|---|
| Distribution | `plugins_kube_sdk_py313` |
| Version documented | **1.0.0.2** |
| Requires | `plugins_sdk_py313`, `kubernetes`, `pyyaml>=6.0.1`, `requests`, `urllib3[socks]>=2.7.0` |

The Kubernetes SDK answers three questions for a plugin: **how do I connect** (kubeconfig, token, certificates, proxy, shared cluster), **which API class do I call** for a manifest, and **is the resource ready**. The [Kubernetes](../../kubernetes-plugin/content.md) and [Helm](../../helm-plugin/content.md) plugins are built on it.

| Module | Purpose |
|---|---|
| `connection.decorators` | `with_kubernetes_connection_details`, which resolves the connection and hands your function a ready API client |
| `connection.configuration` | Kubeconfig sources |
| `connection.authentication` | Bearer-token sources |
| `connection.utils` | Client-config defaults, host, certificate and proxy resolution |
| `client_resolver` | Map a manifest `apiVersion` and `kind` to a Kubernetes client class and read function |
| `state` | Readiness checks per resource kind |
| `exceptions` | `NativeEdgeKubernetesSDKException`, raised when no kubeconfig or token source can be used |

---

## Connecting

Wrap your operation function with the decorator and call it with keyword arguments:

```python
from plugins_kube_sdk.connection.decorators import with_kubernetes_connection_details
from plugins_kube_sdk.client_resolver import get_kubernetes_api

@with_kubernetes_connection_details
def list_namespaces(**kwargs):
    api = get_kubernetes_api('v1')(kwargs['api_client'])
    return api.list_namespace()

list_namespaces(ctx=ctx)
```

The decorated function receives these keyword arguments: `api_client` (a configured client, **use this**), plus `kubeconfig`, `ca_file`, `token`, `host`, `proxy_url`, `no_proxy`, `proxy_headers`, `verify_ssl`, `key_file` and `cert_file`. A `client_config` keyword argument is only a default, used when the node has no `client_config` property. The decorator accepts keyword arguments only.

### Where the settings come from

The decorator reads `client_config` from the node properties. Secret references in it are resolved first. It then gathers the connection details from these sources:

1. **Shared cluster.** When the node has a relationship to a cluster node, the host, service-account token and CA certificate are read from that node's runtime properties.
2. **Token.** A bearer token from `client_config.authentication`, or from the shared cluster.
3. **Kubeconfig.** The first usable source in `client_config.configuration`, tried in this order:

| Key under `configuration` | Source |
|---|---|
| `blueprint_file_name` | A kubeconfig file packaged with the blueprint |
| `manager_file_path` | A file path on the orchestrator worker |
| `file_content` | Kubeconfig as YAML text or a dict |
| `api_options` | Connection options: `host`, `api_key`, `ssl_ca_cert`, `cert_file`, `key_file`, `verify_ssl`, `debug`. Certificates given as text are written to temporary files |

4. **Host.** Taken from `client_config.host`, then `api_options.host`, then the first cluster `server` in a `file_content` kubeconfig, then the shared cluster. Set `host` or `api_options.host` explicitly when you pass `file_content`. Reading the host from the kubeconfig is only a fallback, and it expects `file_content` as YAML text.

### Proxies and secure access

| Setting | Behaviour |
|---|---|
| `configuration.proxies` with `proxy_url`, `no_proxy`, `proxy_headers` | Use the given proxy. SSL verification is turned off |
| `configuration.proxy_settings` | Older form. Used only when `proxies` is not set, and logs a deprecation warning. Ignored when `enable_socks5` is true |
| Neither | The SDK asks the platform's connectivity service for an internal proxy through `resolve_internal_proxy`, using the deployment's target |
| Platform-managed node types | `proxy_settings` defaults to `disable: true` |

For a SOCKS5 proxy the SDK replaces the client's connection pool with a SOCKS-capable one and carries over the client certificate, CA certificate and proxy headers. This is why `urllib3[socks]` is required.

Setting `api_options` and the platform's own connection parameters together is an error. They are mutually exclusive.

### Temporary files

Kubeconfig and CA files created during a connection are deleted if the wrapped function raises, unless `client_config.debug` is true or the instance uses a debug node. Use that to keep them for inspection.



---

## Resolving API classes

| Function | Purpose |
|---|---|
| `generate_api_name(api_version)` | Client class name for a manifest `apiVersion`: `v1` becomes `CoreV1Api`, `apps/v1` becomes `AppsV1Api`, `rbac.authorization.k8s.io/v1` becomes `RbacAuthorizationV1Api` |
| `get_kubernetes_api(api_version, client=None)` | The class from the Kubernetes client library, or `None` if it does not exist |
| `get_read_function_name(kind)` | Read method for a kind, such as `read_namespaced_deployment`. Cluster-scoped roles and role bindings map to the `role` and `role_binding` read functions, and CSI drivers to `read_csi_driver` |
| `get_callable(name, initialized_api)` | Look up a method by name on an API object |

---

## Readiness checks

`state.resources.Resource(resource, raise_on_check_status_fail=False)` wraps an API response. `check_status()` returns `True` when the kind-specific rule is met. A rule that is not yet met raises a **retry** so the operation runs again. A rule that can never be met raises a **failure**.

| Kind | Ready when | Not ready |
|---|---|---|
| Pod | Phase is `Running` or `Succeeded` | `Pending` or `Unknown`: retry. `Failed`: fail |
| Job | No active and no failed pods | Active pods: retry. Failed pods: fail |
| Deployment | No unavailable replicas | Retry |
| ReplicaSet, ReplicationController | Ready replicas equal replicas | Retry |
| DaemonSet | No unavailable pods | Retry |
| StatefulSet | At least one ready replica | Retry |
| Service, Ingress | Not a load balancer, or the load balancer has an ingress address | Retry |
| PersistentVolumeClaim | Phase is `Pending`, `Available` or `Bound` | Retry |
| PersistentVolume | Phase is `Bound` or `Available` | Retry |
| Any other kind | Always ready | n/a |

Checking happens only when status validation is on. When it is off, `ready()` logs the status and does not wait. Plugins expose this as the `validate_resource_status` node property.

---

## Limitations

- With a proxy, TLS verification is disabled.
- The StatefulSet rule accepts a single ready replica, not the full replica count.
- Readiness is by kind. Custom resources are always treated as ready.
