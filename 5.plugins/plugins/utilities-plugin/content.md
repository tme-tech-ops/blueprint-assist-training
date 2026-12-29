---
title: "Utilities Plugin"
---

# Utilities Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Utilities plugin is a toolbox of small, general-purpose building blocks for blueprints. It calls REST APIs from templates, runs commands over SSH, uploads files to FTP servers, renders cloud-init configuration, modifies ISO images, generates SSH keys, reads and writes platform secrets, hands out values from a resource pool, and downloads external artifacts. It also adds deployment-level workflows for bulk scaling, filtered operations, rollback, suspend and resume, snapshots, event hooks and batch deployments.

| Item | Value |
|---|---|
| Package name | `utilities-plugin` |
| Version documented | **3.2.6.1** |
| Executor | `central_deployment_agent` (runs on the orchestrator, not on the target) |
| Supported targets | Any HTTP or HTTPS REST API, SSH-reachable hosts and network devices, FTP or FTPS servers, the platform secret store, and the deployments on the platform itself |
| Node types | 13 |
| Relationships | 2 |
| Data types | 5 |
| Workflows | 26 |
| Node-agnostic operations | 1 (`download_external_resource`) |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Utilities plugin when a blueprint needs a generic step that no product-specific plugin covers:

- Call a REST API that has no dedicated plugin, and turn fields from the response into runtime properties for later nodes.
- Run CLI commands on a host or network device over SSH, as part of install, uninstall or a day-2 hook.
- Render a cloud-init `#cloud-config` document for a VM, or add files to an existing ISO image.
- Generate an RSA key pair and store it in the secret store, or write and read secrets as part of a deployment.
- Upload configuration files to an FTP or FTPS server, with drift detection.
- Hand out unique values (IP addresses, VLAN IDs, hostnames) from a pool to node instances.
- Download an artifact over HTTP or HTTPS with credentials taken from secrets.
- Scale nodes in bulk with per-instance data, run one lifecycle operation on a filtered set of nodes, or recover unresolved nodes after a failed install.
- Create and install many deployments from one blueprint in a single workflow.

For infrastructure the plugin does not model, pair it with a product plugin.

---

## How it works

All operations run in the central deployment agent on the orchestrator. The plugin reaches targets over the network (REST, SSH, FTP), talks to the platform itself (secrets, deployments, executions), and reads or writes files on the orchestrator worker (blueprint files, keys, ISO images, downloads).

```mermaid
flowchart LR
    U[User / Portal] -->|deploy or run workflow| O[Dell Automation Platform<br/>Orchestrator]
    O -->|node operations<br/>and workflows| P[Utilities plugin<br/>central deployment agent]
    P -->|HTTP or HTTPS<br/>templated calls| R[REST APIs]
    P -->|SSH shell session| T[Hosts and<br/>network devices]
    P -->|FTP or FTPS| F[FTP servers]
    P -->|create, read, update| S[Platform secret store]
    P -->|local files| W[Orchestrator worker<br/>files, keys, ISOs, downloads]
    P -->|scale, filtered operations,<br/>rollback, batch| D[Deployments and<br/>node instances]
```

### Three kinds of building blocks

| Kind | How you use it | Examples |
|---|---|---|
| **Node types** | Add a node template. The plugin runs its lifecycle operations during install, update and uninstall | `dell.nodes.rest.Requests`, `dell.nodes.secrets.Writer`, `dell.nodes.CloudInit.CloudConfig` |
| **Workflows** | Run on an installed (or, for some, an uninstalled) deployment that imports the plugin | `scaleuplist`, `update_operation_filtered`, `rollback_deprecated`, `batch_deploy` |
| **Node-agnostic operation** | Map it as the `implementation` of any lifecycle operation of any node template | `external_resource.plugins_external_resource.tasks.download_external_resource` |

### Templates

