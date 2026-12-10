---
title: "Utilities Plugin: Troubleshooting"
---

# Utilities Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

Check these runtime properties on the node instance before reading logs:

| Runtime property | Node type or workflow | Tells you |
|---|---|---|
| `_finished_operations` | REST, Terminal, Cloud-init, FTP | Which lifecycle operations already completed. Completed operations are skipped on a re-run |
| `result_properties`, `calls` | `rest.Requests`, `rest.BunchRequests` | Values extracted from responses, and the calls that were made (unless `remove_calls` is `true`) |
| Your `save_path` / `save_to` key | REST, Terminal | Where results were written instead of the top level |
| `cloud_config` | `CloudInit.CloudConfig` | The rendered document. Missing when `secrets.enabled` is `true` |
| `data` | `secrets.Reader`, `secrets.Writer` | What was read or written, by key. Both can contain secret values |
| `secret_key_name`, `secrets_key_owner` | `keys.RSAKey` | The secret base name, and whether this node created the secrets |
| `files`, `files_to_delete` | `ftp` | Files the node uploaded, and files `check_drift` marked for deletion by the next `update` |
| `free_resources`, `reservations` | `resources.List` | What is left in the pool and who holds what |
| `reservation` | `resources.ListItem` | The value this instance holds |
| `downloaded_resource_path` | `download_external_resource` | Local paths of downloads, as a list |
| `_transaction_id` | Instances added by `scaleuplist` | Which scale-up created the instance |

Other places:
- **Execution log.** Drift reports from `check_drift` list changed items (for secrets, without values).
- **Terminal session log.** With `terminal_auth.store_logs: true`, the full session is in `/tmp/terminal-<execution>_<instance>_<workflow>.log` on the orchestrator worker.
- **Hook log file.** The hook workflows copy their log to `logger_file` if you set it.

## Common problems

### REST

