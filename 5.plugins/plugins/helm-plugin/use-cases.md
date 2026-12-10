---
title: "Helm Plugin: Use Cases"
---

# Helm Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share one cluster connection, defined once with a YAML anchor, and one Helm binary node. The kubeconfig is stored as a platform secret:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:helm-plugin?version=>=1.4.4.0,<2.0.0.0

dsl_definitions:
  cluster: &cluster
    configuration:
      file_content: { get_secret: k8s_kubeconfig }

node_templates:
  helm:
    type: dell.nodes.helm.Binary
    properties:
      installation_source: https://get.helm.sh/helm-v3.19.0-linux-amd64.tar.gz
```

The same `configuration` block is accepted by the [Kubernetes plugin](../kubernetes-plugin/content.md), so one anchor can serve both plugins (see use case 5).

| # | Use case | Main node types |
|---|---|---|
| 1 | [Install a chart from a public repository](#1-install-a-chart-from-a-public-repository) | `Binary`, `Repo`, `Release` |
| 2 | [Install a chart from a private OCI registry](#2-install-a-chart-from-a-private-oci-registry) | `Registry`, `Release` |
| 3 | [Offline install behind a platform proxy](#3-offline-install-behind-a-platform-proxy) | `Binary`, `Release` |
| 4 | [Day-2 upgrade and drift correction](#4-day-2-upgrade-and-drift-correction) | `Repo`, `Release`, workflows |
| 5 | [Database chart with Kubernetes-managed credentials](#5-database-chart-with-kubernetes-managed-credentials) | Kubernetes `Namespace`, `Secret`, `Job` + Helm `Release` |

---

## 1. Install a chart from a public repository

**Goal:** Deploy an observability tool such as Grafana or Prometheus from its public chart repository, with site-specific values. Catalog offers such as Grafana for Kubernetes and Prometheus for Kubernetes follow this shape.

**Flow:**
1. `Binary` downloads Helm and creates a Helm configuration for the deployment.
2. `Repo` adds the chart repository.
3. `Release` installs the chart with a values file from the blueprint and secret values from `set_values`. It waits until the release is `deployed`.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy Grafana]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Helm plugin]
        P --> B[Binary]
        P --> R[Repo grafana]
        P --> RL[Release]
        S[(Secrets)] -.-> O
    end
    U --> O
    R -->|helm repo add| CR[(grafana.github.io<br/>chart repository)]
    RL -->|helm install --wait --atomic| K[Kubernetes API]
    K --> G[monitoring namespace<br/>Grafana pods · service]
```

```yaml
node_templates:
  grafana_repo:
    type: dell.nodes.helm.Repo
    properties:
      resource_config:
        name: grafana
        repo_url: https://grafana.github.io/helm-charts
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm

  grafana:
    type: dell.nodes.helm.Release
    properties:
      client_config: *cluster
      resource_config:
        name: grafana
        chart: grafana/grafana
        values_file: values/grafana.yaml
        set_values:
          - name: adminPassword
            value: { get_secret: grafana_admin_password }
        flags:
          - { name: namespace, value: monitoring }
          - { name: create-namespace }
          - { name: version, value: 8.5.0 }
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm
      - type: dell.relationships.depends_on
        target: grafana_repo
```

**Outputs:** `status_output` (for example `info.status` and the revision in `version`), `install_output` and `kubernetes_status` on the release. `list_output` and `repo_name` on the repository.

**Watch for:**
- Pin the chart with the `version` flag. Without it, each install or update uses the latest chart in the repository.
- `values_file` is relative to the blueprint archive.
- Add `adminPassword` and any other secret values to `sensitive_keys` if they also appear in values files.
- `rollback: true` (default) adds `--atomic`. A failed install is rolled back, so look in the execution log for the Helm error.

---

## 2. Install a chart from a private OCI registry

**Goal:** Install a chart published to a private OCI registry, such as an in-house application chart, using credentials from a platform secret.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy application]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Helm plugin]
        P --> B[Binary]
        P --> RG[Registry login]
        P --> RL[Release]
        S[(Secrets<br/>registry credentials)] -.-> O
    end
    U --> O
    RG -->|helm registry login| REG[(registry.example.com<br/>OCI registry)]
    RL -->|pull oci chart<br/>helm install| K[Kubernetes API]
    REG -.->|chart| RL
