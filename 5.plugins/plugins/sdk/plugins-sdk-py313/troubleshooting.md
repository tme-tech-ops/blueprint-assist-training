---
title: "Plugins SDK: Troubleshooting"
---

# Plugins SDK: Troubleshooting

> **Back to:** [Plugins SDK overview](content.md)

## Where to look first

| What | Where |
|---|---|
| Operation log | The deployment's execution log. The SDK logs connection choices, rendered REST calls and process output at debug level, with passwords masked |
| Session transcript | `log_file_name` on a terminal connection writes output to that file and input to `<file>.in`. Both can contain secrets |
| Temporary files | Kept for inspection when `client_config.debug` is true, or when the instance uses a debug node |
| Instance directory | `get_node_instance_dir()` shows where the plugin keeps binaries and generated files on the orchestrator worker |

## Common problems

### Core

| Symptom | Likely cause | Fix |
|---|---|---|
| `NotInContext` or a missing `ctx` error | A context-bound helper ran outside an operation, such as at import time or in a plain unit test | Call helpers from operation code. In tests, supply a mock context |
| `ResourceDoesNotExist` | The node expects an existing resource and `create_if_missing` is false | Create the resource, correct the identifier, or enable `create_if_missing` |
| `ExistingResourceInUse` | The resource exists, was not expected, and `use_if_exists` is false | Set `use_if_exists`, or choose a different name |
| Delete does not remove a resource | The resource was adopted rather than created, so the delete is skipped on purpose | Remove it in the target system, or let the plugin create it next time |
| `No deployment directory found!` or `No blueprint directory found!` | The directory is not on the orchestrator worker yet | Retry once the deployment environment is ready. Check the deployment ID |
| Install fails after repeated waits with a message about the deployment environment | The child deployment's environment was still being created after 15 attempts, 5 seconds apart | Retry the install. Check the child deployment's creation status |
| A secret comes back empty | The secret belongs to another user and the caller cannot read it | The SDK falls back to the evaluated node value when it can. Otherwise share the secret or run as an authorised user |
| Download fails and the file is gone, in strict mode | The artifact differs from the published digest, or the algorithm is wrong | Confirm the digest and `checksum_algorithm`. Fetch the artifact again. Do not switch to `skip` to hide a real mismatch |
| Download fails with a 401 or 404 message | Bad credentials or URL. The message names the URL and status, not the credentials | Check the URL and the `username`, `password` or `token` values |
| Git clone fails with a permission or host-key message | Missing key access, or the host is not in the known hosts | Add the key for the orchestrator user. For host-key errors, the SDK retries once after adding the host automatically |
| A tool stops with no output | The process was idle longer than the maximum | Raise `general_executor_process.max_sleep_time` on the node |
| Secrets visible in a log | The key is not in the sensitive list | Add the key name to `sensitive_keys` on `SecureLogger`, or pass the variable in `masked_env_vars` |

### REST

| Symptom | Likely cause | Fix |
|---|---|---|
| `Response_format ... is not supported` | Unknown `response_format` | Use `auto`, `json`, `xml`, `text` or `raw` |
| `Response ... had to be list` | `response_expectation` or `nonrecoverable_response` is not a list | Write it as a list, for example `[status, '^ready$']` |
| `No key or index ... in json` | The key path in a response check does not exist in the reply | Compare the path with a real response. Raw JSON is in the debug log |
| A translation stores `None` | With `v3`, the response path is missing | Check the path and the response format |
| Translation stores nothing | `auto` picked `v1` or `v2` for rules written in `v3` shape | Set `translation_format: v3` |
| Operation keeps retrying on a status code | The code is in `recoverable_codes` | Remove it or fix the server-side cause |
| HTTP error on a status you consider success | The code is not in `successful_codes` | Add it |
| Template error mentioning `resource_callback` | `payload_raw` or `files_raw` used without a callback | Pass a callback that reads blueprint resources |
| Connection error on every host | All hosts in `hosts` failed. The last error is raised | Check addresses, ports and `ssl`. Set `retry_on_connection_error` if the service is still starting |

### Terminal

| Symptom | Likely cause | Fix |
|---|---|---|
| Authentication or timeout error on connect | Wrong credentials or port, or the device needs more than the 5 second connect timeout | Verify the address, user and secret. Check reachability from the orchestrator |
| The session hangs waiting for a prompt | `prompt_check` does not match the device prompt | Add the real prompt string. Inspect the transcript from `log_file_name` |
| A command waits at a question | The question text is not in `responses` | Add an item whose `question` matches the text |
| `RecoverableWarning`, `RecoverableError` or `NonRecoverableError` with the response text | An example string matched at the start of a line | Check the output. Adjust the example lists if a normal line matches |
| Key login fails | The key is not RSA, or the text is damaged | Use an RSA private key, or password login |
| NETCONF reply is empty or framing fails | The session uses 1.1 framing but `current_level` is still 1.0 | Set `current_level` to the 1.1 capability after reading the capabilities |

### Kubernetes

| Symptom | Likely cause | Fix |
|---|---|---|
| `Host parameter is required` | No host from `client_config`, `api_options` or the shared cluster | Set `host` or `configuration.api_options.host` |
| Error saying `api_options` and the platform connection parameters are mutually exclusive | Both were set | Use one form |
| `Cannot initialize kubeconfig with ... configuration` | The chosen kubeconfig source is empty, or the file path is wrong | Check `blueprint_file_name`, `manager_file_path` or `file_content` |
| Invalid host error requiring `http(s)://<ip>:<port>` | The resolved host has no scheme or port | Provide a full URL |
| Resource never becomes ready | The kind's readiness rule is not met, so the operation retries | Look at the status in the log and at the resource in the cluster |
| Certificate warnings or no TLS verification behind a proxy | By design, the SDK disables TLS verification whenever a proxy is used | Connect without a proxy if you need verification |
| `Invalid proxy_settings, target_ip was provided, but service_tag is missing` | Deprecated proxy form with only part of its fields | Move to `proxies`, or complete the old fields |

## Rollback and cleanup

- Temporary kubeconfig and CA files are removed when the wrapped Kubernetes function raises, unless debug is on.
- `RawConnection` and `NetConfConnection` do not roll anything back on the device. Put cleanup commands in a `finally` block or in the uninstall operation.
- Downloads that fail a strict checksum check are deleted.