| Symptom | Likely cause | What to do |
|---|---|---|
| Log says `No template file provided` and nothing is called | `template_file` is not set on that lifecycle operation | Set `template_file` in the operation `inputs`, with a path inside the blueprint |
| Connection or TLS error | API not reachable from the orchestrator, wrong `port` / `ssl`, or server certificate not trusted | Check routing or `proxies`. Set `verify` to the CA certificate content or path. Use `verify: false` only for testing |
| `Response code <n> defined as recoverable` | The API returned a code listed in `recoverable_codes` | The platform retries the operation. Check the API if it never succeeds |
| `does not match regexp ... from response_expectation` | The response has not reached the expected value yet | Expected while polling. If it never matches, correct the path or regular expression |
| `matches regexp ... from nonrecoverable_response` | The response matched the failure pattern | Fix the cause on the target, then re-run with `force_rerun: true` |
| Template variable is empty | Name not in node `params`, operation `params` or runtime properties, or a previous call did not translate it | Check `response_translation` of the earlier call, and the spelling in <!-- {% raw %} -->`{{ }}`<!-- {% endraw %} --> |
| Values not where expected | `save_path` or `remove_calls` changes the location | See the location table in [Use cases](use-cases.md#1-call-a-rest-api-and-parse-the-response) |
| Operation does nothing on a second run | It is already in `_finished_operations` | Pass `force_rerun: true` as an operation input |
| `hook_workflow_rest` cannot find the template | `template_file` there is an absolute path on the orchestrator worker | Use an absolute path that exists on the worker |

### Terminal

| Symptom | Likely cause | What to do |
|---|---|---|
| `please check your credentials, ip or user not set` | `terminal_auth.ip` or `user` missing, and the node is not contained in a compute node with an IP | Set `ip` and `user` |
| Operation retried with `Let's try one more time?` | None of the addresses in `ip` accepted the SSH connection | Check reachability from the orchestrator, port, and credentials (`password` or `key_content`) |
| Command hangs until timeout | The device prompt is not `#` or `$` | Set `promt_check` to the device prompts. Use `smart_device: true` for devices that need the shell extension |
| Command repeated many times | Output matched a `warnings` pattern | Expected for transient warnings. Adjust `warnings`, or the call's `retry_count` and `retry_sleep` |
| Session does not close | `exit` is not the right command on this device | Set `exit_command` |

### Secrets and SSH keys

| Symptom | Likely cause | What to do |
|---|---|---|
| `The key <name> exists, but update_if_exists is False.` | A secret with that name already exists | Set `update_if_exists: true`, or use a `variant` to make names unique |
| Reader value is a dictionary, not the secret | `data.<key>` holds the secret record | Read `data.<key>.value` |
| `Only RSA algorithm is supported` / `Only OpenSSH format is supported` | `algorithm` or `openssh_format` changed | Use `algorithm: RSA` and leave `openssh_format` unset or `true` |
| `Must provide private_key_path when use_secret_store is false` | No place to keep the private key | Enable `use_secret_store`, or set `private_key_path` |
| `Cant enable "use_secrets_if_exist" ...` | `use_secrets_if_exist` without `use_secret_store` | Enable both |
| `Cant use existing secrets ... only one of them exists` | Only `<key_name>_private` or `<key_name>_public` exists | Delete the leftover secret or create the missing one |
| Error log `Property "passphrase" not implemented.` | `passphrase`, `comment` or `unvalidated` set | Remove them. They are ignored |
| Log says `You should run delete before run create` and no key is created | The instance already has key runtime properties | Uninstall the node first |
| Secrets still present after uninstall | `do_not_delete: true`, or RSAKey reused secrets it did not create | Expected. Delete them in the secret store if no longer needed |

### Files, ISO and cloud-init

| Symptom | Likely cause | What to do |
|---|---|---|
| File not found on the target VM | `dell.nodes.File` writes on the orchestrator worker | Use Fabric, Ansible, FTP or Terminal to place files on remote hosts |
| `Property owner must be one of the following formats` | `owner` is not `user` or `user:group` | Correct `owner` |
| `Sudo command failed` | The worker's service account cannot run `sudo` for `cp`, `chown` or `chmod` | Remove `use_sudo`, or choose a `file_path` the account can write |
| Wrong permissions | `mode` given as `"0644"` or `0644` | Use a plain integer, for example `644` |
| `get_attribute` on `cloud_config` is empty | `secrets.enabled: true` stores the document as secret `<prefix>-cloud_config` | Read the secret, or disable `secrets.enabled` |
| ModifiedIso fails to read the source | `iso_path` is not a file on the orchestrator worker | Download it first, for example with `download_external_resource` |
| ModifiedIso fails on a new file or directory | Path keys that do not match the image format | Use `joliet_path` only for Joliet, `rr_name` and `file_mode` only for Rock Ridge, `udf_path` only for UDF |

### FTP and downloads

| Symptom | Likely cause | What to do |
|---|---|---|
| Uploaded file contains a path instead of content | `files` and `raw_files` swapped | `files` takes inline content, `raw_files` takes a blueprint file path |
| File removed from the blueprint is still on the server | `update` deletes only files that `check_drift` recorded in `files_to_delete` | Run the platform update flow, which runs `check_drift` first |
| Download fails immediately with 401 or 404 | Wrong credentials or URL. These codes are not retried | Check `source_path` and the secrets used for `token` or `username` / `password` |
| Basic authentication ignored | `token` is also set and takes precedence | Remove `token` |

### Resource list and scaling

| Symptom | Likely cause | What to do |
|---|---|---|
| `Reservation has failed, because there are no available resources right now.` | The pool is empty | Add values to `resource_config` and run update, or scale in first |
| `The "resource_config" property must be of type: list` | The List was given a dictionary or string | Provide a YAML list |
| `reservation_id already taken.` | The `reserve` operation was called with an ID already in `reservations` | Use a new ID, or `return` the old one first |
| `Empty list of scale nodes` / `You use wrong value for 'scalable_entity_properties'` | Not a map of node name to a list of dictionaries | Use `{ <node>: [ {..}, {..} ] }`. One dictionary per new instance |
| `No scalable entity named <name> was found` | Node or group name typo | Use the node ID or the scaling group name |
| `You should provide scale_node_field ...` | `scaledownlist` needs a field to match | Set `scale_node_field` and `scale_node_field_value` |
| `Empty list for instances for remove.` | No instance matched the filter | Check the runtime property path and value on the instances |
| More instances removed than expected | Matched instances share a `_transaction_id` with others from the same scale-up | Set `scale_transaction_field: ''` |
| Scale-down "succeeded" but log shows `Scale down based on transaction failed` | The modification failed and `force_remove` uninstalled the instances directly | Check those instances and the targets. Set `force_remove: false` to keep the failure visible |

### Workflows

| Symptom | Likely cause | What to do |
|---|---|---|
| `suspend`, `backup` or similar not offered | No node in the deployment implements the required operations | These workflows need nodes from a plugin that implements the freeze, snapshot or statistics interfaces. `remove_backup` is always offered, but does nothing useful without such nodes |
| `Backup name must be provided.` | `restore` or `remove_backup` without `snapshot_name` | Pass the name used by `backup` (default `backup-<epoch seconds>`) |
| `configuration_update` changes nothing | Consumer type not in `node_types_to_update`, no `load_from_config` relationship to `configuration_node_id`, or no changed key in the consumer's `params_list` | Fix the three settings. `node_types_to_update` has legacy defaults |
| Nested configuration replaced instead of merged | The workflow's `merge_dict` is not applied in this release | Set `merge_dicts: true` on the loader's `configure` operation in the blueprint |
| `hook_workflow_*`: `Called with wrong context` | The function was called as a node operation | Run it as a workflow or from a platform hook |
| Hook did nothing, log shows `Event ... skipped by ... rule` | `filter_by` did not match the event | Check each `path` against the event, `deployment_inputs`, `deployment_outputs` and `deployment_capabilities` |
| Hook uninstalled a deployment | `workflow_for_run` was left at its default, `uninstall` | Always set `workflow_for_run` |
| `batch_deploy` not offered | The deployment has active node instances | Run it on a deployment that has not been installed |
| `The parent_deployments parameter is not properly formatted` | Not a list | Pass a list of deployment IDs |
| Child deployment creation fails on inputs | The plugin adds an input `deployment` with the parent ID | Declare a `deployment` input in the child blueprint |
| Labels appear twice on child deployments | `labels` and `add_parent_labels` set together on `batch_deploy_and_install`, the only workflow that declares `add_parent_labels` | Use one or the other |
| `alt_start` fails with a missing `ignore_failure` argument | The plugin definition does not declare `ignore_failure` for `alt_start` in this release | Use another `alt_*` workflow, such as `alt_configure` or `alt_create` |
| `configure` of `ConfigurationLoader` fails with a JSON decode error | `parameters_json` left at its default, an empty string | Set `parameters_json`, for example to `{}` |
| State unchanged after an `alt_*` workflow | The `alt_*` workflows run the operation only | Use install, uninstall or `rollback_deprecated` to change states |

## Rolling back

- **After a failed install:** run `rollback_deprecated` with `full_rollback: false`, limited with `node_ids` if needed. Instances in `starting` return to `configured`, and instances in `creating` or `configuring` are deleted and return to `uninitialized`. Then fix the cause and run install again. See [use case 5](use-cases.md#5-recover-from-a-failed-install).
- **Full reset:** `full_rollback: true` uninstalls every node instance of the deployment, whatever filters you set.
- **Scaling:** `scaleuplist` and `scaledownlist` roll back the deployment modification on failure while `rollback_on_failure` is `true` (default).
- **Not reversed by uninstall:** changes made on targets by REST and Terminal calls (unless your `delete` or `stop` template or `calls` undo them), CloudConfig secrets, downloaded files, and secrets with `do_not_delete: true`.
