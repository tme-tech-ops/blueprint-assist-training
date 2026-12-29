---
title: "Helm Plugin"
---

# Helm Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Helm plugin installs and manages Helm charts on Kubernetes clusters from a blueprint. It downloads a Helm 3 binary to the orchestrator, gives each deployment its own Helm configuration, cache and data directories, and runs the Helm CLI against the target cluster. Blueprint nodes add chart repositories, log in to OCI registries and install releases. On day 2 the plugin detects drift, upgrades releases and refreshes repositories. On uninstall each node removes what it created: the release, the repository entry (an external repository is kept), the registry login and the binary.

| Item | Value |
|---|---|
| Package name | `helm-plugin` |
| Version documented | **1.4.4.0** |
| Executor | `central_deployment_agent` (Helm runs on the orchestrator and calls the Kubernetes API remotely) |
| Supported targets | Any Kubernetes cluster with a reachable API server. Helm **3.19.0 or later** is recommended. An older version logs a warning but is not blocked (default download: Helm v3.19.0, linux-amd64) |
| Connection | Kubeconfig (from a secret, the blueprint archive or the orchestrator file system), or API host plus bearer token and CA. Optional platform proxy (HTTP or SOCKS5) |
| Node types | 4 |
| Relationships | 2 |
| Day-2 workflows | 2 |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Helm plugin when the application you want to deploy is **packaged as a Helm chart**:

- Install community or vendor charts, such as Grafana, Prometheus, databases or CSI drivers, from a chart repository.
- Install charts from an OCI registry after logging in with credentials from a platform secret.
- Install a packaged chart (`.tgz`) shipped inside the blueprint archive, for sites without internet access.
- Pass values from a values file in the blueprint and from `set_values`, with secrets resolved at run time.
- Upgrade a release to a new chart version or new values on day 2, with automatic rollback on failure.
- Detect drift in the release values, status and chart version, and in the repository, registry and binary configuration.

To create the namespaces, secrets, storage classes or custom objects around a chart, use the [Kubernetes plugin](../kubernetes-plugin/content.md) in the same blueprint.

---

## How it works

```mermaid
flowchart LR
    U[Operator / Portal] -->|deploy blueprint| O[Dell Automation Platform<br/>Orchestrator]
    S[(Secrets<br/>kubeconfig · repo and<br/>registry credentials)] -.->|get_secret| O
    O -->|runs node<br/>operations| P[Helm plugin<br/>central deployment agent]
    P -->|downloads| B[Helm binary +<br/>per-deployment config]
    R[(Chart repository<br/>or OCI registry)] -->|helm repo add · pull| B
    B -->|helm install · upgrade ·<br/>status · uninstall| X{Proxy?}
    X -->|direct| K[Kubernetes API server]
    X -->|OXY · HTTP / SOCKS5| K
    K --> W[Release resources<br/>Deployments · Services · …]
```

### Node roles

| Node type | Role | Depends on |
|---|---|---|
| `dell.nodes.helm.Binary` | Installs the Helm executable for this deployment and creates its `HELM_CACHE_HOME`, `HELM_CONFIG_HOME` and `HELM_DATA_HOME` directories | Nothing |
| `dell.nodes.helm.Repo` | Adds a chart repository (`helm repo add`) to that Helm configuration | A `Binary`, through `run_on_host` |
| `dell.nodes.helm.Registry` | Logs in to an OCI registry (`helm registry login`) | A `Binary`, through `run_on_host` |
| `dell.nodes.helm.Release` | Installs a chart into a cluster (`helm install`, or `helm upgrade --install`) | A `Binary`, through `run_on_host`. Usually also a `Repo` or `Registry` |

The `run_on_host` relationship copies the executable path and the three Helm directories from the `Binary` node to the dependent node. Every `Repo`, `Registry` and `Release` node needs it. Repositories and registry logins are visible only to nodes that use the **same** `Binary` node.

### Release lifecycle

1. **start**: runs `helm install <name> <chart> --wait --output=json`. With `rollback: true` (default) the plugin adds `--atomic`, so a failed install is rolled back. With `use_if_exists: true` it runs `helm upgrade --install` instead. Then it stores `install_output`, the `helm status` result (`status_output`) and the state of every Kubernetes resource in the release (`kubernetes_status`).
2. **poststart / check_status**: runs `helm status` and expects `deployed`, then checks the release resources. During `install`, errors from the resource check are ignored. During `update`, a `release: not found` result skips the check so the update step can reinstall the release. During `heal`, resource errors on the first attempt trigger a `helm upgrade` and a retry.
3. **check_drift** (day 2): compares the expected values (values file plus `set_values`), the stored status and the chart name and version with `helm status`, `helm get values` and the chart labels on the cluster. The result is stored in `diff`.
4. **update**: runs `helm upgrade --install`, which also reinstalls a release deleted outside the blueprint. If neither `values_file` nor `set_values` is set, it adds `--reset-values` so values set outside the blueprint are cleared.
5. **delete**: runs `helm uninstall --wait`. With `use_if_exists: true` the plugin adds `--ignore-not-found`.

