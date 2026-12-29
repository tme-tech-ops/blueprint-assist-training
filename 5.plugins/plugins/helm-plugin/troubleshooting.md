---
title: "Helm Plugin: Troubleshooting"
---

# Helm Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The plugin records the Helm output and the cluster state on the node instance. Check these runtime properties in the deployment before reading logs:

| Runtime property | Node types | Tells you |
|---|---|---|
| `status_output` | Release | `helm status` JSON. `info.status` should be `deployed`. `info.description` often contains the Helm error |
| `install_output` | Release | Output of the last `helm install` or `helm upgrade` |
| `kubernetes_status` | Release | State of each Kubernetes resource in the release |
| `diff` | All | Drift found by `check_drift`. A `{"Error": …}` entry means Helm could not read the release, for example `release: not found` |
| `executable_path`, `HELM_CONFIG_HOME`, `HELM_CACHE_HOME`, `HELM_DATA_HOME` | All | Which Helm binary and configuration the node used. Empty values mean the `run_on_host` relationship is missing |
| `list_output`, `repo_name`, `repo_list` | Repo | Repositories configured for this Helm binary |
| `registry_url` | Registry | Registry host the node is logged in to |

The execution log shows the connection details used (host, CA file, proxy) with the token masked, and the expected and actual configuration for drift checks with passwords obfuscated. Add keys to `sensitive_keys` to mask more values.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| `must have helm env variables … use run_on_host relationship` | The Repo, Registry or Release node has no `run_on_host` relationship to a `Binary` node | Add `dell.relationships.helm.run_on_host` with the `Binary` node as target |
| `Helm executable not found at …, cant use existing binary!` | `use_existing_resource: true`, but no Helm binary at `helm_config.executable_path` or in the deployment directory | Install Helm at that path, or set `use_existing_resource: false` so the plugin downloads it |
| Binary download fails, or the install fails on a checksum mismatch | Orchestrator cannot reach `get.helm.sh`, or the checksum is for another archive. A mismatch is not retried | Host the archive on a reachable mirror or in the blueprint archive. Use the checksum of the exact file |
| `installation_source checksums conflict` | `installation_source_checksum` and the `checksum` inside `installation_source` differ, or the inner checksum is not SHA-256 | Set the checksum in one place only |
| `legacy installation_source cannot contain FileSource keys` or `requires both user and password` | The `installation_source` dict mixes legacy keys (`user`, `password`, `verify`) with file source keys, or sets only one of `user` and `password` | Use either the legacy form or the file source form with `auth` |
| Warning `Unsupported helm_installation_source version` | `installation_source` points to a Helm release older than 3.19.0 | Use Helm 3.19.0 or later |
| `Must provide kubeconfig file path or token, apiserver and ca_file` | `client_config` has neither a kubeconfig nor a host plus token | Set `configuration.file_content` from a secret, or `api_options.host` and `api_key` with `ssl_ca_cert` |
| `Please do not pass … under "flags" property` | `kubeconfig`, `kube-token` or `kube-apiserver` was given as a flag | Remove the flag. The plugin sets these from `client_config` |
| Connection, TLS or timeout error from Helm | Cluster API not reachable, wrong CA, or proxy not resolved | Check `proxy_settings` (`auto_resolve`, `target_id`, `oxy_id`, `enable_socks5`, `interface_type`). Supply the CA in the kubeconfig or `api_options.ssl_ca_cert` |
| `helm repo add` fails | Wrong URL, private repository without credentials, or untrusted CA | Add `username`, `password` (from a secret) and `pass-credentials`, or `ca-file`. Use `insecure-skip-tls-verify` only for tests |
| `cant find repository … on helm client!` | `use_external_resource: true` on a Repo, but the repository is not configured for that binary | Set `use_external_resource: false`, or configure the repository first |
| Install fails with `chart not found` | Repository not added yet, wrong `<repo>/<chart>` name, or chart version missing | Add `depends_on` from the Release to the Repo. Run `update_repositories`. Check the `version` flag |
| Install fails and nothing is left in the cluster | `rollback: true` added `--atomic`, so Helm rolled the release back | Read the Helm error in the execution log. Set `rollback: false` temporarily to keep the failed resources for inspection |
| Install times out | Pods do not become ready within the limit, for example image pull or storage problems | Fix the cause in the cluster. Raise `max_sleep_time` (default 900 s for Release) for slow charts |
| `Unexpected Helm Status. Expected "deployed"` | The release is `failed`, `pending-install` or `pending-upgrade` | Check `status_output.info`. Resolve the stuck operation in the cluster, then run `update` |
| `cannot re-use a name that is still in use` | A release with that name already exists in the namespace | Set `use_if_exists: true` to take it over with `helm upgrade --install`, or choose another release name |
| Release installed in `default` instead of the intended namespace | No `namespace` flag and no namespace in the kubeconfig context | Add `{name: namespace, value: <ns>}` to `resource_config.flags` |
| Values file not found | `values_file` is not in the blueprint archive, or the `upgrade_release` parameter points to a path that is not on the orchestrator | Package the file with the blueprint for `resource_config.values_file`. Use an orchestrator path for the workflow parameter |
| `update` removed custom values | The blueprint has no `values_file` and no `set_values`, so `--reset-values` was added | Put the values you want to keep into the blueprint |
| Chart drift is never reported | Chart name or version could not be read from the repository or the release labels | Check the log for `Skipping chart comparison`. Make sure the repository is reachable and the chart sets the `helm.sh/chart` label |
| Registry login works but drift is always reported | A Docker Hub alias or a different host spelling was used | Use one host name consistently. Docker Hub aliases are normalised automatically |

## Rolling back

- **Failed install or upgrade:** with `rollback: true` (default), Helm rolls back automatically because of `--atomic`.
- **Successful upgrade you want to undo:** run `upgrade_release` again with the previous chart version and values, or run a deployment `update` with the blueprint values.
- **Changes outside the blueprint:** run `check_drift`, then `update` to return the release, repository, registry or binary to the blueprint state.
- **Uninstall** runs `helm uninstall`, `helm repo remove` (skipped for external repositories), `helm registry logout`, and removes the binary and the deployment's Helm directories. Objects created by the [Kubernetes plugin](../kubernetes-plugin/troubleshooting.md) around the release are handled by that plugin.
