---
title: "Kubernetes Plugin: Use Cases"
---

# Kubernetes Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share one cluster connection, defined once with a YAML anchor. Nodes connected to a `SharedCluster` (use case 6) omit `client_config`. The kubeconfig is stored as a platform secret:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:kubernetes-plugin?version=>=3.4.3.5,<4.0.0.0

dsl_definitions:
  cluster: &cluster
    configuration:
      file_content: { get_secret: k8s_kubeconfig }
```

The same `configuration` block is accepted by the [Helm plugin](../helm-plugin/content.md), so one anchor can serve both plugins (see use case 7).

| # | Use case | Main node types |
|---|---|---|
| 1 | [Deploy an application from inline manifests](#1-deploy-an-application-from-inline-manifests) | `Namespace`, `ConfigMap`, `Secret`, `Deployment`, `Service` |
| 2 | [Apply vendor manifest files](#2-apply-vendor-manifest-files) | `FileDefinedResource`, `MultipleFileDefinedResources` |
| 3 | [Persistent storage for a stateful workload](#3-persistent-storage-for-a-stateful-workload) | `StorageClass`, `PersistentVolumeClaim`, `StatefulSet` |
| 4 | [Tenant namespace with scoped access](#4-tenant-namespace-with-scoped-access) | `Namespace`, `ServiceAccount`, `Role`, `RoleBinding`, `Secret` |
| 5 | [Custom resources for an operator](#5-custom-resources-for-an-operator) | `CustomResourceDefinition`, `CustomObject` |
| 6 | [Share one cluster across deployments](#6-share-one-cluster-across-deployments) | `SharedCluster`, `connected_to_shared_cluster` |
| 7 | [Prepare the cluster for a Helm chart](#7-prepare-the-cluster-for-a-helm-chart) | `Namespace`, `Secret`, `StorageClass` + Helm `Release` |

---

## 1. Deploy an application from inline manifests

**Goal:** Deploy a web application, such as NGINX, with its configuration, credentials and service, entirely from the blueprint. Remove everything again on uninstall.

**Flow:**
1. `Namespace` creates the application namespace.
2. `ConfigMap` and `Secret` hold configuration and credentials. The secret value comes from a platform secret.
3. `Deployment` runs the pods. Poststart waits until no replicas are unavailable.
4. `Service` exposes the pods.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy blueprint]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Kubernetes plugin]
        S[(Secrets)] -.-> O
    end
    U --> O
    P -->|1 Namespace| K[Kubernetes API]
    P -->|2 ConfigMap + Secret| K
    P -->|3 Deployment, wait ready| K
    P -->|4 Service| K
    K --> A[web namespace<br/>pods · service]
```

```yaml
node_templates:
  web_ns:
    type: dell.nodes.kubernetes.resources.Namespace
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Namespace
        metadata: { name: web }

  web_config:
    type: dell.nodes.kubernetes.resources.ConfigMap
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: ConfigMap
        metadata: { name: web-config, namespace: web }
        data:
          LOG_LEVEL: info
    relationships:
      - type: dell.relationships.depends_on
        target: web_ns

  web_credentials:
    type: dell.nodes.kubernetes.resources.Secret
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Secret
        type: Opaque
        metadata: { name: web-credentials, namespace: web }
        stringData:
          api-key: { get_secret: web_api_key }
    relationships:
      - type: dell.relationships.depends_on
        target: web_ns

  web_app:
    type: dell.nodes.kubernetes.resources.Deployment
    properties:
      client_config: *cluster
      definition:
        apiVersion: apps/v1
        kind: Deployment
        metadata: { name: web, namespace: web }
        spec:
          replicas: 2
          selector: { matchLabels: { app: web } }
          template:
            metadata: { labels: { app: web } }
            spec:
              containers:
                - name: nginx
                  image: nginx:1.27
                  envFrom:
                    - configMapRef: { name: web-config }
    relationships:
      - type: dell.relationships.depends_on
        target: web_config
      - type: dell.relationships.depends_on
        target: web_credentials

  web_service:
    type: dell.nodes.kubernetes.resources.Service
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Service
        metadata: { name: web, namespace: web }
        spec:
          type: LoadBalancer
          selector: { app: web }
          ports:
            - { port: 80, targetPort: 80 }
    relationships:
      - type: dell.relationships.depends_on
        target: web_app
```

