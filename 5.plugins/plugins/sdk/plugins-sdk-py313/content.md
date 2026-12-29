---
title: "Plugins SDK (Python 3.13)"
---

# Plugins SDK (Python 3.13)

> **Back to plugin index:** [Dell Automation Platform Plugins](../../../index.md)

The Plugins SDK is the shared Python library that Dell Automation Platform plugins are built on. It is the **baseline for new plugin development**: it provides platform access (secrets, inputs, capabilities, labels, deployments), connection helpers (REST, SSH, NETCONF, Kubernetes), process and artifact handling, and the safe-logging utilities that every plugin should use.

You do not use the SDK in a blueprint directly. You use it when you **write or maintain a plugin**, or a Python script that runs inside one, and you want the same behaviour as the Dell-supplied plugins.

| Item | Value |
|---|---|
| Language level | Python 3.13 and later (`python_requires >= 3.13`) |
| Sub-packages | 4, each installable on its own |
| Import names | `plugins_sdk`, `plugins_rest_sdk`, `plugins_terminal_sdk`, `plugins_kube_sdk` |
| Licence | Apache License 2.0 |
| Replaces | The earlier combined SDK, for new plugin development |

**Reference pages:** [Core SDK](core.md) · [REST SDK](rest-sdk.md) · [Terminal SDK](terminal-sdk.md) · [Kubernetes SDK](kube-sdk.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## Sub-packages

Each sub-package has its own `setup.py`, version, changelog and dependency list, so a plugin installs only what it needs. Import names are the same on every Python branch. Only the distribution name changes.

| Import name | Distribution | Version documented | Purpose |
|---|---|---|---|
| `plugins_sdk` | `plugins_sdk_py313` | **1.0.0.4** | Platform access, intrinsic-function resolution, resource lifecycle helpers, subprocess execution, downloads, hashes, logging, proxies, and small format helpers |
| `plugins_rest_sdk` | `plugins_rest_sdk_py313` | **1.0.0.0** | Template-driven REST client: rendered calls, retries, response checks, translation into runtime properties |
| `plugins_terminal_sdk` | `plugins_terminal_sdk_py313` | **1.0.0.0** | SSH command execution (non-interactive and interactive shell) and NETCONF sessions |
| `plugins_kube_sdk` | `plugins_kube_sdk_py313` | **1.0.0.2** | Kubernetes connection resolution (kubeconfig, token, proxy), API class lookup and resource readiness checks |
Dependencies between them:

```mermaid
flowchart LR
    CORE[plugins_sdk<br/>core]
    REST[plugins_rest_sdk]
    TERM[plugins_terminal_sdk]
    KUBE[plugins_kube_sdk]
    REST --> CORE
    TERM --> CORE
    KUBE --> CORE
```

All of the connection sub-packages depend on `plugins_sdk`. Installing any of them installs the core package.

---

## Branch and Python version

The SDK is published once per Python level. The directory names and import paths are identical, so plugin code does not change when you move between them.

| Python | Distribution suffix |
|---|---|
| 3.11 and earlier | `_py311` |
| 3.13 | `_py313` (this guide) |

---

## Installing and importing

Declare the sub-packages your plugin needs in its own `setup.py`:

```python
install_requires=[
    'plugins_sdk_py313',
    'plugins_rest_sdk_py313',   # only if you call REST APIs from templates
],
```

Then import by directory name:

```python
from plugins_sdk.utils import get_node_instance_dir, get_secret
from plugins_rest_sdk.utility import process
from plugins_terminal_sdk.terminal_connection import SmartConnection
from plugins_kube_sdk.client_resolver import get_kubernetes_api
```

---

## How it fits into a plugin

The SDK runs **inside plugin operations on the orchestrator**. Almost every platform-facing helper needs an active operation context (`ctx`), which the platform's plugin runtime provides. The SDK resolves that runtime library at import time, trying the current package name first and then earlier names, so the same SDK works across platform generations.

```mermaid
flowchart LR
    U[User or Portal] -->|deploy or run workflow| O[Dell Automation Platform<br/>Orchestrator]
    O -->|node operation| P[Your plugin<br/>central deployment agent]
    P -->|imports| S[Plugins SDK]
    S -->|REST client| O
    S -->|REST, SSH, NETCONF| T[Target systems]
    S -->|Kubernetes API| K[Kubernetes clusters]
    S -->|files, binaries, downloads| W[Orchestrator worker<br/>file system]
```

Three consequences to design around:

- **Context is implicit.** Helpers such as `get_secret`, `get_attribute` and `get_node_instance_dir` read the current `ctx`. Call them only from operation code, not at module import time.
- **Platform calls go through the platform REST client.** Functions decorated with `@with_rest_client` receive a client automatically, or you can pass `rest_client=` yourself in tests.
- **Files live on the orchestrator worker.** Per-instance directories, downloaded binaries and temporary kubeconfig files are created on the worker, not on the target system.

---

## When to use the SDK

Use it when a plugin or script needs to:

- Read secrets, deployment inputs, node runtime properties, capabilities or labels from the platform, including values written as intrinsic functions such as `get_secret` or `get_attribute`.
- Implement the standard "use existing resource / create if missing / skip on delete" pattern that the Dell plugins share.
- Run a command-line tool in a per-instance working directory with secrets masked in logs.
- Call a REST API from a YAML template, retry on defined status codes or response values, and store parts of the response as runtime properties.
- Run commands on a device over SSH, answer interactive prompts, or drive a NETCONF session.
- Connect to a Kubernetes cluster through a kubeconfig, a bearer token, a shared-cluster relationship or a proxy, and wait until a resource is ready.
- Download an artifact over HTTP, HTTPS or git and verify its checksum.

---

## Limitations and what the SDK does not do

- **It is not a plugin.** It adds no node types, relationships or workflows, so there is nothing to import in a blueprint.
- **It needs the platform runtime.** Outside an operation there is no `ctx`, so context-bound helpers do not work. Unit tests must supply a mock context.
- **Python 3.13 and later only** for this distribution. Use the `_py311` distribution on older interpreters.
- **SSH host keys are not verified.** The terminal connections accept unknown host keys automatically, and the connection timeout is 5 seconds.
- **Per-module versions.** Each sub-package is versioned and changelogged independently. Pin each one.

---

## Related plugins

The SDK underpins the product plugins. See the [Utilities](../../utilities-plugin/content.md) plugin for the REST and terminal features exposed in blueprints, and the [Kubernetes](../../kubernetes-plugin/content.md) and [Helm](../../helm-plugin/content.md) plugins for the Kubernetes helpers in use.
