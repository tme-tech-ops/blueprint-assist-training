---
title: "Kubernetes Plugin: Inputs"
---


# Kubernetes Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **3.4.3.5**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.kubernetes.resources.ResourceBase`](#dellnodeskubernetesresourcesresourcebase) | `dell.nodes.Root` | 8 |
| [`dell.nodes.kubernetes.resources.ResourceWithValidateStatus`](#dellnodeskubernetesresourcesresourcewithvalidatestatus) | `dell.nodes.kubernetes.resources.ResourceBase` | 9 |
| [`dell.nodes.kubernetes.resources.BlueprintDefinedResource`](#dellnodeskubernetesresourcesblueprintdefinedresource) | `dell.nodes.kubernetes.resources.ResourceWithValidateStatus` | 10 |
| [`dell.nodes.kubernetes.resources.RoleBinding`](#dellnodeskubernetesresourcesrolebinding) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Role`](#dellnodeskubernetesresourcesrole) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.ClusterRole`](#dellnodeskubernetesresourcesclusterrole) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Secret`](#dellnodeskubernetesresourcessecret) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.ServiceAccount`](#dellnodeskubernetesresourcesserviceaccount) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Deployment`](#dellnodeskubernetesresourcesdeployment) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Node`](#dellnodeskubernetesresourcesnode) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Namespace`](#dellnodeskubernetesresourcesnamespace) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Pod`](#dellnodeskubernetesresourcespod) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Job`](#dellnodeskubernetesresourcesjob) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.ReplicaSet`](#dellnodeskubernetesresourcesreplicaset) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.ReplicationController`](#dellnodeskubernetesresourcesreplicationcontroller) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.DaemonSet`](#dellnodeskubernetesresourcesdaemonset) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.CustomResourceDefinition`](#dellnodeskubernetesresourcescustomresourcedefinition) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.CustomObject`](#dellnodeskubernetesresourcescustomobject) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Service`](#dellnodeskubernetesresourcesservice) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.PersistentVolume`](#dellnodeskubernetesresourcespersistentvolume) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.ConfigMap`](#dellnodeskubernetesresourcesconfigmap) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.StorageClass`](#dellnodeskubernetesresourcesstorageclass) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.StatefulSet`](#dellnodeskubernetesresourcesstatefulset) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.PodSecurityPolicy`](#dellnodeskubernetesresourcespodsecuritypolicy) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.NetworkPolicy`](#dellnodeskubernetesresourcesnetworkpolicy) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.Ingress`](#dellnodeskubernetesresourcesingress) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.PersistentVolumeClaim`](#dellnodeskubernetesresourcespersistentvolumeclaim) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 10 |
| [`dell.nodes.kubernetes.resources.CustomBlueprintDefinedResource`](#dellnodeskubernetesresourcescustomblueprintdefinedresource) | `dell.nodes.kubernetes.resources.BlueprintDefinedResource` | 11 |
| [`dell.nodes.kubernetes.resources.FileDefinedResource`](#dellnodeskubernetesresourcesfiledefinedresource) | `dell.nodes.kubernetes.resources.ResourceWithValidateStatus` | 10 |
| [`dell.nodes.kubernetes.resources.MultipleFileDefinedResources`](#dellnodeskubernetesresourcesmultiplefiledefinedresources) | `dell.nodes.kubernetes.resources.ResourceWithValidateStatus` | 10 |
| [`dell.nodes.kubernetes.resources.SharedCluster`](#dellnodeskubernetesresourcessharedcluster) | `dell.nodes.SharedResource` | 2 |

### `dell.nodes.kubernetes.resources.ResourceBase`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. |

### `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`

**Derived from:** `dell.nodes.kubernetes.resources.ResourceBase`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. |

### `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

**Derived from:** `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.RoleBinding`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.RoleBindingDefinition`](#delltypeskubernetesrolebindingdefinition) | no |  | Definition of role binding using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.Role`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.RoleDefinition`](#delltypeskubernetesroledefinition) | no |  | Definition of role using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.ClusterRole`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ClusterRoleDefinition`](#delltypeskubernetesclusterroledefinition) | no |  | Definition of cluster role using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.Secret`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.SecretDefinition`](#delltypeskubernetessecretdefinition) | no |  | Definition of secret using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.ServiceAccount`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ServiceAccountDefinition`](#delltypeskubernetesserviceaccountdefinition) | no |  | Definition of service account using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.Deployment`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.Node`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.Namespace`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.Pod`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.Job`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.ReplicaSet`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.ReplicationController`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.DaemonSet`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.CustomResourceDefinition`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.CustomObject`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.CustomObjectsOptions`](#delltypeskubernetescustomobjectsoptions) | yes |  |  |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.Service`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.PersistentVolume`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |

### `dell.nodes.kubernetes.resources.ConfigMap`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ConfigClassResourceDefinition`](#delltypeskubernetesconfigclassresourcedefinition) | no |  |  |

### `dell.nodes.kubernetes.resources.StorageClass`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.StorageClassResourceDefinition`](#delltypeskubernetesstorageclassresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.StatefulSet`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | *(untyped)* | no | `{}` | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.PodSecurityPolicy`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | *(untyped)* | no | `{}` | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.NetworkPolicy`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | *(untyped)* | no | `{}` | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.Ingress`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | *(untyped)* | no | `{}` | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.PersistentVolumeClaim`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `definition` | *(untyped)* | no | `{}` | Definition of resource object using native Kubernetes YAML spec |

### `dell.nodes.kubernetes.resources.CustomBlueprintDefinedResource`

**Derived from:** `dell.nodes.kubernetes.resources.BlueprintDefinedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `true` | Permit changing the name and kind and number of resources defined in file. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `definition` | [`dell.types.kubernetes.ResourceDefinition`](#delltypeskubernetesresourcedefinition) | no |  | Definition of resource object using native Kubernetes YAML spec *(inherited from `dell.nodes.kubernetes.resources.BlueprintDefinedResource`)* |
| `api_mapping` | [`dell.types.kubernetes.ApiMapping`](#delltypeskubernetesapimapping) | yes |  | Python Kubernetes API objects and methods definitions used for given resource type |

### `dell.nodes.kubernetes.resources.FileDefinedResource`

**Derived from:** `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `false` | Permit changing the name and kind and number of resources defined in file. |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | *(untyped)* | no | `true` |  |
| `file` | [`dell.types.kubernetes.FileResource`](#delltypeskubernetesfileresource) | no |  | A path to YAML file containing the resource definition. |

### `dell.nodes.kubernetes.resources.MultipleFileDefinedResources`

**Derived from:** `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `allow_node_redefinition` | `boolean` | no | `false` | Permit changing the name and kind and number of resources defined in file. |
| `use_external_resource` | `boolean` | no | `false` | If the resource is expected to already exist. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `create_if_missing` | `boolean` | no | `false` | If the resource is supposed to exist, and it does not, then create. Such resources will not deleted on uninstall. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `use_if_exists` | `boolean` | no | `true` | If a resource with this name and kind already exists in the provided namespace, then use it instead of creating a new one. Resources adopted this way will not be deleted on uninstall. If set to false and the resource already exists, the install operation fails. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `labels` | [`dell.types.kubernetes.Labels`](#delltypeskuberneteslabels) | no |  | Labels to add to the Kubernetes objects. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. *(inherited from `dell.nodes.kubernetes.resources.ResourceBase`)* |
| `validate_resource_status` | `boolean` | no | `false` | Set this to "true" if you want to wait for a predetermined state. *(inherited from `dell.nodes.kubernetes.resources.ResourceWithValidateStatus`)* |
| `files` | *(untyped)* | yes |  | A list of paths to YAML files containing the resources definition. |

### `dell.nodes.kubernetes.resources.SharedCluster`

**Derived from:** `dell.nodes.SharedResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_config` | [`dell.types.kubernetes.ClientConfig`](#delltypeskubernetesclientconfig) | no |  | Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers. |
| `options` | [`dell.types.kubernetes.Options`](#delltypeskubernetesoptions) | no |  | API options depending on API operations execution. |

## Data types

### `dell.types.kubernetes.FileResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `resource_path` | `string` | no |  | File relative to blueprint path. |
| `target_path` | `string` | no |  | Do not use. |
| `template_variables` | *(untyped)* | no |  |  |

### `dell.types.kubernetes.ApiOptions`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `host` | `string` | no |  | HTTP/HTTPS URL to Kubernetes API |
| `ssl_ca_cert` | `string` | no |  | Either a path to a file or the content of a CA Cert file. |
| `cert_file` | `string` | no |  | Either a path to a file or the content of a Cert file. |
| `key_file` | `string` | no |  | Either a path to a file or the content of a key file. |
| `verify_ssl` | `string` | no |  |  |
| `api_key` | `string` | no |  |  |
| `debug` | `boolean` | no |  |  |

### `dell.types.kubernetes.ProxySettings`

These are Kubernetes Python SDK Configuration class proxy settings.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `proxy` | `string` | no | `""` | The proxy URL, e.g. http://example.com:80. |
| `proxy_headers` | `dict` | no | `{}` | A map of headers to add. |
| `no_proxy` | `list` | no | `[]` | a list of domains to not allow to use proxy. |
| `target_ip` | `string` | no | `""` | ECE IP. |
| `service_tag` | `string` | no | `""` | ECE Service tag. |
| `disable` | `boolean` | yes (has default) | `false` | Whether to disable applying the proxy settings. |
| `auto_resolve` | `boolean` | yes (has default) | `true` | Whether to automatically resolve the proxy settings. |
| `target_id` | `string` | no | `""` | The deployment ID of the proxy target. |
| `oxy_id` | `string` | no |  | The Name of the OXY. |
| `enable_socks5` | `boolean` | no | `false` | Use SOCKS proxy. False for backwards compatibility. |
| `interface_type` | `string` | no | `OOB` | The interface type of the proxy. |

### `dell.types.kubernetes.Proxies`

External Proxy definition

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `proxy_url` | `string` | no |  | URL of external proxy |
| `no_proxy` | `list` | no |  | list of none proxy hosts |
| `proxy_headers` | `dict` | no | `{}` | A map of headers to add. |

### `dell.types.kubernetes.ConfigurationVariant`

Type representing all Kubernetes API configuration variants. Each property represents separate supported variant of configuration. You should choose one variant and fill in only on property.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `blueprint_file_name` | `string` | no |  | Name of Kubernetes configuration file attached to blueprint |
| `manager_file_path` | `string` | no |  | Path to Kubernetes configuration file placed on the platform orchestrator Manager VM |
| `file_content` | *(untyped)* | no |  | Content (YAML) of Kubernetes configuration file |
| `api_options` | [`dell.types.kubernetes.ApiOptions`](#delltypeskubernetesapioptions) | no |  | Set of basic properties describing Kubernetes API access |
| `proxy_settings` | [`dell.types.kubernetes.ProxySettings`](#delltypeskubernetesproxysettings) | no |  | Settings for the internal client configuration proxy. |
| `proxies` | [`dell.types.kubernetes.Proxies`](#delltypeskubernetesproxies) | no |  | Client proxy without resolution. |

### `dell.types.kubernetes.AuthenticationVariant`

Type representing all authentication variants for different Kubernetes cloud providers. Each property represents separate supported variant of authentication. You should choose one variant and fill in only on property.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `gcp_service_account` | `string` | no |  | (JSON) Content of Google Cloud Platform Service Account file |
| `azure_service_account` | `dict` | no |  | A dictionary of Azure client credentials, for example `subscription_id`, `tenant_id`, `client_id` and `client_secret`. In addition, the keys "resource_group_name" and "cluster_name" must be provided with values as well. |

### `dell.types.kubernetes.ClientConfig`

Connect to existing Native Kubernetes Cluster using the Edge Orchestrator. Available keys: host, port, verify_ssl, ssl_ca_cert, key_file, cert_file, token. Also available are deprecated keys configuration and authentication. Configuration properties of kubernetes API and authentication properties of Kubernetes Cloud providers.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `configuration` | [`dell.types.kubernetes.ConfigurationVariant`](#delltypeskubernetesconfigurationvariant) | no |  | Configuration properties of Kubernetes API. One of four configuration options can be used 1. Kubernetes config file contained by blueprint archive 2. Kubernetes config file previously uploaded into the platform orchestrator Manager VM 3. Content of Kubernetes config file (YAML) 4. Kubernetes API set o properties |
| `authentication` | [`dell.types.kubernetes.AuthenticationVariant`](#delltypeskubernetesauthenticationvariant) | no |  | Authentication properties of Kubernetes Cloud providers. Optional. Currently supported providers: Google Cloud Platform. |
| `host` | `string` | no |  | This is either the IP or the routable hostname or fully qualified domain name of the Kubernetes API endpoint. |
| `port` | `integer` | no |  | The port that the Kubernetes API server is listening on. |
| `ssl_ca_cert` | `string` | no |  | PEM-encoded certificate authority certificate data. |
| `verify_ssl` | `string` | no |  | Either "TLS" or "Token". If providing TLS, then User Certificate and Private Key will be provided. If Token is selected, then Bearer Token will need to be provided. |
| `key_file` | `string` | no |  | If "TLS" is selected for authentication, this is the content of the PEM-encoded data from a client key file for TLS. |
| `cert_file` | `string` | no |  | If "TLS" is selected for authentication, this is the content of the PEM-encoded data from a client cert file for TLS. |
| `token` | `string` | no |  | If "Token" is selected for authentication, this is the content of the bearer token for authentication to the Kubernetes cluster. |

### `dell.types.kubernetes.ApiMappingEntry`

Type defining python Kubernetes API objects and methods definitions for particular operation

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `api` | `string` | yes |  | Name of python Kubernetes API object which will be used to as request for particular operation type |
| `method` | `string` | yes |  | Method name of python Kubernetes API object which will be used as request for particular operation type |
| `payload` | `string` | no |  | Name of python Kubernetes API object which will be used as request data for particular operation type |

### `dell.types.kubernetes.ApiMapping`

Type containing python Kubernetes API objects and methods definitions for all supported operations

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `create` | [`dell.types.kubernetes.ApiMappingEntry`](#delltypeskubernetesapimappingentry) | yes |  | Python Kubernetes API objects and methods definitions for create operation |
| `read` | [`dell.types.kubernetes.ApiMappingEntry`](#delltypeskubernetesapimappingentry) | yes |  | Python Kubernetes API objects and methods definitions for read operation |
| `update` | [`dell.types.kubernetes.ApiMappingEntry`](#delltypeskubernetesapimappingentry) | yes |  | Python Kubernetes API objects and methods definitions for update operation |
| `delete` | [`dell.types.kubernetes.ApiMappingEntry`](#delltypeskubernetesapimappingentry) | yes |  | Python Kubernetes API objects and methods definitions for delete operation |

### `dell.types.kubernetes.AbstractResource`

Type defining common base structure for any Kubernetes resource It is some kind of wrapper for native Kubernetes YAML definition

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `apiVersion` | `string` | no | `v1` | Kubernetes API version as a string |
| `kind` | `string` | no |  |  |
| `metadata` | *(untyped)* | no | `{}` | Metadata section related to single Kubernetes resource |

### `dell.types.kubernetes.ResourceDefinition`

Type defining single Kubernetes resource e.g. Pod, Sevice, ... It is some kind of wrapper for native Kubernetes YAML definition

**Derived from:** `dell.types.kubernetes.AbstractResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `spec` | *(untyped)* | no | `{}` | Kuberneres resource object specification |

### `dell.types.kubernetes.RoleBindingDefinition`

Type defining single Kubernetes resource e.g. Role, ... It is some kind of wrapper for native Kubernetes YAML definition

**Derived from:** `dell.types.kubernetes.AbstractResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `roleRef` | *(untyped)* | no | `{}` | RoleRef can only reference a ClusterRole in the global namespace. If the RoleRef cannot be resolved, the Authorizer must return an error. |
| `subjects` | *(untyped)* | no | `[]` | Subjects holds references to the objects the role applies to. |

### `dell.types.kubernetes.RoleDefinition`

Type defining single Kubernetes resource e.g. Role, ... It is some kind of wrapper for native Kubernetes YAML definition

**Derived from:** `dell.types.kubernetes.AbstractResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `rules` | *(untyped)* | no | `[]` | Rules holds all the PolicyRules for this Role. |

### `dell.types.kubernetes.ClusterRoleDefinition`

Type defining single Kubernetes resource e.g. ClusterRole, ... It is some kind of wrapper for native Kubernetes YAML definition

**Derived from:** `dell.types.kubernetes.RoleDefinition`

_No properties._

### `dell.types.kubernetes.StorageClassResourceDefinition`

Type defining single Kubernetes resource e.g. StorageClass It is some kind of wrapper for native Kubernetes YAML definition

**Derived from:** `dell.types.kubernetes.AbstractResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `parameters` | *(untyped)* | no |  | Additional parameters for object creation |
| `provisioner` | *(untyped)* | no |  | Class provisioner for object creation |

### `dell.types.kubernetes.ServiceAccountDefinition`

ServiceAccount binds together: a name, understood by users, and perhaps by peripheral systems, for an identity a principal that can be authenticated and authorized * a set of secrets

**Derived from:** `dell.types.kubernetes.AbstractResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `automountServiceAccountToken` | `boolean` | no | `false` | AutomountServiceAccountToken indicates whether pods running as this service account should have an API token automatically mounted. Can be overridden at the pod level.. |
| `imagePullSecrets` | *(untyped)* | no | `[]` | ImagePullSecrets is a list of references to secrets in the same namespace to use for pulling any images in pods that reference this ServiceAccount. ImagePullSecrets are distinct from Secrets because Secrets can be mounted in the pod, but ImagePullSecrets are only accessed by the kubelet. |
| `secrets` | *(untyped)* | no | `[]` | Secrets is the list of secrets allowed to be used by pods running using this ServiceAccount. |

### `dell.types.kubernetes.SecretDefinition`

Secret holds secret data of a certain type. The total bytes of the values in the Data field must be less than MaxSecretSize bytes

**Derived from:** `dell.types.kubernetes.AbstractResource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `type` | `string` | no |  | Used to facilitate programmatic handling of secret data. |
| `data` | *(untyped)* | no | `{}` | Data contains the secret data. |
| `stringData` | *(untyped)* | no | `{}` | stringData allows specifying non-binary secret data in string form. It is provided as a write-only convenience method. All keys and values are merged into the data field on write, overwriting any existing values. It is never output when reading from the API.. |

### `dell.types.kubernetes.ConfigClassResourceDefinition`

Type defining Kubernetes resource for storing data. It is some kind of wrapper for native Kubernetes YAML definition

**Derived from:** `dell.types.kubernetes.ResourceDefinition`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `data` | *(untyped)* | no | `{}` | Contains data to store in ConfigMap, Secret.. |

### `dell.types.kubernetes.Options`

API options depending on API operations execution.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `namespace` | `string` | no | `default` | The resource namespace. |
| `grace_period_seconds` | `integer` | no |  |  |
| `propagation_policy` | `string` | no |  |  |

### `dell.types.kubernetes.CustomObjectsOptions`

API options depending on API operations execution.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `namespace` | `string` | no | `default` | The resource namespace. |
| `group` | `string` | yes |  | The custom object resource API group. |
| `plural` | `string` | yes |  | The custom object resource API plural name. |
| `version` | `string` | yes |  | The custom object resource API version. |

### `dell.types.kubernetes.Labels`

Control labels that are added programmatically to objects in the resource.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `user` | `dict` | no | `{}` | These are labels defined by the user. The default is an empty dict, indicating no user labels. |
| `system` | `boolean` | no | `true` | A boolean value to permit the the platform system to add labels by default. The labels are fusion-id for deployment ID and fusion-name for deployment name. |
