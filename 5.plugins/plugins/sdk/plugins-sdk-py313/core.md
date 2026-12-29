---
title: "Plugins SDK: Core (plugins_sdk)"
---

# Core SDK (`plugins_sdk`)

> **Back to:** [Plugins SDK overview](content.md) · [Plugin index](../../../index.md)

| Item | Value |
|---|---|
| Distribution | `plugins_sdk_py313` |
| Version documented | **1.0.0.4** |
| Requires | `requests`, `pyyaml>=6.0.1`, `xmltodict`, `pycdlib`, `psutil`, `paramiko>=2.7.1`, `packaging`, `jinja2>=3.1.6`, and the platform's common runtime library |

The core package holds everything that is not specific to one protocol. The sections below group the public functions by task. Signatures are as released in this version.

---

## Module map

| Module | What it provides |
|---|---|
| `utils` | Context helpers, platform lookups, intrinsic-function resolution, labels and sites, deployment creation, resource-lifecycle decision helpers, subprocess and file helpers |
| `exceptions` | SDK exception types shared by the REST and terminal packages |
| `filters` | Response translation, text shortening, password obfuscation, Jinja rendering |
| `secure_logging` | `SecureLogger`, a logger wrapper that masks sensitive keys |
| `secure_property_management` | Read and store properties with secrets resolved |
| `processes` | Run an external process with live output, sleep detection and retry or abort control |
| `cli_tool_base` | `CliTool`, a base class for plugins that wrap a command-line binary |
| `resource_downloader` | Download and unpack HTTP, HTTPS and git sources |
| `verify_hashes` | Checksum generation and artifact verification |
| `oxy` | Resolve the endpoint, proxy and headers used to reach a managed target |
| `key_manager` | Load RSA and ECDSA private keys |
| `ftp`, `iso9660`, `ovf`, `hcl`, `clean_json` | FTP/FTPS upload, ISO creation and modification, OVF parsing, HCL conversion, JSON clean-up |
| `deprecation` | Warn when a deprecated node or relationship type is in use |
| `importer` | Import hooks for loading plugin code from a directory |

---

## Context helpers

| Function | Purpose |
|---|---|
| `get_ctx_instance(_ctx=None, target=False, source=False)` | Node instance for the current operation. In a relationship operation, returns the source instance unless `target=True` |
| `get_ctx_node(_ctx=None, target=False)` | Node for the current operation, with the same source/target rule |
| `get_ctx_plugin()` | Plugin-level properties, or an empty dict |
| `get_deployment_id_from_ctx()` | Deployment ID from an operation or workflow context. Raises `NonRecoverableError` when neither is available |
| `get_client_config(ctx_plugin, ctx_node, ctx_instance, alternate_key)` | Merge client configuration. Precedence is plugin properties, then node `client_config`, then instance runtime `client_config`, with an optional alternate key such as a cloud-specific config block |
| `get_node_instance_dir(target=False, source=False, source_path=None)` | Create and return the per-instance working directory on the orchestrator worker. Use it for binaries, templates and generated files |
| `get_deployment_dir(deployment_name=None, deployment_id=None)` | Deployment directory on the worker. Raises `NonRecoverableError` when none is found |
| `get_blueprint_dir(blueprint_id=None, target_dir=None)` | Blueprint directory, downloading the blueprint into `target_dir` when it is not already present |

---

## Platform lookups

Functions marked **REST** are wrapped with `@with_rest_client`: they use the platform REST client and accept an optional `rest_client=` argument for testing.