```

```yaml
node_templates:
  registry_login:
    type: dell.nodes.helm.Registry
    properties:
      resource_config:
        host: registry.example.com
        flags:
          - { name: username, value: { get_secret: registry_user } }
          - { name: password, value: { get_secret: registry_password } }
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm

  app:
    type: dell.nodes.helm.Release
    properties:
      client_config: *cluster
      resource_config:
        name: orders
        chart: oci://registry.example.com/charts/orders
        flags:
          - { name: version, value: 2.3.1 }
          - { name: namespace, value: orders }
          - { name: create-namespace }
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm
      - type: dell.relationships.depends_on
        target: registry_login
```

**Outputs:** `registry_url` on the registry node. `status_output`, `install_output` and `kubernetes_status` on the release.

**Watch for:**
- The registry login is stored in the Helm configuration of this `Binary` node only. The release must use the same `Binary`.
- If the registry uses a private CA, add the `ca-file` flag, or `insecure` for test registries only.
- Registry drift compares only the host, username and password. Rotating the password secret and running `update` logs in again with the new value.
- Uninstall logs out of the registry.

---

## 3. Offline install behind a platform proxy

**Goal:** Install a chart at a site where the orchestrator has no internet access and the cluster is reached through a platform proxy (OXY).

**Flow:**
1. The Helm archive and the packaged chart (`.tgz`) are shipped inside the blueprint archive.
2. `Binary` installs Helm from the archive and checks its SHA-256 checksum.
3. `Release` installs the packaged chart. The connection goes through the proxy, resolved automatically or by OXY name.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy at edge site]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Helm plugin]
        BA[(Blueprint archive<br/>helm archive · chart .tgz · values)] -.-> P
        P --> B[Binary<br/>checksum verified]
        P --> RL[Release]
    end
    U --> O
    RL -->|HTTP or SOCKS5| X[OXY proxy]
    X --> K[Edge cluster API]
    K --> A[Application pods]
```

```yaml
node_templates:
  helm_offline:
    type: dell.nodes.helm.Binary
    properties:
      installation_source: resources/helm-v3.19.0-linux-amd64.tar.gz
      installation_source_checksum: { get_input: helm_archive_sha256 }

  edge_app:
    type: dell.nodes.helm.Release
    properties:
      client_config:
        configuration:
          file_content: { get_secret: edge_kubeconfig }
          proxy_settings:
            auto_resolve: true          # or set oxy_id / target_id
            enable_socks5: true
            interface_type: OOB
      resource_config:
        name: edge-app
        chart: charts/edge-app-1.4.0.tgz
        values_file: values/edge-site.yaml
        flags:
          - { name: namespace, value: edge-app }
          - { name: create-namespace }
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm_offline
```

**Outputs:** `executable_path` on the binary. `status_output` and `kubernetes_status` on the release.

**Watch for:**
- Keep the version in the archive file name, for example `helm-v3.19.0-…`. Binary drift reads the version from `installation_source`. Without a version, drift is always reported and `update` reinstalls the binary.
- A checksum mismatch fails the install. It is not retried, so check the checksum against the exact archive. Only transient download errors are retried.
- A packaged chart path without `http` or `https` is read from the blueprint archive. Charts referenced as `<repo>/<chart>` still need a reachable repository.
- Set `proxy_settings.disable: true` when the cluster is reachable directly.

---

## 4. Day-2 upgrade and drift correction

**Goal:** Keep a running release current and consistent: refresh the repository index, upgrade to a new chart version, and correct changes made outside the blueprint.

<!-- {% raw %} -->
```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Run day-2 workflow]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Helm plugin]
        W1{{update_repositories}} --> P
        W2{{upgrade_release}} --> P
        D{{check_drift}} -.->|diff| P
        UP{{update}} --> P
    end
    U --> O
    P -->|helm repo update| CR[(Chart repository)]
    P -->|helm upgrade --atomic| K[Kubernetes API]
    P -->|helm status · get values| K
```
<!-- {% endraw %} -->

Run the workflows on the deployment from use case 1:

1. `update_repositories` with `node_instance_id` set to the `grafana_repo` instance. This runs `helm repo update` and writes `repo_list`.
2. `upgrade_release` with `node_instance_id` set to the `grafana` instance and the new chart version:

```yaml
# upgrade_release workflow parameters
chart: grafana/grafana
flags:
  - { name: version, value: 8.6.0 }
  - { name: namespace, value: monitoring }
set_values:
  - { name: replicas, value: '2' }
```

3. `check_drift` compares the values file plus `set_values`, the stored `status_output`, and the chart name and version with the live release. The result is in `diff`.
4. `update` runs `helm upgrade --install` with the values from the blueprint and clears the drift.

