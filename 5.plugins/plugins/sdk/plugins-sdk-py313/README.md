---
title: "Plugins SDK (Python 3.13): How to Use It"
---

# Plugins SDK (Python 3.13): How to Use It

> **Back to plugin index:** [Dell Automation Platform Plugins](../../../index.md) · **Full overview:** [content.md](content.md)

The Plugins SDK is the shared Python library for building Dell Automation Platform plugins. You use it from plugin code, not from a blueprint. This page gets you from zero to a working call. The other pages are the reference.

## 1. Pick the sub-packages you need

Each sub-package installs on its own and pulls in the core package automatically.

| You need to... | Install | Reference |
|---|---|---|
| Read secrets, inputs, attributes and labels, run tools, download files | `plugins_sdk_py313` | [core.md](core.md) |
| Call REST APIs from a YAML template | `plugins_rest_sdk_py313` | [rest-sdk.md](rest-sdk.md) |
| Run commands over SSH or talk NETCONF | `plugins_terminal_sdk_py313` | [terminal-sdk.md](terminal-sdk.md) |
| Connect to Kubernetes and check readiness | `plugins_kube_sdk_py313` | [kube-sdk.md](kube-sdk.md) |

Requires Python 3.13 or later. On older interpreters use the `_py311` distributions. Import names are identical.

## 2. Declare the dependency

In your plugin's `setup.py`:

```python
setup(
    name='my_plugin',
    install_requires=[
        'plugins_sdk_py313',
        'plugins_rest_sdk_py313',   # only the ones you use
    ],
    python_requires='>=3.13',
)
```

## 3. Import by directory name

```python
from plugins_sdk.utils import get_secret, get_node_instance_dir, run_subprocess
from plugins_rest_sdk.utility import process
from plugins_terminal_sdk.terminal_connection import SmartConnection
from plugins_kube_sdk.client_resolver import get_kubernetes_api
```

## 4. Write an operation

SDK helpers need the platform's operation context, so call them from operation code, not at import time. This fragment is illustrative. Hosts use documentation addresses and credentials come from secrets.

```python
from plugins_sdk.utils import get_secret, skip_creative_or_destructive_operation
from plugins_rest_sdk.utility import process

def create(ctx, **_):
    name = ctx.node.properties['name']
    if skip_creative_or_destructive_operation(
            resource_type='item', resource_id=name,
            exists=False, create_operation=True):
        return

    params = {'username': 'svc-automation', 'password': get_secret('api_password')}
    request_props = {'hosts': ['192.0.2.20'], 'port': 443, 'ssl': True, 'verify': True}
    result = process(params, TEMPLATE, request_props)
    ctx.instance.runtime_properties.update(result['result_properties'])
```

Then declare the operation in your plugin definition, the same way the existing plugins do.

## 5. Follow the common conventions

- **Secrets:** read them with `get_secret`. Never put credentials in code or properties.
- **Existing resources:** use `skip_creative_or_destructive_operation` so users can adopt a resource without the plugin deleting it later.
- **Logging:** wrap loggers in `SecureLogger`, and pass sensitive environment variables in `masked_env_vars` to `run_subprocess`.
- **Downloads:** pass `expected_checksum` to `get_http_https_resource` and keep `validation_mode='strict'`.
- **Errors:** raise `RecoverableError` to retry and `NonRecoverableError` to fail.
- **Connections:** close SSH and NETCONF sessions in `finally`.

## 6. Test your plugin

Helpers that use `ctx` or the platform REST client do not run outside an operation. In unit tests:

- Supply a mock context, and pass `rest_client=` to functions that accept it.
- Test pure helpers, such as `boolify`, `generate_hash`, `obfuscate_passwords` and the Kubernetes API name resolver, directly.

Each SDK sub-package has its own `tox.ini` and `test-requirements.txt`. To run an SDK package's own tests from the SDK source, change into the sub-package directory and run `tox`.

## Where to go next

| I want to... | Read |
|---|---|
| Understand the layout, versions and limits | [Overview](content.md) |
| Look up a function or argument | The reference page for its package in the table above |
| See a complete scenario | [Use cases](use-cases.md) |
| Fix an error | [Troubleshooting](troubleshooting.md) |