| Function | Returns |
|---|---|
| `get_secret(secret_name, path=None)` **REST** | Secret value. `path` selects a key inside a JSON secret |
| `create_secret(create_kwargs)` **REST** | Creates a secret. Returns the client error instead of raising when creation fails |
| `get_input(input_name, path)` **REST** | A deployment input, optionally a nested value |
| `get_attribute(node_id, runtime_property, deployment_id, path)` **REST** | A runtime property of the first instance of a node |
| `get_sys(sys_type, property, deployment_id)` **REST** | System property for `tenant` or `deployment` |
| `get_capability(target_dep_id, capability, path)` **REST** | A capability of another deployment |
| `get_label(label_key, label_val_index, deployment_id)` **REST** | A label value by key and index |
| `get_node(deployment_id, node_id)`, `get_node_evaluated(...)` **REST** | Node definition, as stored (secrets hidden) or evaluated |
| `get_node_instance(node_instance_id)` **REST** | Node instance |
| `get_node_instances_by_type(node_type, deployment_id)` **REST** | Instances of a node type in a deployment |
| `get_deployment(deployment_id)`, `get_deployments_from_blueprint(blueprint_id)`, `get_deployments_from_group(group)` **REST** | Deployment objects |
| `get_parent_deployment(deployment_id)` **REST** | Parent deployment |
| `get_ne_version()` **REST** | Platform version string. Falls back to a default when the version cannot be parsed |
| `v1_gteq_v2(v1, v2)` | Semantic version comparison |

### Intrinsic functions

`resolve_intrinsic_functions(prop, dep_id=None)` resolves a property value that contains an intrinsic function, recursing into nested dicts and lists. `resolve_value`, `resolve_args` and `desecretize_client_config(config)` build on it.

Supported functions: `get_secret`, `get_input`, `get_attribute`, `get_sys`, `get_capability`, `get_environment_capability`, `get_label`, `string_find`, `string_replace`, `string_split`, `string_lower`, `string_upper`, `concat` and `merge`.

`CommonSDKSecret` and `IntrinsicFunction` represent unresolved secrets. Use `desecretize_client_config` on a `client_config` before opening a connection. This is what makes `{ get_secret: my_secret }` work inside a connection block.

---

## Labels and sites

| Function | Purpose |
|---|---|
| `get_deployment_labels(deployment_id)` | Labels as a dict |
| `add_new_label(key, value, deployment_id)`, `add_new_labels(new_labels, deployment_id)` | Add or overwrite labels, keeping the existing ones |
| `update_deployment_labels(deployment_id, labels)` **REST** | Replace labels |
| `get_deployment_label_by_name(label_name, deployment_id)` | One label value |
| `convert_list_to_dict(labels)`, `convert_dict_to_list(labels)` | Convert between the REST list form and a dict |
| `create_site`, `get_site`, `update_site`, `assign_site`, `update_deployment_site` | Create or look up a site and attach a deployment to it |

---

## Creating and installing deployments

| Function | Purpose |
|---|---|
| `create_deployment(inputs, labels, blueprint_id, deployment_id)` **REST** | Create one deployment |
| `create_deployments(group_id, blueprint_id, deployment_ids, inputs, labels)` **REST** | Create a deployment group and add deployments to it |
| `install_deployment(deployment_id)` **REST** | Start `install`. Retries up to 15 times, 5 seconds apart, while the deployment environment is still being created |
| `install_deployments(group_id)` **REST** | Same for a deployment group |
| `generate_deployment_ids(deployment_id, resources)` | Child deployment IDs derived from a parent ID |

---

## Existing-resource pattern

Dell plugins share one set of node properties for working with resources that may already exist:

| Property (default name) | Meaning |
|---|---|
| `use_external_resource` | The resource is expected to exist |
| `create_if_missing` | Create it if it is expected but not found |
| `use_if_exists` | Use it if it exists even though creation was expected |
| `modify_external_resource` | Allow changes to a resource the plugin did not create |

`skip_creative_or_destructive_operation(resource_type, resource_id, exists, create_operation, delete_operation, ...)` applies those rules and returns **True when the operation should be skipped**. It raises `ResourceDoesNotExist` when a required resource is missing and `ExistingResourceInUse` when a resource exists but may not be touched. The key names can be overridden (`external_resource_key`, `create_if_missing_key`, `use_if_exists_key`, `modifiable_key`) for plugins that use different property names. `create_operation` and `delete_operation` default to being inferred from the operation name.

