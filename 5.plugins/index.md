---
title: Dell Automation Platform Plugins
---

# Dell Automation Platform Plugins

> **Back to training home:** [Blueprint Assist Training](../index.md)

Plugins extend Dell Automation Platform blueprints so they can create, configure and manage resources on external systems such as hypervisors and private clouds, Kubernetes, infrastructure-as-code and configuration tools, and network and security services. Each plugin contributes **node types** (what you declare in a blueprint), **relationships** (how nodes connect) and **workflows** (day-2 actions you can run on a deployment).

This section documents **9 plugins** with **90 node types**, **36 relationships** and **40 workflows**. All 9 have full guides.

## How to read a plugin's documentation

| Page | What it answers |
|---|---|
| **Overview** (`content.md`) | What the plugin does, when to use it, capabilities, **limitations and what it does not do**, prerequisites |
| **Inputs** (`inputs.md`) | Every node type and property you can set: type, required, default, description |
| **Outputs** (`outputs.md`) | Runtime properties the plugin writes, which you read with `get_attribute` |
| **Operations** (`operations.md`) | Lifecycle operations, relationships and day-2 workflows with parameters |
| **Use cases** (`use-cases.md`) | Real scenarios, each with an architecture diagram and a blueprint fragment |
| **Troubleshooting** (`troubleshooting.md`) | Diagnostic outputs, common errors, rollback behaviour |

## Plugin index

### Virtualization and private cloud

| Plugin | Version | What it automates | Node types | Workflows | Documentation | Pages |
|---|---|---|---|---|---|---|
| **vSphere**<br/>`vsphere-plugin` | 3.3.5.0 | VMware vSphere: virtual machines, networks, storage, clusters, content library and related resources. | 28 | 0 | Full: overview, use cases, diagrams | [Overview](plugins/vsphere-plugin/content.md) · [Inputs](plugins/vsphere-plugin/inputs.md) · [Outputs](plugins/vsphere-plugin/outputs.md) · [Operations](plugins/vsphere-plugin/operations.md) · [Use cases](plugins/vsphere-plugin/use-cases.md) · [Troubleshooting](plugins/vsphere-plugin/troubleshooting.md) |

### Containers and Kubernetes

| Plugin | Version | What it automates | Node types | Workflows | Documentation | Pages |
|---|---|---|---|---|---|---|
| **Helm**<br/>`helm-plugin` | 1.4.4.0 | Helm client install, repositories and chart releases with upgrade, drift and status checks. | 4 | 2 | Full: overview, use cases, diagrams | [Overview](plugins/helm-plugin/content.md) · [Inputs](plugins/helm-plugin/inputs.md) · [Outputs](plugins/helm-plugin/outputs.md) · [Operations](plugins/helm-plugin/operations.md) · [Use cases](plugins/helm-plugin/use-cases.md) · [Troubleshooting](plugins/helm-plugin/troubleshooting.md) |
| **Kubernetes**<br/>`kubernetes-plugin` | 3.4.3.5 | Kubernetes resources and manifests: deployments, services, secrets, namespaces, custom resources, shared clusters. | 31 | 2 | Full: overview, use cases, diagrams | [Overview](plugins/kubernetes-plugin/content.md) · [Inputs](plugins/kubernetes-plugin/inputs.md) · [Outputs](plugins/kubernetes-plugin/outputs.md) · [Operations](plugins/kubernetes-plugin/operations.md) · [Use cases](plugins/kubernetes-plugin/use-cases.md) · [Troubleshooting](plugins/kubernetes-plugin/troubleshooting.md) |

### Infrastructure as code and configuration

| Plugin | Version | What it automates | Node types | Workflows | Documentation | Pages |
|---|---|---|---|---|---|---|
| **Ansible**<br/>`ansible-plugin` | 4.2.3.3 | Run Ansible playbooks against hosts created by the blueprint or existing inventory. | 2 | 2 | Full: overview, use cases, diagrams | [Overview](plugins/ansible-plugin/content.md) · [Inputs](plugins/ansible-plugin/inputs.md) · [Outputs](plugins/ansible-plugin/outputs.md) · [Operations](plugins/ansible-plugin/operations.md) · [Use cases](plugins/ansible-plugin/use-cases.md) · [Troubleshooting](plugins/ansible-plugin/troubleshooting.md) |
| **Fabric**<br/>`fabric-plugin` | 3.4.5.2 | Run commands, scripts and tasks on remote hosts over SSH. | 0 | 0 | Full: overview, use cases, diagrams | [Overview](plugins/fabric-plugin/content.md) · [Inputs](plugins/fabric-plugin/inputs.md) · [Outputs](plugins/fabric-plugin/outputs.md) · [Operations](plugins/fabric-plugin/operations.md) · [Use cases](plugins/fabric-plugin/use-cases.md) · [Troubleshooting](plugins/fabric-plugin/troubleshooting.md) |
| **Terraform**<br/>`terraform-plugin` | 1.2.4.2 | Run Terraform modules: plan, apply, refresh, resource import, state migration, plus tflint, tfsec, OPA policy and Infracost cost checks. | 2 | 7 | Full: overview, use cases, diagrams | [Overview](plugins/terraform-plugin/content.md) · [Inputs](plugins/terraform-plugin/inputs.md) · [Outputs](plugins/terraform-plugin/outputs.md) · [Operations](plugins/terraform-plugin/operations.md) · [Use cases](plugins/terraform-plugin/use-cases.md) · [Troubleshooting](plugins/terraform-plugin/troubleshooting.md) |