Several modules render [Jinja](https://jinja.palletsprojects.com/) templates:

- **REST** templates are YAML files in the blueprint that list `rest_calls`. Values from the node `params`, the operation `params` and the node's current runtime properties are available as template variables. Values extracted from one call's response can be used in the next call.
- **Terminal** calls can render a blueprint template file or inline template text before sending the commands.
- **Files** are rendered with `template_variables` before they are written.

### Operations that are not repeated

The REST, Terminal, Cloud-init and FTP operations record each finished lifecycle operation in the `_finished_operations` runtime property. If the same operation runs again on that node instance (for example when a failed install is resumed), it is skipped unless you pass the operation input `force_rerun: true`. The `delete` operation clears all runtime properties of the instance. The RSAKey `delete` operation also clears all runtime properties.

---

## Capabilities

### Modules at a glance

| Module | Node types | Workflows and operations | Use it to |
|---|---|---|---|
| [REST](#rest) | `dell.nodes.rest.Requests`, `dell.nodes.rest.BunchRequests` | `hook_workflow_rest` | Call REST APIs from YAML templates and parse responses |
| [Files](#files) | `dell.nodes.File` | | Write a templated blueprint file on the orchestrator worker |
| [ISO and cloud-init](#iso-and-cloud-init) | `dell.nodes.CloudInit.CloudConfig`, `dell.nodes.resources.ModifiedIso` | | Render cloud-init, add files to an ISO image |
| [Configuration](#configuration) | `dell.nodes.ConfigurationLoader` | `configuration_update` | Hold shared parameters and push changes to consumer nodes |
| [Secrets](#secrets) | `dell.nodes.secrets.Writer`, `dell.nodes.secrets.Reader` | | Write and read platform secrets |
| [SSH key](#ssh-key) | `dell.nodes.keys.RSAKey` | | Generate an RSA key pair, optionally in the secret store |
| [Terminal](#terminal) | `dell.nodes.terminal.Raw` | `hook_workflow_terminal` | Run commands in an SSH shell session |
| [FTP](#ftp) | `dell.nodes.ftp` | | Upload files to an FTP or FTPS server |
| [Resource list](#resource-list) | `dell.nodes.resources.List`, `dell.nodes.resources.ListItem` | `reserve`, `return` operations | Hand out unique values from a pool |
| [Scale list](#scale-list) | | `scaleuplist`, `scaledownlist`, `update_operation_filtered` | Scale nodes in bulk, run an operation on filtered instances |
| [Rollback and alternative lifecycle](#rollback-and-alternative-lifecycle) | | `rollback_deprecated`, `alt_precreate`, `alt_create`, `alt_configure`, `alt_start`, `alt_poststart`, `alt_prestop`, `alt_stop`, `alt_delete`, `alt_postdelete` | Recover unresolved nodes, re-run one lifecycle step |
| [Suspend, resume and snapshots](#suspend-resume-and-snapshots) | | `suspend`, `resume`, `statistics`, `backup`, `restore`, `remove_backup` | Call freeze, snapshot and statistics operations of other plugins |
| [Hooks](#hooks) | | `hook_workflow_run_filtered`, `hook_workflow_rest`, `hook_workflow_terminal` | React to platform events |
| [Custom workflow](#custom-workflow) | | `batch_deploy`, `batch_install`, `batch_deploy_and_install` | Create and install many deployments from one blueprint |
| [External resource](#external-resource) | | `download_external_resource` operation | Download an HTTP or HTTPS artifact to the orchestrator worker |

### REST

`dell.nodes.rest.Requests` runs one REST template per lifecycle operation (`create`, `configure`, `start`, `stop`, `delete`). Set the template with the operation input `template_file`. `dell.nodes.rest.BunchRequests` runs a list of templates in one operation (input `templates`), and each entry can take values from earlier results.

A template is a YAML file with a `rest_calls` list. Each call sets `path`, `method`, optional `headers` and `payload`, and how to read the response:

| Template key | Purpose |
|---|---|
| `response_format` | `json` (default), `xml` or `raw` |
| `response_translation` | Maps fields of the response to names in `result_properties` |
| `response_expectation` | Path and regular expression the response must match. If it does not match, the operation is retried |
| `nonrecoverable_response` | Path and regular expression that fails the operation without retry |
| `recoverable_codes` | HTTP status codes that cause a retry instead of a failure |
| `hosts` | Overrides the node's hosts for this call |

Connection properties on the node: `host` or `hosts` (`hosts` overrides `host`. With several hosts, the platform's REST library picks the host, normally the first one that answers), `port` (`-1` means 80 or 443), `ssl`, `verify` (`true`, `false`, a CA file path or CA content), `cert`, `timeout`, `proxies`, and `params` (template variables).

Key limitations:
- Calls run from the orchestrator. The API must be reachable from there, directly or through `proxies`.
- Translated values are written to runtime properties as returned, including tokens. Anyone who can view the node instance can read them.
- Operations that finished once are skipped on a re-run unless `force_rerun: true` is set.
- `hook_workflow_rest` reads `template_file` from an absolute path on the orchestrator, not from the blueprint.

### Files

`dell.nodes.File` takes a file packaged in the blueprint (`resource_path`), renders it with `template_variables` if given, and writes it to `file_path` with `owner` and `mode`. `check_drift` compares existence, mode, owner and an MD5 hash of the content. `update` writes the file again. `delete` removes it.

Key limitations:
- The file is written on the machine that runs the operation. With this plugin's `central_deployment_agent` executor that is the orchestrator worker, not a remote VM. To place files on a remote host, use the [Fabric](../fabric-plugin/content.md) or [Ansible](../ansible-plugin/content.md) plugins, or the FTP or Terminal modules.
- `resource_path` must be a file in the blueprint package. An external URI is not supported.
- `mode` must be a plain integer such as `644`. `"0644"` and `0644` are not valid.
- Without `use_sudo`, the worker's service account must be allowed to change the owner of the file. `allow_failure` only covers a failed download of the blueprint file. If install continued past a failed download, uninstall fails because there is no file to delete.

### ISO and cloud-init

`dell.nodes.CloudInit.CloudConfig` turns `resource_config` (a dictionary) into a cloud-init document with the `header` line (default `#cloud-config`), optionally Base64-encoded (`encode_base64`). It writes `cloud_config` (the document), `json_config` and `resource_config`. A `write_files` entry whose `content` is a dictionary with `resource_type: file_resource` and `resource_name` is filled from a blueprint file (rendered with `template_variables` if given).

`dell.nodes.resources.ModifiedIso` copies an ISO image that is already on the orchestrator (`iso_path`) and adds `new_directories` and `new_files` (with `file_context`, and Rock Ridge, Joliet or UDF paths as needed). The result is written to `output_iso_path`, or to `<iso_path>.modified` if not set.

Key limitations:
- CloudConfig does not build an ISO. To present the document to a vSphere VM, pass `cloud_config` to `dell.nodes.vsphere.CloudInitISO` (see [vSphere](../vsphere-plugin/content.md)), or add it to an image with ModifiedIso.
- With `secrets.enabled: true`, the three values are stored as secrets named `<prefix>-resource_config`, `<prefix>-cloud_config` and `<prefix>-json_config` (the prefix defaults to the node instance ID) **instead of** runtime properties. Uninstall does not delete these secrets.
- ModifiedIso works only with files on the orchestrator worker. It does not download or upload images. Uninstall deletes the output ISO.
- ModifiedIso `check_drift` compares the node properties with the values recorded at install time. It does not inspect the ISO file.

### Configuration

`dell.nodes.ConfigurationLoader` parses `parameters_json` (a JSON string or a map) and stores the result as a dictionary in its `params` runtime property. Consumer nodes connect to it with `dell.relationships.load_from_config`. On `preconfigure` each consumer receives only the keys listed in its own `params_list` property, merged with its own `params` property, plus `old_params` and `diff_params` (the keys that changed).

The `configuration_update` workflow sends new values (`params`, a JSON string) to the loader, refreshes the consumers whose `params_list` contains a changed key, checks them with `is_alive` and then runs their `update` operation.

Key limitations:
- `parameters_json` defaults to an empty string, which is not valid JSON, so `configure` fails if you leave it unset. Always set it, for example to `{}`.
- Consumer nodes must be node types that define `params_list` and `params` properties, and implement `is_alive`, `configure` and `update`. This plugin does not provide such a consumer type.
- `node_types_to_update` defaults to two legacy example type names. Always set it to your consumer node types.
- In this release (3.2.6.1) the workflow's `merge_dict` parameter is not passed through to the loader. New values replace existing top-level keys. To deep-merge nested dictionaries, set the input `merge_dicts: true` on the loader's `configure` operation in the blueprint.

### Secrets

`dell.nodes.secrets.Writer` creates one secret per key in `entries`. Dictionaries and lists are stored as JSON. `variant` and `separator` (default `__`) build the secret name `<key><separator><variant>`. `check_drift` reports keys whose values changed or that no longer exist, without showing values. Uninstall deletes the secrets unless `do_not_delete` is `true`.

`dell.nodes.secrets.Reader` reads the secrets listed in `keys` (with the same `variant` and `separator` rules) into its `data` runtime property. JSON values are parsed. A value is available as `{ get_attribute: [<reader>, data, <key>, value] }`.

Key limitations:
- Create fails if a secret already exists, unless `update_if_exists` is `true`.
- The Reader stores secret **values** in its `data` runtime property, where anyone who can view the deployment can read them. Prefer `get_secret` where possible.
- The Writer's `create` operation stores the secret store's response for each key in `data` without masking it (`update` masks the `value` fields). Depending on what the platform returns, `data` can contain the secret values. Treat the Writer's `data` as sensitive.
- `logs_secrets: true` writes secret values to the execution log. Leave it `false` outside of testing.

### SSH key

`dell.nodes.keys.RSAKey` generates an RSA key pair. With `use_secret_store: true` (default) it stores the keys as secrets `<key_name>_private` and `<key_name>_public`. `key_name` defaults to `<deployment ID>-<node instance ID>`. With `use_secrets_if_exist: true` it reuses an existing pair with that name instead of creating one. The public key is also written to the `public_key_export` runtime property (operation input `store_public_key_material`, default `true`).

Key limitations:
- Only `algorithm: RSA` and OpenSSH format are supported. `comment`, `passphrase` and `unvalidated` are not implemented. The plugin logs an error and ignores them, so the private key is never encrypted.
- `private_key_path` and `public_key_path` are paths on the orchestrator worker. `public_key_path` defaults to `~/.ssh/id_rsa.pub`, and uninstall deletes the files it wrote. Set the paths explicitly.
- Uninstall deletes the secrets only if this node created them (`secrets_key_owner: true`). Reused secrets are kept.
- `use_secrets_if_exist` fails if only one of the two secrets exists.
- `store_private_key_material: true` puts the private key in the `private_key_export` runtime property. Avoid it.

### Terminal

`dell.nodes.terminal.Raw` opens an SSH shell session (`terminal_auth`: `ip`, `user`, `password` or `key_content`, `port`) and sends `calls`, passed as an input of each lifecycle operation. Each call is an `action` (commands as text), a `template` from the blueprint or a `template_text`, rendered with `params`. Lines are sent one at a time, and the output of a call can be saved to a runtime property with `save_to`. A call can also set its own `responses`, `promt_check`, `errors`, `warnings` and `criticals`, which replace the `terminal_auth` values for that call. The code also reads `terminal_auth.responses` as the default for all calls, although the plugin definition does not declare it. `hook_workflow_terminal` does the same from a workflow.

Key limitations:
- It is an interactive session, not a remote command runner. The plugin waits for a prompt (`promt_check`, default `#` or `$`) after each line. Set `promt_check` for devices with other prompts, and `exit_command` if `exit` does not close the session.
- If `ip` is a list, the first host that accepts the connection is used. If none does, the operation is retried. If `ip` is empty, the IP of the containing compute node is used.
- Output that matches `warnings` repeats the line (up to the call's `retry_count`, default 10, every `retry_sleep` seconds, default 15). Output that matches `errors` or `criticals` stops the call with an error.
- `store_logs: true` writes the full session to `/tmp/terminal-<execution>_<instance>_<workflow>.log` on the orchestrator worker. The log can contain sensitive output.

### FTP

`dell.nodes.ftp` uploads files to an FTP server (`resource_config`: `ip`, `port`, `user`, `password`, `tls` for FTPS, `ignore_host`). `files` maps a remote name to **inline content**. `raw_files` maps a remote name to a **file in the blueprint**. `check_drift` downloads each file and compares the content, and also reports files that were removed from the blueprint. `update` deletes removed files, then uploads all files again. Uninstall deletes the uploaded files. `check_drift` keeps the list of files to delete in the `files_to_delete` runtime property, which is not declared in the plugin definition.

Key limitations:
- Upload and compare only. The plugin does not download files for use elsewhere, create directories or set permissions.
- Files removed from the blueprint are deleted by `update` only after `check_drift` has recorded them in `files_to_delete`. The platform update flow runs `check_drift` first.

### Resource list

`dell.nodes.resources.List` holds a pool of values (`resource_config`, a list). Each `dell.nodes.resources.ListItem` connected with `dell.relationships.resources.reserve_list_item` takes the next free value into its `reservation` runtime property during `preconfigure`, and returns it on `unlink`. The List also has `reserve` and `return` operations (input `reservation_id`) for reservations made by workflows.

The relationship can also target a `dell.nodes.SharedResource` node that points to a deployment holding the List. The reservation is then made in that deployment. Set the relationship operation input `resources_list_node_id` to the List node ID there. If it is empty, the first List node found in that deployment is used.

Key limitations:
- Each reservation takes the first value in `free_resources`. Returned values are added to the end of `free_resources`, so after returns the order no longer matches `resource_config`. Reservation fails when the pool is empty.
- `update` with a changed list keeps reservations by position: the reservation at position *n* gets the new value at position *n*, and reservations beyond the end of the new list are released.
- ListItem and the reservation relationship always report drift, so every update refreshes the reservations.

### Scale list

`scaleuplist` adds node instances and sets runtime properties on each new instance. `scalable_entity_properties` maps a node name to a list of dictionaries: one new instance per dictionary. Which new instance receives which dictionary is not guaranteed. If the node is a member of a scaling group, the group is scaled. Each new instance also gets the modification ID in `_transaction_id` (`scale_transaction_field`), or `scale_transaction_value` if you set it.

`scaledownlist` removes the instances whose runtime property `scale_node_field` matches `scale_node_field_value`, optionally limited to `scale_node_name`. Instances that share the same transaction ID are removed together.

`update_operation_filtered` runs one operation (default `dell.interfaces.lifecycle.update`) on instances filtered by node ID, instance ID, type or a runtime property value, optionally in dependency order.

Key limitations:
- On failure, `rollback_on_failure: true` (default) uninstalls the instances that were just added and rolls back the modification.
- `scaledownlist` requires `scale_node_field`. If the scale-down fails and `force_remove` is `true` (default), the plugin uninstalls the matched instances directly and the workflow does not fail.
- `force_db_cleanup` has no effect and is deprecated.

### Rollback and alternative lifecycle

`rollback_deprecated` finds node instances left in `creating`, `configuring` or `starting` after a failed workflow. Instances in `starting` are stopped and returned to `configured`. Instances in `creating` or `configuring` are unlinked, deleted and returned to `uninitialized`. With `full_rollback: true` it uninstalls instead.

The `alt_*` workflows run a single lifecycle operation (`precreate`, `create`, `configure`, `start`, `poststart`, `prestop`, `stop`, `delete`, `postdelete`) on instances filtered by node ID, instance ID or type, in dependency order by default, with extra inputs from `operation_parms`.

Key limitations:
- `rollback_deprecated` is marked deprecated in this release.
- In this release `alt_start` fails with a missing `ignore_failure` argument, because the plugin definition does not declare that parameter for it. Use another `alt_*` workflow, such as `alt_configure` or `alt_create`, until this is fixed.
- With `full_rollback: true`, the second uninstall pass runs on **all** node instances of the deployment, whatever filters you set.
- The `alt_*` workflows only run the operation. They do not change node instance states.

### Suspend, resume and snapshots

These workflows run operations that **other** plugins implement on their nodes:

| Workflow | Runs |
|---|---|
| `suspend` | `dell.interfaces.freeze.suspend` (and the older `dell.interfaces.lifecycle.suspend`) |
| `resume` | `dell.interfaces.freeze.resume` (and the older `dell.interfaces.lifecycle.resume`) |
| `statistics` | `dell.interfaces.statistics.perfomance` |
| `backup` | `dell.interfaces.freeze.fs_prepare`, `dell.interfaces.snapshot.create`, `dell.interfaces.freeze.fs_finalize` |
| `restore` | `dell.interfaces.freeze.fs_prepare`, `dell.interfaces.snapshot.apply`, `dell.interfaces.freeze.fs_finalize` |
| `remove_backup` | `dell.interfaces.snapshot.delete` |

Key limitations:
- The Utilities plugin itself does not snapshot or suspend anything. A workflow is offered only when nodes in the deployment implement the required operations (for example `dell.nodes.vsphere.Server` implements the freeze and snapshot interfaces). The exception is `remove_backup`, which has no availability rules and is always offered.
- `backup` without `snapshot_name` uses `backup-<epoch seconds>`. `restore` and `remove_backup` require `snapshot_name`.
- Freeze operations run on non-compute nodes first, then on `dell.nodes.Compute` nodes. Finalize runs in the opposite order.

### Hooks

The hook workflows are intended to be started by a platform event hook, which passes the event (for example `deployment_id` and `workflow_id`) as `inputs`:

- `hook_workflow_run_filtered` checks `filter_by` rules against the event and the deployment's inputs, outputs and capabilities, then starts `workflow_for_run` on that deployment.
- `hook_workflow_rest` runs a REST template.
- `hook_workflow_terminal` runs terminal `calls`.

`logger_file` copies the log to a file on the orchestrator worker. `client_config` lets `hook_workflow_run_filtered` connect with other platform credentials. `workflow_params` is passed to the platform's start-execution call as keyword arguments, so put the inputs of `workflow_for_run` under a `parameters` key:

```yaml
workflow_for_run: update_operation_filtered
workflow_params:
  parameters:
    node_ids: [register_site]
```

Key limitations:
- `workflow_for_run` defaults to `uninstall`. Always set it, and always set `filter_by`.
- An event without `deployment_id` is ignored.

### Custom workflow

`batch_deploy` creates one deployment from `blueprint_id` for each entry in `parent_deployments`, in a deployment group (`group_id`). `batch_install` installs all deployments in a group. `batch_deploy_and_install` does both.

Key limitations:
- The workflows are available only when the deployment they run on has no active node instances.
- Each new deployment receives an input named `deployment` set to its parent deployment ID, so the child blueprint must declare a `deployment` input.
- Without `group_id`, the group is named `<blueprint_id>-group` (or `-group-<n>` if deployments already exist). Without `new_deployment_ids`, deployments are named `<group_id>-0`, `<group_id>-1`, and so on.
- `inputs` and `labels` are matched to parents by position.
- `add_parent_labels` is declared only on `batch_deploy_and_install`. Setting it together with `labels` adds the labels twice.

### External resource

`download_external_resource` is not tied to a node type. Map it as the implementation of any lifecycle operation. It downloads `source_path` (HTTP or HTTPS) into `dir` on the orchestrator worker and **appends** the local path to the `downloaded_resource_path` list. Archives (`file_type` `zip`, `tar`, `tar.gz` or `tgz`) are extracted, and the path of the extracted directory is recorded. Authentication is a bearer `token` or `username` and `password`. Extra `headers` can be added.

Key limitations:
- The file is only on the orchestrator worker. Only operations that run there can use it.
- When both `token` and `username`/`password` are given, the token wins. An `Authorization` header in `headers` is overwritten by the authentication settings.
- HTTP 401 and 404 fail the operation without retry.
- The operation does not delete downloaded files on uninstall.

### Workflows

| Workflow | Module | Purpose |
|---|---|---|
| `configuration_update` | Configuration | Send new parameters to the loader and update affected consumer nodes |
| `suspend` / `resume` | Suspend | Run freeze or suspend and resume operations on nodes that support them |
| `statistics` | Suspend | Run the statistics operation on nodes that support it |
| `backup` / `restore` / `remove_backup` | Suspend | Create, apply or delete snapshots on nodes that support them |
| `scaleuplist` | Scale list | Add instances with per-instance runtime properties |
| `scaledownlist` | Scale list | Remove instances selected by a runtime property value |
| `update_operation_filtered` | Scale list | Run one operation on filtered node instances |
| `hook_workflow_run_filtered` | Hooks | Start a workflow when an event matches filters |
| `hook_workflow_rest` | Hooks | Run a REST template from an event |
| `hook_workflow_terminal` | Hooks | Run terminal calls from an event |
| `alt_precreate` … `alt_postdelete` (9 workflows) | Rollback | Run one lifecycle operation on filtered instances |
| `rollback_deprecated` | Rollback | Return unresolved instances to a resolved state, or uninstall |
| `batch_deploy` / `batch_install` / `batch_deploy_and_install` | Custom workflow | Create and install a group of deployments |

Full parameters for each workflow are in [Operations](operations.md).

### Relationships

| Relationship | From → To | Purpose |
|---|---|---|
| `dell.relationships.load_from_config` | Consumer node → `ConfigurationLoader` | Copies the keys in the consumer's `params_list` into its `params` on `preconfigure` |
| `dell.relationships.resources.reserve_list_item` | `ListItem` → `List` or `SharedResource` | Reserves the next free value on `preconfigure`, returns it on `unlink`. Operation input `resources_list_node_id` for a `SharedResource` target |

---

## Inputs at a glance

The full property tables are on the [Inputs](inputs.md) page.

| Property | Applies to | Notes |
|---|---|---|
| `host` / `hosts`, `port`, `ssl`, `verify`, `cert`, `timeout`, `proxies`, `params` | REST node types | `hosts` overrides `host`. `port: -1` uses 80 or 443. `verify` accepts `false`, a CA path or CA content |
| `template_file`, `params`, `save_path`, `remove_calls`, `prerender`, `force_rerun`, `retry_count`, `retry_sleep` | `rest.Requests` operation inputs | Template path in the blueprint. Results go to `save_path` or straight to runtime properties |
| `templates`, `auth` | `rest.BunchRequests` operation inputs | A list of templates (`template_file`, `params`, `params_attributes`, `save_to`, `prerender`, `remove_calls`). `auth` is merged over the node's connection properties |
| `resource_config`, `header`, `encode_base64`, `secrets` | `CloudInit.CloudConfig` | `secrets.enabled`, `prefix`, `overrides` |
| `iso_path`, `output_iso_path`, `new_directories`, `new_files` | `resources.ModifiedIso` | Paths on the orchestrator worker |
| `resource_config` (`resource_path`, `file_path`, `owner`, `mode`, `template_variables`, `use_sudo`, `allow_failure`) | `File` | `mode` as a plain integer, for example `644` |
| `entries`, `keys`, `variant`, `separator`, `update_if_exists`, `do_not_delete`, `logs_secrets` | `secrets.Writer` / `secrets.Reader` | `separator` defaults to `__` |
| `resource_config` (`key_name`, `bits`, `algorithm`, `openssh_format`, `private_key_path`, `public_key_path`), `use_secret_store`, `use_secrets_if_exist` | `keys.RSAKey` | `bits` defaults to 2048 |
| `terminal_auth` (`ip`, `user`, `password`, `key_content`, `port`, `promt_check`, `errors`, `warnings`, `criticals`, `exit_command`, `smart_device`, `store_logs`) | `terminal.Raw`, `hook_workflow_terminal` | Commands go in the operation input `calls` |
| `resource_config` (`ip`, `port`, `user`, `password`, `tls`, `ignore_host`), `files`, `raw_files` | `ftp` | `files` is inline content, `raw_files` are blueprint files |
| `resource_config` | `resources.List` | The pool, as a list |
| `parameters_json` | `ConfigurationLoader` | JSON string or map |

Take credentials from platform secrets rather than typing them into the blueprint:

```yaml
terminal_auth:
  ip: 192.0.2.40
  user: { get_secret: [switch_credentials, username] }
  password: { get_secret: [switch_credentials, password] }
```

## Outputs at a glance

The plugin writes runtime properties that later nodes, outputs and capabilities can read with `get_attribute`. Most names are set at runtime, so the scan on the [Outputs](outputs.md) page finds only some of them. The list below comes from the plugin definition and code.

| Runtime property | Node type or operation | Meaning |
|---|---|---|
| `result_properties`, `calls` | `rest.Requests`, `rest.BunchRequests` | Values extracted by `response_translation`, and the record of calls made. Placed under `save_path` / `save_to` if set. With `remove_calls: true` the values are written directly |
| `cloud_config`, `json_config`, `resource_config` | `CloudInit.CloudConfig` | Rendered document, JSON form, merged configuration. Stored as secrets instead when `secrets.enabled` is `true` |
| `modified_iso_path`, `output_iso_path`, `iso_path`, `new_directories`, `new_files` | `resources.ModifiedIso` | Path of the new ISO, and the inputs used to build it |
| `params` | `ConfigurationLoader`, consumers | Current parameters, as a dictionary parsed from `parameters_json` (the plugin definition declares a string). On consumers it also contains `old_params` and `diff_params` |
| `data` | `secrets.Writer`, `secrets.Reader` | Writer: result of the secret writes, by key. After `create` it is not masked and can contain secret values. Reader: secret values by key |
| `do_not_delete` | `secrets.Writer` | Whether uninstall keeps the secrets |
| `secret_key_name`, `secrets_key_owner` | `keys.RSAKey` | Secret base name, and whether this node created the secrets |
| `public_key_export`, `private_key_export` | `keys.RSAKey` | Key material, if the `store_*_key_material` inputs allow it |
| `private_key_path`, `public_key_path` | `keys.RSAKey` | Key files written on the orchestrator worker |
| `files`, `files_to_delete` | `ftp` | Names of uploaded files, and files that `check_drift` found removed from the blueprint (deleted by the next `update`) |
| `free_resources`, `reservations`, `resource_config` | `resources.List` | Remaining values, reservations, current pool |
| `reservation` | `resources.ListItem` | The value reserved for this instance |
| `downloaded_resource_path` | `download_external_resource` | List of local paths, one per download, in order |
| `_transaction_id` | Instances added by `scaleuplist` | Groups instances created in one scale-up (name set by `scale_transaction_field`) |
| `_finished_operations` | REST, Terminal, Cloud-init, FTP | Lifecycle operations already completed on this instance. The plugin definition declares it only on `terminal.Raw` |
| Any `save_to` name | `terminal.Raw` calls | Output of that call |

---

## Limitations and what the plugin does not do

Plan blueprints around these behaviours:

**Where things run**
- Everything runs in the central deployment agent on the orchestrator. REST APIs, SSH hosts and FTP servers must be reachable from there.
- `dell.nodes.File`, ModifiedIso, RSAKey key files and downloads read and write the **orchestrator worker's** filesystem, not a target VM.
- The plugin does not install agents, copy files to remote hosts over SSH, or run scripts on targets other than through a Terminal shell session.

**Secrets and sensitive data**
- REST results, the Secrets Reader `data`, and (if enabled) RSAKey `private_key_export` are stored in runtime properties in clear text.
- `logs_secrets` on the Writer and `store_logs` on Terminal can write sensitive values to logs or files.
- RSAKey cannot encrypt the private key (`passphrase` is not implemented).

**What uninstall does and does not remove**
- Removed: Writer secrets (unless `do_not_delete`), RSAKey secrets and key files it created, uploaded FTP files, the File target, the ModifiedIso output ISO.
- Kept: CloudConfig secrets, downloaded files, and anything a REST or Terminal call changed on the target. Undo those with a `delete` (or `stop`) template or `calls` of your own.

**Behavioural details**
- Finished REST, Terminal, Cloud-init and FTP operations are skipped on a re-run of the same instance unless `force_rerun: true`.
- Only some node types support `check_drift` and `update`: File, FTP, Secrets Writer and Reader, List, ListItem and ModifiedIso. REST, Terminal, CloudConfig, ConfigurationLoader and RSAKey do not.
- ModifiedIso drift compares recorded values, not the ISO file.
- The suspend, resume, statistics and snapshot workflows depend on operations from other plugins.
- `configuration_update` does not apply its `merge_dict` parameter in this release.
- `scaledownlist` with `force_remove: true` can end successfully even when the deployment modification failed.
- `rollback_deprecated` is deprecated. With `full_rollback: true` it uninstalls every node instance.
- `hook_workflow_run_filtered` starts `uninstall` unless `workflow_for_run` is set.

---

## Prerequisites

- Network access from the orchestrator to the REST APIs, SSH hosts and FTP servers you target, directly or through a proxy.
- Credentials for those targets stored as platform secrets.
- For REST, File, FTP `raw_files`, CloudConfig `file_resource` entries and Terminal templates: the template or file packaged in the blueprint.
- For ModifiedIso: the source ISO already on the orchestrator worker, for example downloaded first with `download_external_resource`.
- For the suspend, resume, statistics and snapshot workflows: nodes from a plugin that implements the freeze, snapshot or statistics interfaces.
- For `batch_deploy`: the child blueprint uploaded, and declaring a `deployment` input.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:utilities-plugin?version=>=3.2.6.1,<4.0.0.0
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