Building blocks, usable on their own: `is_or_isnt`, `boolify`, `is_use_anyway`, `is_use_existing`, `is_should_create`, `is_may_modify`, `is_skip_on_delete`.

A resource that was adopted rather than created is tagged in runtime properties, so the matching delete operation leaves it alone.

---

## Running processes and files

| Function | Purpose |
|---|---|
| `run_subprocess(command, logger, cwd, additional_env, additional_args, return_output, masked_env_vars)` | Run a command in the instance directory and return its output. `command` is a list. The first item is the executable. Environment values for sensitive variables are masked in the log. The maximum idle time comes from the node's `general_executor_process.max_sleep_time` property and defaults to 300 seconds |
| `copy_directory`, `remove_directory`, `download_file`, `set_permissions`, `mkdir_p`, `delete_path` | Small file helpers, mostly built on `run_subprocess` |
| `unzip_and_set_permissions`, `unzip_and_set_permissions_tar` | Unpack an archive and make files executable |
| `install_binary(installation_dir, executable_path, installation_source, suffix)` | Download a tool and unpack it when `suffix` indicates a zip or tar.gz |
| `find_rel_by_node_type`, `find_rels_by_node_type`, `find_rel_by_type`, `find_rels_by_type` | Find relationships of an instance |
| `update_dict_values`, `cleanup_empty_params`, `deep_comp` | Dictionary helpers |
| `is_type_in_hierarchy`, `update_ctx_hierarchy`, `make_ne` | Compare node types across the `dell.` and `nativeedge.` prefixes |
| `hidden_value(dic_val, hiding_list)` | Replace sensitive environment values with `-` |
| `uses_debug_node()`, `delete_debug()` | Check or clear the debug marker that keeps temporary files for inspection |

`processes.general_executor` and `processes.process_execution` are the lower-level pieces behind `run_subprocess`. `GeneralExecutor` streams stdout and stderr, tracks the process state, and ends a process that sleeps longer than the maximum. `process_execution` adds `ctx.abort_operation`, `ctx.retry_operation` and `ctx.returns` for scripts.

### CliTool base class

Subclass `CliTool(logger, deployment_name, node_instance_name)` to wrap a binary. Set `tool_name`, `forbidden_substrings` and `config_property_name`, then implement `validate()`. The base class provides log sanitising, flag formatting (`format_string_flag` rejects leading dashes, one-letter flags and `init`), `install_binary`, `merged_args` and `execute`.

---

## Downloads and checksums

| Function | Purpose |
|---|---|
| `get_shared_resource(source_path, dir, username, password, token)` | Download from git or HTTP(S). Understands `git::<url>` with `?ref=<tag>`, `git@` URLs and plain HTTP(S) URLs |
| `get_http_https_resource(source_path, file_type, dir, username, password, token, headers, expected_checksum, checksum_algorithm, validation_mode)` | HTTP(S) download. A bearer `token` takes precedence over basic auth. With `expected_checksum` it returns `(path, validation_metadata)`, otherwise just the path |
| `get_git_repo(source_path, tag_name, dir, username, password)` | Clone a repository. Needs `git` on the orchestrator worker |
| `unzip_archive`, `untar_archive` | Unpack an archive, optionally skipping the top-level folder |
| `generate_hash(file_name, algorithm)` | Streaming digest. `sha256` (default), `sha512` or `md5` |
| `verify_hash(file_name, published_hash, algorithm)` | True when digests match. Accepts a bare digest or the `<digest>  <filename>` form, case-insensitive |
| `verify_artifact_hash(file_name, expected_checksum, algorithm)` | Returns `status` (`valid` or `invalid`), `algorithm`, `expected_hash`, `computed_hash` and `file_name`. Raises `NonRecoverableError` when no checksum is given |

`validation_mode` values:

| Mode | On checksum mismatch |
|---|---|
| `strict` (default) | The downloaded file is deleted and `NonRecoverableError` is raised |
| `warning` | An error is logged and the file is still returned, with status `mismatch_warning` |
| `skip` | No hashing is done. Status is `skipped` |