### Networking and security

| Plugin | Version | What it automates | Node types | Workflows | Documentation | Pages |
|---|---|---|---|---|---|---|
| **Entrust Certificate**<br/>`entrust-certificate-plugin` | 1.0.0.1 | Request, issue and manage certificates from Entrust certificate services. | 1 | 1 | Full: overview, use cases, diagrams | [Overview](plugins/entrust-certificate-plugin/content.md) · [Inputs](plugins/entrust-certificate-plugin/inputs.md) · [Outputs](plugins/entrust-certificate-plugin/outputs.md) · [Operations](plugins/entrust-certificate-plugin/operations.md) · [Use cases](plugins/entrust-certificate-plugin/use-cases.md) · [Troubleshooting](plugins/entrust-certificate-plugin/troubleshooting.md) |
| **Infoblox DDI**<br/>`infoblox-ddi-plugin` | 1.0.0.2 | Infoblox DDI: IP allocation, DNS records, networks, DHCP options, naming policy, extensible attributes. | 9 | 0 | Full: overview, use cases, diagrams | [Overview](plugins/infoblox-ddi-plugin/content.md) · [Inputs](plugins/infoblox-ddi-plugin/inputs.md) · [Outputs](plugins/infoblox-ddi-plugin/outputs.md) · [Operations](plugins/infoblox-ddi-plugin/operations.md) · [Use cases](plugins/infoblox-ddi-plugin/use-cases.md) · [Troubleshooting](plugins/infoblox-ddi-plugin/troubleshooting.md) |

### Platform utilities

| Plugin | Version | What it automates | Node types | Workflows | Documentation | Pages |
|---|---|---|---|---|---|---|
| **Utilities**<br/>`utilities-plugin` | 3.2.6.1 | Building blocks: REST calls, files, ISO and cloud-init, secrets, SSH keys, terminal, FTP, scaling lists, rollback, suspend/resume and custom workflows. | 13 | 26 | Full: overview, use cases, diagrams | [Overview](plugins/utilities-plugin/content.md) · [Inputs](plugins/utilities-plugin/inputs.md) · [Outputs](plugins/utilities-plugin/outputs.md) · [Operations](plugins/utilities-plugin/operations.md) · [Use cases](plugins/utilities-plugin/use-cases.md) · [Troubleshooting](plugins/utilities-plugin/troubleshooting.md) |

## Building your own plugin: Plugins SDK

The **Plugins SDK** is the shared Python library behind these plugins and the baseline for new plugin development. It is not used in blueprints. It provides platform access, REST, SSH, NETCONF, Kubernetes connection helpers, process and download handling, and safe logging.

| Page | Covers |
|---|---|
| [Overview](plugins/sdk/plugins-sdk-py313/content.md) | Sub-packages, versions, how it fits into a plugin, limitations |
| [Core SDK](plugins/sdk/plugins-sdk-py313/core.md) | `plugins_sdk`: context, lookups, intrinsic functions, existing-resource pattern, processes, downloads, logging |
| [REST SDK](plugins/sdk/plugins-sdk-py313/rest-sdk.md) | `plugins_rest_sdk`: template-driven REST calls |
| [Terminal SDK](plugins/sdk/plugins-sdk-py313/terminal-sdk.md) | `plugins_terminal_sdk`: SSH and NETCONF |
| [Kubernetes SDK](plugins/sdk/plugins-sdk-py313/kube-sdk.md) | `plugins_kube_sdk`: connections, API classes, readiness |
| [Use cases](plugins/sdk/plugins-sdk-py313/use-cases.md) · [Troubleshooting](plugins/sdk/plugins-sdk-py313/troubleshooting.md) | Worked scenarios and common errors |

## Choosing a plugin

| I want to… | Start with |
|---|---|
| Create virtual machines on VMware vSphere | [vSphere](plugins/vsphere-plugin/content.md) |
| Reuse existing Terraform code | [Terraform](plugins/terraform-plugin/content.md) |
| Configure an OS or application after provisioning | [Ansible](plugins/ansible-plugin/content.md) · [Fabric](plugins/fabric-plugin/content.md) |
| Deploy workloads to Kubernetes | [Kubernetes](plugins/kubernetes-plugin/content.md) · [Helm](plugins/helm-plugin/content.md) |
| Allocate IP addresses and DNS records | [Infoblox DDI](plugins/infoblox-ddi-plugin/content.md) |
| Issue TLS certificates | [Entrust Certificate](plugins/entrust-certificate-plugin/content.md) |
| Call a REST API, handle files or ISOs, or add custom day-2 workflows | [Utilities](plugins/utilities-plugin/content.md) |

## Using a plugin in a blueprint

Import the platform types and the plugin by package name:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:<package-name>
```

Plugins run on the orchestrator's deployment agent (`central_deployment_agent`) and reach target systems over their APIs, directly or through a platform proxy. Credentials belong in platform **secrets** and are read with `get_secret`.