**Day 2:** scale or change the Deployment without reinstalling. Run `update_resource_definition` on the `web_app` node instance with `resource_definition_changes: {"spec": {"replicas": 4}}`.

**Outputs:** `kubernetes` on each node (the stored API object, including `status`), plus `__resource_definitions`.

**Watch for:**
- `Deployment` and `Service` wait for ready by default. If the cluster cannot provide what the object needs, for example a load balancer address for a `LoadBalancer` Service, poststart keeps retrying. Set `validate_resource_status: false` on that node if you do not need to wait.
- The `Secret` node always hides `data` in the logs. Add other keys to `sensitive_keys` if needed.
- Uninstalling the Namespace deletes everything inside it, including objects created outside this blueprint.

---

## 2. Apply vendor manifest files

**Goal:** Deploy a product that is shipped as plain Kubernetes manifests, such as a dashboard or a model-serving stack, without rewriting the manifests into blueprint YAML.

**Flow:**
1. Package the manifest files with the blueprint, for example under `manifests/`.
2. `FileDefinedResource` applies all YAML documents in one file. Jinja `template_variables` fill in placeholders in the file first, for example the namespace.
3. `MultipleFileDefinedResources` applies a list of files in one node.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Choose manifest<br/>and namespace]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Kubernetes plugin]
        B[(Blueprint archive<br/>manifests/*.yaml)] -.-> P
    end
    U --> O
    P -->|render template_variables| R[Rendered objects]
    R -->|create each object<br/>wait for ready| K[Kubernetes API]
    K --> W[Deployments · Services ·<br/>RBAC · ConfigMaps]
```

```yaml
node_templates:
  dashboard:
    type: dell.nodes.kubernetes.resources.FileDefinedResource
    properties:
      client_config: *cluster
      file:
        resource_path: manifests/dashboard.yaml
        template_variables:
          namespace: kubernetes-dashboard

  monitoring_stack:
    type: dell.nodes.kubernetes.resources.MultipleFileDefinedResources
    properties:
      client_config: *cluster
      files:
        - resource_path: manifests/monitoring/rbac.yaml
        - resource_path: manifests/monitoring/exporter.yaml
          template_variables:
            namespace: monitoring
```

**Outputs:** `kubernetes` is a dict keyed by `<file>#<index>`, one entry per object, so you can find each object's stored state.

**Watch for:**
- Every kind in the file must be one the plugin knows (see [Capabilities](content.md#capabilities)). Custom objects need the `nativeedge-crd-group`, `nativeedge-crd-plural` and `nativeedge-crd-version` annotations.
- `allow_node_redefinition` defaults to `false` for file-defined nodes. If a new manifest version renames objects or changes their number, set it to `true` or reinstall.
- `FileDefinedResource` waits for ready by default. `MultipleFileDefinedResources` does not.
- To change one object in a file with `update_resource_definition`, include its `kind` and `metadata.name` in `resource_definition_changes`.

---

## 3. Persistent storage for a stateful workload

**Goal:** Give a database or other stateful service persistent volumes from a storage back end, such as a Dell PowerStore array through its CSI driver.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy database]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Kubernetes plugin]
    end
    U --> O
    P -->|StorageClass| K[Kubernetes API]
    P -->|PersistentVolumeClaim, wait| K
    P -->|StatefulSet| K
    K --> C[CSI driver]
    C --> A[(Storage array<br/>volumes)]
```

```yaml
node_templates:
  fast_storage:
    type: dell.nodes.kubernetes.resources.StorageClass
    properties:
      client_config: *cluster
      definition:
        apiVersion: storage.k8s.io/v1
        kind: StorageClass
        metadata: { name: powerstore-xfs }
        provisioner: csi-powerstore.dellemc.com
        parameters:
          csi.storage.k8s.io/fstype: xfs

  db_data:
    type: dell.nodes.kubernetes.resources.PersistentVolumeClaim
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: PersistentVolumeClaim
        metadata: { name: db-data, namespace: db }
        spec:
          storageClassName: powerstore-xfs
          accessModes: [ReadWriteOnce]
          resources: { requests: { storage: 50Gi } }
    relationships:
      - type: dell.relationships.depends_on
        target: fast_storage

  db:
    type: dell.nodes.kubernetes.resources.StatefulSet
    properties:
      client_config: *cluster
      validate_resource_status: true
      definition:
        apiVersion: apps/v1
        kind: StatefulSet
        metadata: { name: db, namespace: db }
        spec:
          serviceName: db
          replicas: 1
          selector: { matchLabels: { app: db } }
          template:
            metadata: { labels: { app: db } }
            spec:
              containers:
                - name: db
                  image: postgres:16
                  volumeMounts:
                    - { name: data, mountPath: /var/lib/postgresql/data }
              volumes:
                - name: data
                  persistentVolumeClaim: { claimName: db-data }
    relationships:
      - type: dell.relationships.depends_on
        target: db_data
```

**Outputs:** `kubernetes` on `db_data` holds the claim, including its `status.phase`.

**Watch for:**
- The CSI driver and the `db` namespace must already exist. Use use case 7 to install the driver with Helm in the same blueprint.
- `StatefulSet` does not wait for ready by default. Set `validate_resource_status: true`, as above, when later steps need the database to be running.
- On uninstall, the plugin removes the `pvc-protection` finalizer from the claim so the delete completes. Whether the volume data is kept depends on the StorageClass `reclaimPolicy`.

---

## 4. Tenant namespace with scoped access

**Goal:** Hand a team or a downstream deployment its own namespace, with a service account that can work only in that namespace.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Request tenant space]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Kubernetes plugin]
    end
    U --> O
    P --> NS[Namespace team-a]
    P --> SA[ServiceAccount deployer]
    P --> R[Role<br/>namespaced rules]
    P --> RB[RoleBinding]
    P --> T[Secret<br/>service-account token]
    RB --> R
    RB --> SA
    T -.->|token for tenant tools| SA
```

```yaml
node_templates:
  team_ns:
    type: dell.nodes.kubernetes.resources.Namespace
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Namespace
        metadata: { name: team-a }

  deployer:
    type: dell.nodes.kubernetes.resources.ServiceAccount
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: ServiceAccount
        metadata: { name: deployer, namespace: team-a }
    relationships:
      - type: dell.relationships.depends_on
        target: team_ns

  deployer_role:
    type: dell.nodes.kubernetes.resources.Role
    properties:
      client_config: *cluster
      definition:
        apiVersion: rbac.authorization.k8s.io/v1
        kind: Role
        metadata: { name: deployer, namespace: team-a }
        rules:
          - apiGroups: ['', apps]
            resources: [pods, services, configmaps, deployments]
            verbs: [get, list, watch, create, update, patch, delete]
    relationships:
      - type: dell.relationships.depends_on
        target: team_ns

  deployer_binding:
    type: dell.nodes.kubernetes.resources.RoleBinding
    properties:
      client_config: *cluster
      definition:
        apiVersion: rbac.authorization.k8s.io/v1
        kind: RoleBinding
        metadata: { name: deployer, namespace: team-a }
        roleRef: { apiGroup: rbac.authorization.k8s.io, kind: Role, name: deployer }
        subjects:
          - { kind: ServiceAccount, name: deployer, namespace: team-a }
    relationships:
      - type: dell.relationships.depends_on
        target: deployer
      - type: dell.relationships.depends_on
        target: deployer_role

  deployer_token:
    type: dell.nodes.kubernetes.resources.Secret
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Secret
        type: kubernetes.io/service-account-token
        metadata:
          name: deployer-token
          namespace: team-a
          annotations:
            kubernetes.io/service-account.name: deployer
    relationships:
      - type: dell.relationships.depends_on
        target: deployer
```

**Outputs:** `kubernetes` on `deployer_token` holds the token Secret as read back from the cluster. Treat it as a secret.

**Watch for:**
- This is the least-privilege alternative to `SharedCluster` (use case 6), which binds its account to `cluster-admin`.
- Kubernetes fills in the token data after the Secret is created. If you need the token in a later step, read it after install rather than in the same operation.
- Uninstall deletes the namespace and everything in it.

---

## 5. Custom resources for an operator

**Goal:** Register a custom resource definition and create instances of it, for example the custom objects an operator watches.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy service instance]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Kubernetes plugin]
    end
    U --> O
    P -->|1 CustomResourceDefinition| K[Kubernetes API]
    P -->|2 CustomObject<br/>group · version · plural| K
    K --> OP[Operator<br/>reconciles the object]
```

```yaml
node_templates:
  widget_crd:
    type: dell.nodes.kubernetes.resources.CustomResourceDefinition
    properties:
      client_config: *cluster
      definition:
        apiVersion: apiextensions.k8s.io/v1
        kind: CustomResourceDefinition
        metadata: { name: widgets.example.com }
        spec:
          group: example.com
          scope: Namespaced
          names: { plural: widgets, singular: widget, kind: Widget }
          versions:
            - name: v1
              served: true
              storage: true
              schema:
                openAPIV3Schema:
                  type: object
                  x-kubernetes-preserve-unknown-fields: true

  my_widget:
    type: dell.nodes.kubernetes.resources.CustomObject
    properties:
      client_config: *cluster
      options:
        namespace: default
        group: example.com
        version: v1
        plural: widgets
      definition:
        apiVersion: example.com/v1
        kind: Widget
        metadata: { name: my-widget, namespace: default }
        spec:
          size: small
    relationships:
      - type: dell.relationships.depends_on
        target: widget_crd
```

**Outputs:** `kubernetes` on `my_widget` holds the object, including any `status` the operator writes.

**Watch for:**
- `options.group`, `options.version` and `options.plural` are required for `CustomObject`. They must match the CRD.
- Custom objects do not have a built-in readiness check. Poststart does not wait for the operator to finish.
- If the CRD is installed by someone else, for example by a Helm chart, set `use_external_resource: true` on the CRD node, or drop it and depend on the node that installs it.

---

## 6. Share one cluster across deployments

**Goal:** Let several application deployments use a cluster that a separate cluster deployment created and exposes, without copying its kubeconfig into every blueprint.

**Flow:**
1. A cluster deployment exposes an `endpoint` capability.
2. In the application blueprint, a `SharedCluster` node refers to that deployment. On install it creates a ServiceAccount with a `cluster-admin` binding and a token Secret, and publishes `k8s-ip`, `k8s-service-account-token` and `k8s-cacert`.
3. Resource nodes connect with `connected_to_shared_cluster` and use those values instead of their own `client_config`.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy application]
    end
    subgraph DAP[Dell Automation Platform]
        CD[Cluster deployment<br/>endpoint capability]
        O[Orchestrator] --> P[Kubernetes plugin]
        SC[SharedCluster node] -.->|reads capabilities| CD
        P --> SC
        R[Resource nodes] -->|connected_to_shared_cluster| SC
    end
    U --> O
    SC -->|ServiceAccount, binding, token| K[Kubernetes API]
    R -->|endpoint + token + CA| K
```

```yaml
node_templates:
  cluster:
    type: dell.nodes.kubernetes.resources.SharedCluster
    properties:
      resource_config:
        deployment:
          id: { get_input: cluster_deployment_id }
      client_config: *cluster
      options:
        namespace: default

  app_config:
    type: dell.nodes.kubernetes.resources.ConfigMap
    properties:
      definition:
        apiVersion: v1
        kind: ConfigMap
        metadata: { name: app-config, namespace: default }
        data: { MODE: shared }
    relationships:
      - type: dell.relationships.kubernetes.connected_to_shared_cluster
        target: cluster
```

**Outputs:** `k8s-ip`, `k8s-cacert`, `k8s-service-account-token` and `capabilities` on the `SharedCluster` node. `service_account_response`, `cluster_role_binding_response` and `secret_response` hold the created objects.

**Watch for:**
- The ServiceAccount is bound to **`cluster-admin`**. Every connected node has full rights on the cluster. Use use case 4 when you need scoped access.
- The account is named after the node instance ID, with underscores replaced by dashes.
- The referenced deployment must expose an `endpoint` capability, or install fails.
- Uninstall deletes the token, ServiceAccount and binding. It does not touch the cluster deployment.

---

## 7. Prepare the cluster for a Helm chart

**Goal:** Install a chart, such as the Dell PowerStore CSI driver, together with the Kubernetes objects it needs: a namespace and credentials before the chart, and a StorageClass after it. This is the pattern behind catalog offers such as the PowerStore CSI Driver.

**Flow:**
1. The Kubernetes plugin creates the namespace and the array-credentials Secret the chart expects.
2. The [Helm plugin](../helm-plugin/content.md) installs the chart into that namespace.
3. The Kubernetes plugin creates a StorageClass that uses the new driver.

```mermaid
flowchart LR
    subgraph Portal[User / Portal]
        U[Deploy CSI driver]
    end
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator]
        KP[Kubernetes plugin]
        HP[Helm plugin]
        S[(Secrets<br/>kubeconfig · array credentials)] -.-> O
        O --> KP
        O --> HP
    end
    U --> O
    KP -->|1 Namespace + Secret| K[Kubernetes API]
    HP -->|2 helm install chart| K
    KP -->|3 StorageClass| K
    K --> D[CSI driver pods]
    D --> A[(PowerStore array)]
```

```yaml
imports:
  - dell/types/types.yaml
  - plugin:kubernetes-plugin?version=>=3.4.3.5,<4.0.0.0
  - plugin:helm-plugin?version=>=1.4.4.0,<2.0.0.0

node_templates:
  csi_ns:
    type: dell.nodes.kubernetes.resources.Namespace
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Namespace
        metadata: { name: csi-powerstore }

  array_config:
    type: dell.nodes.kubernetes.resources.Secret
    properties:
      client_config: *cluster
      definition:
        apiVersion: v1
        kind: Secret
        type: Opaque
        metadata: { name: powerstore-config, namespace: csi-powerstore }
        stringData:
          config.yaml: { get_secret: powerstore_csi_config }
    relationships:
      - type: dell.relationships.depends_on
        target: csi_ns

  helm:
    type: dell.nodes.helm.Binary

  dell_charts:
    type: dell.nodes.helm.Repo
    properties:
      resource_config:
        name: dell
        repo_url: https://dell.github.io/helm-charts
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm

  csi_driver:
    type: dell.nodes.helm.Release
    properties:
      client_config: *cluster
      resource_config:
        name: powerstore
        chart: dell/csi-powerstore
        values_file: values/csi-powerstore.yaml
        flags:
          - { name: namespace, value: csi-powerstore }
    relationships:
      - type: dell.relationships.helm.run_on_host
        target: helm
      - type: dell.relationships.depends_on
        target: dell_charts
      - type: dell.relationships.depends_on
        target: array_config

  powerstore_sc:
    type: dell.nodes.kubernetes.resources.StorageClass
    properties:
      client_config: *cluster
      definition:
        apiVersion: storage.k8s.io/v1
        kind: StorageClass
        metadata: { name: powerstore-ext4 }
        provisioner: csi-powerstore.dellemc.com
        parameters:
          csi.storage.k8s.io/fstype: ext4
    relationships:
      - type: dell.relationships.depends_on
        target: csi_driver
```

**Outputs:** `kubernetes` on the Kubernetes nodes. On the Helm release: `status_output`, `install_output` and `kubernetes_status` (see [Helm outputs](../helm-plugin/content.md#outputs-at-a-glance)).

**Watch for:**
- Both plugins read the same `*cluster` anchor, so they target the same cluster with the same credentials.
- Uninstall runs in reverse order. The StorageClass is removed first, then the chart, then the Secret and the namespace.
- The Secret name and key, and the values file, must match what the chart version you install expects. Check the driver documentation.
- See the Helm plugin's [use cases](../helm-plugin/use-cases.md) for the chart side of this pattern.
