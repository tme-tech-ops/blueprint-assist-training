---
title: "Plugins SDK: Use Cases"
---

# Plugins SDK: Use Cases

> **Back to:** [Plugins SDK overview](content.md)

Each scenario shows a task a plugin author meets repeatedly, the SDK calls that solve it, and a short fragment. Fragments are trimmed to the SDK calls. Hosts use documentation addresses, and credentials are read with `get_secret`.

---

## 1. Create a resource, or adopt one that already exists

**Goal.** A node creates a resource, but the user can also point it at an existing one. Deleting the node must not delete a resource the plugin did not create.

```mermaid
flowchart LR
    U[User or Portal] -->|install or uninstall| O[Dell Automation Platform<br/>Orchestrator]
    O -->|create or delete operation| P[Your plugin]
    P -->|skip_creative_or_destructive_operation| D{Skip?}
    D -->|no| T[Target API<br/>create or delete]
    D -->|yes| N[No call<br/>existing resource kept]
    P -->|tag adopted resource| R[Runtime properties]
```

```python
from plugins_sdk.utils import skip_creative_or_destructive_operation

def create(ctx, client, **_):
    name = ctx.node.properties['name']
    exists = client.exists(name)
    if skip_creative_or_destructive_operation(
            resource_type='volume', resource_id=name,
            exists=exists, create_operation=True):
        return
    client.create(name)
```

**Outputs.** On create, an adopted resource is tagged in runtime properties. On delete, `skip_creative_or_destructive_operation` finds the tag, clears it and returns `True`, so the delete is skipped.

**Watch for.**

- `ResourceDoesNotExist` when the node says the resource must exist (`use_external_resource`) and it is missing, and `create_if_missing` is false.
- `ExistingResourceInUse` when the resource exists, was not expected and the node may not use it.
- Plugins that name these properties differently pass `external_resource_key`, `create_if_missing_key`, `use_if_exists_key` and `modifiable_key`.

---

## 2. Call a REST API with retries and read values back

**Goal.** Log in, wait until a service reports ready, and keep an identifier for later nodes.

```mermaid
flowchart LR
    U[User or Portal] -->|deploy| O[Dell Automation Platform<br/>Orchestrator]
    O -->|node operation| P[Plugin<br/>plugins_rest_sdk process]
    P -->|1 login| A[REST API]
    P -->|2 poll until ready| A
    A -->|response fields| P
    P -->|result_properties| R[Runtime properties]
```

```python
from plugins_rest_sdk.utility import process
from plugins_sdk.utils import get_secret

params = {'username': 'svc-automation', 'password': get_secret('api_password')}
request_props = {'hosts': ['192.0.2.20'], 'port': 443, 'ssl': True, 'verify': False}
result = process(params, template_text, request_props)
ctx.instance.runtime_properties.update(result['result_properties'])
```

`template_text` is the `rest_calls` template shown on the [REST SDK](rest-sdk.md#example) page.

**Outputs.** `result['result_properties']` holds the translated values, for example `item_id`. `result['calls']` holds the rendered calls, which are useful when debugging.

**Watch for.**

- Set `verify` to a CA bundle in real deployments. `false` is for lab use only.
- Use `response_expectation` for "keep polling" and `nonrecoverable_response` for "give up now".
- Calls that use `payload_raw` or `files_raw` need a `resource_callback`.

---

## 3. Install and run a command-line tool safely

**Goal.** Download a tool, check it against a published checksum, and run it in the node instance's own directory without leaking credentials.

```mermaid
flowchart LR
    U[User or Portal] -->|install| O[Dell Automation Platform<br/>Orchestrator]
    O -->|node operation| P[Your plugin<br/>CliTool subclass]
    P -->|download and verify| S[Artifact server]
    P -->|run_subprocess| W[Orchestrator worker<br/>instance directory]
    W -->|masked output| L[Operation log]
```

```python
from plugins_sdk.resource_downloader import get_http_https_resource
from plugins_sdk.utils import get_node_instance_dir, get_secret, run_subprocess

workdir = get_node_instance_dir()
path, bom = get_http_https_resource(
    'https://downloads.example.com/tools/mytool_1.2.0_linux_amd64.zip',
    'zip', dir=workdir,
    expected_checksum=EXPECTED_SHA256,
    validation_mode='strict')

output = run_subprocess(
    [f'{path}/mytool', 'apply'],
    cwd=workdir,
    additional_env={'MYTOOL_TOKEN': get_secret('mytool_token')},
    masked_env_vars=['MYTOOL_TOKEN'])
```

**Outputs.** `bom` records `status`, `computed_checksum`, `source`, `size` and whether the file was extracted. Store it if you keep a bill of materials.

**Watch for.**

- `strict` mode deletes the download and fails the operation on a mismatch. Use `warning` only if you accept the risk.
- `run_subprocess` takes a list, never a shell string.
- The maximum idle time defaults to 300 seconds. Set `general_executor_process.max_sleep_time` on the node for tools that stay quiet longer.
- For tools with many flags, subclass `CliTool` to get flag formatting and log sanitising.

---

## 4. Configure a network device over SSH

**Goal.** Send configuration commands to a device whose CLI keeps state between commands, answer a confirmation prompt, and stop on errors.

```mermaid
flowchart LR
    U[User or Portal] -->|install| O[Dell Automation Platform<br/>Orchestrator]
    O -->|node operation| P[Your plugin<br/>RawConnection]
    P -->|SSH shell| D[Network device<br/>192.0.2.30]
    D -->|prompt, output| P
    P -->|warning, error, critical| E[Retry or fail]
```

```python
from plugins_terminal_sdk.terminal_connection import RawConnection

conn = RawConnection(logger=ctx.logger)
conn.connect('192.0.2.30', 'admin', password=get_secret('device_password'),
             prompt_check=['#'])
try:
    conn.run('configure terminal', prompt_check=['(config)#'])
    conn.run('interface vlan 20', prompt_check=['(config-if)#'],
             error_examples=['% Invalid'])
    conn.run('write memory',
             responses=[{'question': 'Overwrite? [y/n]', 'answer': 'y', 'newline': True}],
             critical_examples=['% Permission denied'])
finally:
    conn.close()
```

**Outputs.** Each `run` returns the command's output text.

**Watch for.**

- Matches in `warning_examples`, `error_examples` and `critical_examples` must start a line.
- A warning keeps the connection open and retries. An error closes it and retries. A critical match closes it and fails.
- Unknown host keys are accepted. Use this only on networks you control.
- Use `SmartConnection` instead when each command is independent, such as on a server.