The digest is of the file **as downloaded**. For a zip or tar archive the returned path is the extracted directory, and the metadata has `extracted: True`. An HTTP 401 or 404 raises `NonRecoverableError`. The message includes the URL and status code, never the credentials.

---

## Logging and secrets in logs

| Item | Purpose |
|---|---|
| `filters.obfuscate_passwords(obj, ...)` | Returns a copy with values for password-like keys masked |
| `filters.shorted_text(obj, size=1024)` | Truncate for logging |
| `SecureLogger(logger, sensitive_keys)` | Wraps a logger. `info`, `debug`, `error` and `format_message` mask the listed keys, plus the built-in sensitive keywords, in dicts, lists and `key=value` text |
| `secure_property_management.get_stored_property(_ctx, name, target, force_node)` | Read a property from runtime properties, falling back to the node, with secrets resolved. During an `update` workflow the node value is used |
| `secure_property_management.store_property(_ctx, name, value, target)` | Merge a resolved value into an instance runtime property |

---

## Reaching a managed target

The `oxy` module decides how a plugin reaches a target that sits behind the platform's connectivity services.

| Function | Purpose |
|---|---|
| `resolve_target_id_from_labels(deployment_id)` | Walk up parent deployments to find the target ID label and its endpoint type |
| `resolve_facade_endpoint(proxy_settings, ip, port, deployment_id)` | Returns `(ip, port, proxy, headers)`. When no proxy settings apply, the original IP and port are returned |
| `resolve_connection_via_proxy(oxy_id, enable_socks5=True)` | Resolve SOCKS5 proxy details for an endpoint identified by an `oxy_id`. Returns `(None, None)` when skipped |
| `resolve_internal_proxy(proxy_settings, ip, port, deployment_id, vcenter_client=False)` | Choose between disabled, SOCKS5 through an `oxy_id`, or facade resolution, and return the connection tuple |

Endpoint types that skip the explicit IP and port, and the types the platform manages itself, are listed in the module constants. Raises `UnsupportedEndpointError` for an unknown type.

---

## Other helpers

| Module | Functions |
|---|---|
| `filters` | `get_field_value_recursive`, `translate_and_save` (response translation v1, v2, v3), `remove_nonascii`, `render_template` (Jinja with a `toxml` filter), `try_to_make_yaml_into_a_dict` |
| `ftp` | `storbinary` (streams a file from disk), `retrbinary`, `delete`. FTP and FTPS, with an option to ignore the host the server reports in passive mode |
| `iso9660` | `create_iso(vol_ident, sys_ident, files, files_raw, get_resource)`, `modify_iso(iso_path, output_iso_path, new_directories, new_files)` |
| `ovf` | `parse(ovf_xml, params)` converts an OVF descriptor into a dict |
| `hcl` | `convert_json_hcl(data)` and helpers write a dict as HCL |
| `key_manager` | `KeyManager(ctx, key_file_path)` loads RSA or ECDSA private keys from a file or text, with an optional password, and dumps them back |
| `deprecation` | `deprecation_warning` decorator, `check_deprecated_node_type`, `check_deprecated_relationship`, `log_deprecation` |
| `clean_json` | `JsonCleanuper(obj).to_dict()` turns API model objects into plain dicts |

---

## Exceptions

| Exception | Raised for |
|---|---|
| `BaseSdkException` | Base class |
| `RecoverableError`, `RecoverableWarning` | Retry the operation |
| `NonRecoverableError` | Fail the operation |
| `ExpectationException`, `WrongTemplateDataException` | A REST template or response did not match what was declared |
| `RecoverableResponseException`, `NonRecoverableResponseException`, `RecoverableStatusCodeCodeException` | REST response handling |
| `ExistingResourceInUse`, `ResourceDoesNotExist` | Raised from `skip_creative_or_destructive_operation`. Both are non-recoverable |
