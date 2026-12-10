---
title: "Kubernetes Plugin: Troubleshooting"
---

# Kubernetes Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The plugin stores what it created and what it read back on the node instance. Check these runtime properties in the deployment before reading logs:

| Runtime property | Node types | Tells you |
|---|---|---|
| `kubernetes` | All resource nodes | The last API object the plugin read, including `status`. For file-defined nodes, one entry per `<file>#<index>` |
| `__resource_definitions` | All resource nodes | The definitions the plugin applied and will delete on uninstall |
| `__preexisting_resources` | All resource nodes | Objects adopted at install that uninstall leaves in place |
| `drift_result` | All resource nodes | Drift report from the last `update` workflow. Undeclared, and not written by `check_drift` alone. A dict keyed by `<Kind>:<name>`. Each value has `resource_id`, `diff_count`, `diff`, `state_drift` and `time` |
| `k8s-ip`, `k8s-cacert`, `capabilities` | SharedCluster | Endpoint and CA the connected nodes use, and the capabilities read from the cluster deployment |
| `service_account_response`, `cluster_role_binding_response`, `secret_response` | SharedCluster | Whether the ServiceAccount, binding and token Secret were created |

The execution log also shows the status the plugin saw at each retry, and a drift summary with `[ADDED]` and `[REMOVED]` lines after `check_drift`. Secret `data`, tokens and anything in `sensitive_keys` are masked in the logs.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| `Cannot initialize Kubernetes API - no suitable configuration variant found` | `client_config.configuration` is empty or the chosen source is unusable, for example a `blueprint_file_name` that is not in the archive or a `manager_file_path` that does not exist | Set exactly one source. For secrets, use `file_content: { get_secret: <name> }` and check the secret contains a complete kubeconfig |
| Connection, TLS or timeout error on the first operation | API server not reachable from the orchestrator, wrong endpoint, or CA not trusted | Check routing and `proxy_settings` (`auto_resolve`, `target_id`, `oxy_id`, `enable_socks5`, `interface_type`). Supply the cluster CA in the kubeconfig or `ssl_ca_cert` |
| `refresh_and_store_token` did not update the `kubernetes_config` secret | The secret already existed. The workflow does not overwrite it and only logs the error | Delete the `kubernetes_config` secret, then run the workflow again |
| `401` or `403` from the API | Expired token, wrong secret, or the account lacks RBAC rights for that kind or namespace | Refresh the secret. Grant the needed Role or ClusterRole. For shared clusters, run `refresh_and_store_token` in the cluster deployment |
| Install fails with `a resource with this name already exists in the cluster and use_if_exists is set to false` | An object with the same kind, name and namespace exists | Set `use_if_exists: true` to adopt it, `use_external_resource: true` to treat it as external, or choose a unique name |
| Install succeeds but the object was not created or changed | The object already existed and was adopted (`use_if_exists: true`, the default), or `use_external_resource: true` with no `create_if_missing` | Check `__preexisting_resources` and the log line `exists as expected. Not executing operation` |
| `was expected to exist (use_external_resource=True) but was not found` | `use_external_resource: true` and the object is missing. Create only logged this and skipped the object | Create the object first, set `create_if_missing: true`, or set `use_external_resource: false` |
| Install keeps retrying in poststart | `validate_resource_status` is `true` and the object does not reach a ready state, for example pods cannot pull the image, a claim has no provisioner, or a `LoadBalancer` Service gets no address | Inspect `kubernetes.status` and the cluster events. Fix the cause, or set `validate_resource_status: false` for objects you do not need to wait for |
| Pod install fails with `Status is Failed` | The container exited with an error | Check the pod logs in the cluster, fix the image or command, and reinstall |
| `NE not find API mapping for <Kind>` | The kind is not supported in a file, or a custom object lacks its group, version and plural | Use a supported kind, add the `nativeedge-crd-group`, `nativeedge-crd-plural` and `nativeedge-crd-version` annotations, or use `CustomObject` with `options` |
| `Name mismatch found` or `Namespace change detected` during update | The update renames the object or moves it to another namespace | Kubernetes does not allow this. Restore the original name and namespace, or uninstall and reinstall |
| `check_drift` reports the whole definition as drift | The object was deleted outside the blueprint | Run `update` or `heal` to recreate it |
| `check_drift` reports drift you did not make | Another controller or user changed labels, annotations, replicas or other fields | Decide whether to keep the change (update the blueprint) or overwrite it with `update` |
| `update_resource_definition` changed nothing on a file-defined node | `resource_definition_changes` did not include `kind` and `metadata.name`. The log suggests the correct form | Add `kind` and `metadata.name` of the target object |
| Uninstall hangs on a PersistentVolumeClaim | A pod still uses the claim, or another finalizer blocks deletion | Delete or scale down the pods using the claim. The plugin removes only the `pvc-protection` finalizer |
| Shared cluster install fails | The referenced deployment has no `endpoint` capability, or the connection lacks rights to create a ClusterRoleBinding | Check the cluster deployment's capabilities. Use credentials that can create cluster-scoped RBAC |
| `An invalid label value was provided` | A value in `labels.user` is not a string | Quote numbers and booleans, for example `'true'` |

## Rolling back

- **Objects the plugin created** are deleted on uninstall. The operation retries until the API reports them gone.
- **Adopted or external objects** (`use_if_exists`, `use_external_resource`, `create_if_missing`) are never deleted by uninstall.
- **Changes made by `update` or `update_resource_definition`** are not undone automatically. To roll back, revert the blueprint or pass the previous values to `update_resource_definition`, then run it again.
- **SharedCluster** uninstall deletes only the ServiceAccount, ClusterRoleBinding and token Secret it created, and removes `k8s-service-account-token` and `k8s-cacert` from the instance. The cluster and the deployment that exposes it are not affected.
- For chart-based applications installed alongside, see the [Helm plugin troubleshooting](../helm-plugin/troubleshooting.md).