```mermaid
flowchart LR
    subgraph install
        A[Binary: download] --> B[Repo / Registry:<br/>add or login] --> C[Release: install --wait --atomic] --> D[status = deployed]
    end
    subgraph day2 [day 2]
        E[check_drift] -->|diff| F[update:<br/>upgrade --install]
        G[upgrade_release] --> F
        H[update_repositories]
    end
    subgraph uninstall
        I[helm uninstall] --> J[repo remove ·<br/>registry logout] --> K[remove binary]
    end
    D --> E
    F --> I
```

---

## Capabilities

### Node types

| Node type | Install | Day 2 | Uninstall |
|---|---|---|---|
| `dell.nodes.helm.Binary` | Downloads `installation_source` (a file source, see [Binary download source](#binary-download-source)), verifies the checksum if one is set (a mismatch fails the install and is not retried), installs to the deployment directory or `helm_config.executable_path`. `use_existing_resource: true` uses a binary already at that path | `check_drift` compares the version in the `installation_source` URL (or Git `path` or `ref`) with `helm version`. If no version can be read, drift is always reported and `update` reinstalls the binary. `update` reinstalls the expected version, keeping a backup until the new binary is verified. With `use_existing_resource: true`, `update` does nothing | Removes the binary (unless existing) and the Helm directories |
| `dell.nodes.helm.Repo` | `helm repo add` with `resource_config.flags` | `check_drift` compares `name`, `repo_url` and credential or TLS flags with `repositories.yaml`. `update` runs `helm repo add --force-update`, removing the old entry if the name changed. `helm.update_repo` runs `helm repo update` | `helm repo remove`, skipped for `use_external_resource: true` |
| `dell.nodes.helm.Registry` | `helm registry login <host>` with `username` and `password` flags | `check_drift` compares host and credentials with the Helm registry `config.json`. `update` logs out of the old host and logs in again | `helm registry logout` |
| `dell.nodes.helm.Release` | `helm install` or `helm upgrade --install` (see Release lifecycle) | `check_drift`, `update`, and the `helm.upgrade_release`, `helm.pull` and `helm.push` operations | `helm uninstall` |

Passwords are compared as salted hashes during repository and registry drift checks, so no clear-text credential is stored or logged.

### Operations in the `helm` interface

| Operation | Node type | Purpose |
|---|---|---|
| `helm.upgrade_release` | Release | `helm upgrade` with a new `chart`, `values_file`, `set_values` or `flags`. Refreshes `install_output`, `status_output` and `kubernetes_status` |
| `helm.pull` | Release | `helm pull` of a chart, with pull flags such as `version`, `untar` or `destination` |
| `helm.push` | Release | `helm push` of a packaged chart to a registry |
| `helm.update_repo` | Repo | `helm repo update`. Writes `repo_list` |

### Day-2 workflows

| Workflow | Runs | Purpose |
|---|---|---|
| `upgrade_release` | `helm.upgrade_release` on the selected Release instances | Upgrade a release to a new chart version or new values. `chart` is required |
| `update_repositories` | `helm.update_repo` on the selected Repo instances | Refresh the chart index before an upgrade |

The platform's standard `check_status`, `check_drift`, `update` and `heal` workflows also run the node operations. During `heal`, a missing binary is reinstalled and an unhealthy release is upgraded in place. Full parameters are in [Operations](operations.md).

### Relationships

| Relationship | From → To | Purpose |
|---|---|---|
| `dell.relationships.helm.run_on_host` | Repo / Registry / Release → Binary | **Required.** Copies `executable_path`, `HELM_CACHE_HOME`, `HELM_CONFIG_HOME` and `HELM_DATA_HOME` to the source node |
| `dell.relationships.helm.connected_to_shared_cluster` | Release → shared cluster node | Declarative only. It has no operations and the plugin does not read it. The Release still needs its own `client_config` |
| `dell.relationships.depends_on` (generic) | Release → Repo, Registry, or Kubernetes plugin nodes | Orders installation, for example the repository and namespace before the release |

---

## Inputs at a glance

The full property tables are on the [Inputs](inputs.md) page.

| Property | Applies to | Notes |
|---|---|---|
| `client_config.configuration` | Release (**required**) | Choose one source: `file_content` (kubeconfig YAML or dict, usually from a secret), `blueprint_file_name`, `manager_file_path`, or `api_options` (`host`, `api_key`, `ssl_ca_cert`, `verify_ssl`). A kubeconfig is recommended. `api_key` overrides kubeconfig credentials |
| `client_config.configuration.proxy_settings` / `proxies` | Release | Platform proxy: `auto_resolve` (default `true`), `target_id`, `oxy_id`, `enable_socks5` (default `false`), `interface_type` (`OOB` default or `INB`), `disable`. `proxies.proxy_url` sets an external proxy |
| `client_config.authentication` | Release | Optional cloud login: `gcp_service_account`, or `aws_access_key_id`, `aws_secret_access_key`, `aws_default_region` |
| `resource_config.name`, `chart` | Release (**required**) | Release name, and the chart as `<repo>/<chart>`, an `oci://` reference, an `http(s)` URL to a packaged chart, or a `.tgz` path inside the blueprint |
| `resource_config.values_file`, `set_values` | Release | Values file relative to the blueprint (or an absolute path on the orchestrator). `set_values` is a list of `name` / `value` pairs, equal to `--set`. Values can use `get_secret` |
| `resource_config.flags` | Release, Repo, Registry | List of `{name, value}` items, for example `{name: namespace, value: monitoring}`, `{name: version, value: 1.2.3}`, `{name: create-namespace}`. Boolean flags omit `value` |
| `resource_config.environment_variables` | Release | Extra environment variables for the Helm process, for example `HTTPS_PROXY`. Repo and Registry accept the property but ignore it |
| `rollback` | Release | Add `--atomic` to install and upgrade. Default `true` |
| `use_if_exists` | Release | Use `helm upgrade --install` so an existing release is taken over. Default `false` |
| `raise_on_check_status_fail` | Release | Let errors from the resource status check fail the operation. Default `false` |
| `max_sleep_time` | All | Time limit in seconds passed to Helm calls. Default `900` for Release, `300` for the others. On Binary it is kept only for backward compatibility: downloads use the file source `limits.timeout` and SDK retries instead |
| `resource_config.name`, `repo_url` | Repo (**required**) | Repository name used in chart references, and its URL |
| `resource_config.host` | Registry | Registry host, for example `registry.example.com` |
| `installation_source`, `installation_source_checksum`, `use_existing_resource`, `helm_config.executable_path` | Binary | Source of the Helm archive: a file source dict, a URL or blueprint archive path string, or the legacy dict (see [Binary download source](#binary-download-source)). `installation_source_checksum` is a SHA-256 value merged into the file source checksum. Use a binary already installed |
| `sensitive_keys` | Release | Extra keys to hide in logs |

Read the kubeconfig and credentials from platform secrets:

```yaml
client_config:
  configuration:
    file_content: { get_secret: k8s_kubeconfig }
```

### Binary download source

Since 1.4.4.0, `installation_source` uses the Dell Automation Platform file source types (`dell.datatypes.FileSource`):

- **Forms:** `Https`, `Http`, `Ftps`, `Ftp`, `Sftp`, `Scp`, `Smb`, `S3` and `Git`. The `url` scheme selects the type. A file in the blueprint archive uses `file:///` plus its path relative to the blueprint root.
- **Common keys:** `url`, an optional `checksum` (`algorithm` is `sha256` by default, or `md5`, `sha384`, `sha512`, plus `value`), and optional `limits` (`timeout` in seconds, default 300, and `max_size` in MiB, default 100). Credentials go in `auth`, not in the URL.
- **String shorthand:** a URL, a URL with credentials, or a blueprint archive path still works. A path without `://` is read from the blueprint archive.
- **Legacy dict:** `url`, `user`, `password`, `verify` is still accepted. `user` and `password` must be set together and need an `http` or `https` URL. `verify: false` on an `https` URL maps to `allow_insecure: true` and logs a warning. It is ignored for other schemes. Do not mix legacy keys with file source keys.
- **Checksum merge:** `installation_source_checksum` is added as a SHA-256 checksum. If the file source already has a checksum, both must be SHA-256 with the same value, or the install fails with `installation_source checksums conflict`.
- **Retries:** the SDK retries transient download errors. A checksum mismatch is not retried and fails the install.

```yaml
helm:
  type: dell.nodes.helm.Binary
  properties:
    installation_source:
      url: https://mirror.example.com/helm/helm-v3.19.0-linux-amd64.tar.gz
      checksum:
        algorithm: sha256
        value: { get_input: helm_archive_sha256 }
```

## Outputs at a glance

The plugin writes runtime properties that later nodes, outputs and capabilities can read with `get_attribute`. The [Outputs](outputs.md) page lists the runtime properties declared per node type and those found by a static scan of the code. The table below summarises the ones you will use most.

| Runtime property | Node types | Meaning |
|---|---|---|
| `executable_path` | All | Helm binary used by the node |
| `HELM_CACHE_HOME`, `HELM_CONFIG_HOME`, `HELM_DATA_HOME` | All | Per-deployment Helm directories, copied by `run_on_host` |
| `install_output` | Release | JSON output of the last `helm install` or `helm upgrade` |
| `status_output` | Release | JSON output of `helm status`: release `info.status`, revision, chart, manifest |
| `kubernetes_status` | Release | Kubernetes API state of every resource the release created |
| `diff` | All | Drift report from `check_drift` (`diff_count`, `diff`, `time`), or empty when there is no drift |
| `list_output` | Repo | `helm repo list` after add or update. Also declared on Release, but never written there |
| `repo_name` | Repo | Name of the registered repository |
| `repo_list` | Repo | `helm repo list` after `helm.update_repo` |
| `registry_url` | Registry | Host of the registry the node is logged in to |

The Release also writes `aws_cli_venv` (internal) when the kubeconfig uses the AWS CLI for authentication.

Example: expose the release status and revision as deployment outputs.

```yaml
outputs:
  release_status:
    value: { get_attribute: [app_release, status_output, info, status] }
  release_revision:
    value: { get_attribute: [app_release, status_output, version] }
```

---

## Limitations and what the plugin does not do

Plan blueprints around these behaviours:

**Scope**
- The plugin installs charts into an existing cluster. It does not create the cluster.
- It manages Helm releases, not individual Kubernetes objects. To create the namespaces, secrets or storage classes a chart needs, use the [Kubernetes plugin](../kubernetes-plugin/content.md), or the chart's own options such as the `create-namespace` flag.
- Helm runs on the orchestrator. The orchestrator must reach the chart repository or registry, and the cluster API.
- Helm 3.19.0 or later is recommended. An older version in `installation_source` logs a warning but is still installed.
- The default `installation_source` is a linux-amd64 archive from `get.helm.sh`. For sites without internet access, host the archive on a local mirror or ship it in the blueprint archive.

**Connection and flags**
- Every `Repo`, `Registry` and `Release` node must have a `run_on_host` relationship to a `Binary` node, or the operation fails.
- The connection must be a kubeconfig, or an API host plus token. A token without a CA certificate logs an error, and authentication may fail.
- Do not pass `kubeconfig`, `kube-token` or `kube-apiserver` in `flags`. The plugin sets them from `client_config` and rejects these flags.
- When the connection has no kubeconfig and no `namespace` flag, the release goes into the `default` namespace.
- Install-only flags such as `create-namespace` or `username` are removed from `helm uninstall`. The `version` flag is also dropped on uninstall.

**Existing releases and uninstall**
- Use `use_if_exists: true` to take over an existing release. The release is then upgraded in place, and uninstall uses `--ignore-not-found`. Uninstall still removes the release.
- The Release operations do not check `use_external_resource`. Setting it on a Release does not protect the release from being upgraded or uninstalled.
- On `Repo`, `use_external_resource: true` requires that the repository is already configured for that Helm binary, and uninstall leaves it in place.
- Uninstall runs `helm uninstall`, which removes the resources Helm created for the release. Objects created by the Kubernetes plugin or by hand around the release are not touched.
- With `rollback: true`, a failed install or upgrade is rolled back by Helm. Set `rollback: false` to keep the failed state for debugging.

**Day-2 behaviour**
- On `update`, the release is upgraded with the values in the blueprint. If the blueprint sets no values at all, `--reset-values` returns the release to the chart defaults and discards values set outside the blueprint.
- The `values_file` input of the `upgrade_release` workflow must be a path on the orchestrator file system. A values file in the blueprint is read only from `resource_config.values_file`.
- Chart drift is compared only when the chart name and version can be read both from the repository and from the release labels. Otherwise the plugin skips the chart comparison and logs a warning.
- `Binary` drift compares only the version number in the `installation_source` URL (or Git `path` or `ref`). If no version can be read, drift is reported against an unknown version and `update` reinstalls the binary. The check is skipped only when `installation_source` is empty. With `use_existing_resource: true`, `update` does nothing.
- `Repo` and `Registry` drift compare only the settings Helm stores: name and URL, CA, certificate and key files, credentials and TLS options for repositories, and username and password for registries. Docker Hub host aliases are treated as one host.

---

## Prerequisites

- A Kubernetes cluster whose API server is reachable from the orchestrator over HTTPS, directly or through a platform proxy.
- A kubeconfig, or an API token with the cluster CA, stored as a platform secret, with the RBAC rights the chart needs. Many charts create cluster-scoped objects such as CRDs and ClusterRoles.
- Network access from the orchestrator to the Helm download location, and to the chart repository or OCI registry.
- Repository or registry credentials stored as platform secrets, if the source is private.
- Any namespaces, secrets or storage the chart expects but does not create.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:helm-plugin?version=>=1.4.4.0,<2.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams, including a combined pattern with the [Kubernetes plugin](../kubernetes-plugin/content.md).