**Outputs:** `diff` on each node after `check_drift`. `status_output`, `install_output` and `kubernetes_status` after an upgrade.

**Watch for:**
- `upgrade_release` uses only the parameters you pass. The `values_file` parameter must be a path on the orchestrator file system, not a path in the blueprint archive.
- A later `update` reapplies the blueprint values. If the upgrade should be permanent, change the blueprint too (for example the `version` flag) and run a deployment update.
- If the blueprint sets neither `values_file` nor `set_values`, `update` adds `--reset-values` and returns the release to chart defaults.
- If the release was uninstalled outside the blueprint, `check_drift` records `release: not found` and `update` reinstalls it.

---

## 5. Database chart with Kubernetes-managed credentials

**Goal:** Deploy a database chart, such as MySQL or PostgreSQL for Kubernetes, where the namespace and the database credentials are created by the [Kubernetes plugin](../kubernetes-plugin/content.md), the chart is installed by Helm, and a Kubernetes Job loads the initial schema.

**Flow:**
1. The Kubernetes plugin creates the namespace and a Secret with passwords from platform secrets.
2. The Helm plugin installs the chart and points it at the existing Secret, so no password is passed on the Helm command line.
3. The Kubernetes plugin runs a Job that loads the schema once the release is deployed.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy database]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator]
        KP[Kubernetes plugin]
        HP[Helm plugin]
        S[(Secrets<br/>kubeconfig · DB passwords)] -.-> O
        O --> KP
        O --> HP
    end
    U --> O
    KP -->|1 Namespace + Secret| K[Kubernetes API]
    HP -->|2 helm install<br/>existing secret| K
    KP -->|3 schema Job| K
    K --> DB[(Database<br/>StatefulSet + PVC)]
```

```yaml
imports:
  - dell/types/types.yaml
  - plugin:helm-plugin?version=>=1.4.4.0,<2.0.0.0
  - plugin:kubernetes-plugin?version=>=3.4.3.5,<4.0.0.0

node_templates:
  db_ns:
    type: dell.nodes.kubernetes.resources.Namespace
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Namespace
        metadata: { name: db }

  db_credentials:
    type: dell.nodes.kubernetes.resources.Secret
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Secret
        type: Opaque
        metadata: { name: db-credentials, namespace: db }
        stringData:
          mysql-root-password: { get_secret: db_root_password }
          mysql-password: { get_secret: db_app_password }
    relationships:
      - type: dell.relationships.depends_on
        target: db_ns

  db_repo:
    type: dell.nodes.helm.Repo
    properties:
      resource_config:
        name: dbcharts
        repo_url: https://charts.example.com/databases
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm

  mysql:
    type: dell.nodes.helm.Release
    properties:
      client_config: *cluster
      resource_config:
        name: mysql
        chart: dbcharts/mysql
        set_values:
          - { name: auth.existingSecret, value: db-credentials }
          - { name: auth.database, value: orders }
        flags:
          - { name: namespace, value: db }
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm
      - type: dell.relationships.depends_on
        target: db_repo
      - type: dell.relationships.depends_on
        target: db_credentials

  load_schema:
    type: dell.nodes.kubernetes.resources.Job
    properties:
      client_config: *cluster
      definition:
        apiVersion: batch/v1
        kind: Job
        metadata: { name: load-schema, namespace: db }
        spec:
          backoffLimit: 2
          template:
            spec:
              restartPolicy: Never
              containers:
                - name: schema
                  image: registry.example.com/tools/orders-schema:1.0
                  envFrom:
                    - secretRef: { name: db-credentials }
    relationships:
      - type: dell.relationships.depends_on
        target: mysql
```

**Outputs:** `status_output` and `kubernetes_status` on `mysql`. `kubernetes` on the Kubernetes nodes, including the Job `status`.

**Watch for:**
- Value names such as `auth.existingSecret` and the Secret keys differ between charts. Check the chart's values reference.
- Both plugins use the same `*cluster` anchor, so they target the same cluster with the same credentials.
- Uninstall runs in reverse order: the Job, then the release, then the Secret and the namespace. The database PVCs may outlive `helm uninstall`, depending on the chart. Deleting the namespace removes them.
- For a CSI driver example of the same pattern (namespace and Secret before the chart, StorageClass after it), see the Kubernetes plugin's [use case 7](../kubernetes-plugin/use-cases.md#7-prepare-the-cluster-for-a-helm-chart).
