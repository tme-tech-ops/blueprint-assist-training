---
title: "Ansible Plugin: Troubleshooting"
---

# Ansible Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

Playbook output streams to the execution log line by line, with an `<out> ` prefix, unless `log_stdout` is `false`. When a run fails, the plugin also logs one `Error on host <name>: message: ...` line for each failed task. Then check these runtime properties:

| Runtime property | Node type | Tells you |
|---|---|---|
| `connected` | Both | Whether every connectivity endpoint answered. `false` blocks online installs |
| `venv_path`, `playbook_venv`, `python_version`, `ansible_version` | Both | Which venv, Python and Ansible were used |
| `COLLECTIONS_PACKAGES_LIST`, `ROLES_PACKAGES_LIST`, `VENV_PACKAGES_LIST` | Both | What the node installed. The declared Executor name `VENV_PACKAGE_LIST` is never written |
| `sources` | Executor | The inventory actually used, including relationship entries |
| `inventory_proxy_settings` | Executor | Resolved address, port and SSH proxy arguments per host |
| `<playbook name>_json_output` | Executor | Per-host `stats` (ok, changed, failures, unreachable, skipped) of the last successful run |
| `facts`, `diff` | Executor, VirtualEnvironment | Stored facts and the last drift result |

Values of keys in `sensitive_keys` (default `ansible_password`) are masked in the logged playbook arguments. Raise `debug_level` for more Ansible detail.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| "No internet connection. Do not use extra_packages / galaxy_collections" or "Cannot install remote roles" | One of the connectivity endpoints did not answer within `connectivity_timeout` | Check access to `https://pypi.org/simple/`, `connectivity_test_url` and any `installation_source` URL. Point them at reachable mirrors, raise `connectivity_timeout`, or use an external venv prepared in advance |
| "Unsupported base_python version" | `base_python` is not `python3.11`, `python3.13` or `python3.14` | Use one of the accepted values |
| "Virtual environment path ... exists but python version does not match" | A reused venv was created with another Python | Set `force: true` for a new venv, or align `base_python` |
| "Virtual environment at ... does not exist" | `ansible_external_venv` points to a missing path | Create the venv first, or use a managed `VirtualEnvironment` node |
| "VirtualEnvironment node ... has not been created" | `connected_to_venv` target has no `venv_path` yet | Check that the VirtualEnvironment node installed successfully |
| Collections or roles declared on the Executor are missing | The Executor uses an external venv, so it skips installation | Declare them on the `VirtualEnvironment` node |
| "File path ... does not exist" | `playbook_path` is wrong, or the file is not in the blueprint archive | Use a path relative to the blueprint root, or to `playbook_source_path` |
| Included files or roles not found | `additional_playbook_files` is set but incomplete | List every file the playbook needs, or leave the property empty |
| Retries, then "Number of attempts ... is greater or equal than retry_number allowed" | Exit code 2 or 4: a host failed or was unreachable on each attempt | Check the per-host errors in the log. Fix credentials, routing or proxy settings. Raise `number_of_attempts` for hosts that boot slowly |
| "One or more hosts failed." without retries | Another non-zero exit code, for example a syntax error | Read the log. Test the playbook with `--syntax-check` outside the platform |
| SSH host key prompt or failure | `ANSIBLE_HOST_KEY_CHECKING` changed, or `StrictHostKeyChecking=no` missing | Add `-o StrictHostKeyChecking=no` to `ansible_ssh_common_args`, or keep the default environment variable |
| Hosts not reached through the proxy | Host defined directly in `sources`, or `sources` is a file path | List the host in `inventory_proxy_settings` and read the resolved values in `sources` |
| Empty inventory with `connected_to_vm` | `sources` is not `{}`, or the target does not expose `vm_host` | Set `sources: {}`. Check the target deployment's capabilities |
| "No sources or group_name, or hostname was provided" | `sources` is empty and no relationship supplied hosts | Supply `sources`, or connect a VM or asset |
| `connected_to_asset` fails on asset type | Target is not a `ServiceComponent` or `SharedResource`, or its blueprint is not `idrac_infrastructure` | Use a supported target, or set the `asset_type` input |
| Run stops with "Waiting to perform all tags" and then fails | Tags are spread over operation retries and the retries ran out | Allow more operation retries, or run fewer tags per node |
| An `options_config` key has no effect | Not a valid `ansible-playbook` option, so it was dropped | Check the option name. Use `additional_args` for anything else |
| `check_drift` fails with "Failed to gather facts" | `store_facts` is `false` | Set `store_facts: true` |
| `diff` lists generic facts instead of your values | The playbook does not write custom facts, or `ANSIBLE_FACT_PATH` is not set | Write `custom.fact` in the fact path and set `ANSIBLE_FACT_PATH` in `ansible_env_vars` |
| `reload_ansible_playbook` does not apply a `false` or empty parameter | The workflow drops empty values and uses the node property | Change the property with a deployment update instead |
| `reload_ansible_playbook` is not offered for a deployment | The workflow needs active node instances that define the `ansible.reload` operation, such as an installed Executor | Install the deployment first, and check that it has an `Executor` node |
| `update_playbook_venv` changes nothing | The workflow does not act on these node types in this release | Change the `VirtualEnvironment` properties and run a deployment update |

## Rolling back

- **Playbook changes are not reverted.** Uninstall removes the playbook files and any venv the Executor created, but nothing the playbook changed on the target hosts. To undo changes, run a separate playbook, for example from another Executor node or with `reload_ansible_playbook` and a different `playbook_path`.
- **Managed venvs** are removed on uninstall, with their collections, roles and packages.
- **External venvs** (`use_external_resource: true` or `ansible_external_venv`) are never modified on uninstall.
