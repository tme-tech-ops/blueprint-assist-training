---
title: "Fabric Plugin: Troubleshooting"
---

# Fabric Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The Fabric plugin writes no runtime properties, so the **execution log** of the operation is the main source:

| Log entry | Tells you |
|---|---|
| `Running command: ...` / `Running command with sudo: ...` | The exact command sent to the host. For `run_script`, the remote script path and its arguments |
| `<out> ` and `<err> ` lines | stdout and stderr of the command or script, unless hidden with `hide_output` |
| `Fabric Results:` block with `return_code`, `stdout`, `stderr` | Details of a failed command |
| `Failed SSH connection: ...` | The SSH session could not be opened |
| `Running task: ...` | Which task `run_task` or `run_module_task` loaded |

To see output that you hid with `hide_output`, remove the input temporarily.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| "host ip is missing" | No `host_string` or `host` in `fabric_env`, and the node is not contained in a compute host | Set `fabric_env.host_string` |
| "ssh user definition missing" | No `user` in `fabric_env` and no agent user to fall back to | Set `fabric_env.user` |
| "key_filename/key or password missing" | No credential in `fabric_env` | Set `key` (from `get_secret`), `key_filename` or `password` |
| "Could not load the private key as an RSA, ECDSA, or Ed25519 key" | Key content is in another format, truncated, or has lost its line breaks | Store the full PEM or OpenSSH key in the secret, including the header and footer lines |
| Connection times out | Host not reachable, wrong port, or proxy needed | Check `port` and routing. Set `proxy_settings`, or `disable: true` for a direct connection. Raise `connect_timeout` |
| Authentication fails | Wrong user or key, or the key is not authorised on the host | Check the secret and `~/.ssh/authorized_keys` for the user |
| Operation hangs on `sudo` | `sudo` waits for a password, or the prompt differs | Set `sudo_password` (or `sudo.password`). Set `sudo_prompt` or `sudo.prompt` to the host's prompt text |
| "`hide_output` must be a subset of ..." or a type error on `hide_output` | Unknown group name, or a boolean instead of a list | Use a list such as `[stdout]`, `[stderr]` or `[both]` |
| Second command cannot find a file or directory | Each command of `run_commands` runs in its own shell | Chain with `&&`, use absolute paths, or use `run_script` |
| Command broken when `use_sudo` and `shell_env` are combined | `run_commands` inserts the exports at a fixed position in the command | Drop `shell_env`, set variables inline, or use `run_script` with `process.env` |
| Script fails with `source: not found` or similar | The host has no `bash` | Install `bash`, or use `run_commands` |
| `ctx` calls in the script fail | No `python` or `python3` on the host, or the reverse tunnel was blocked | Install Python on the host. Check that the SSH server allows remote port forwarding |
| "Failed to download script", or a `TypeError` when `script_path` is a URL | `http` and `https` script URLs do not work in this release. A 404 gives "Failed to download script". Any other response gives a `TypeError` | Bundle the script in the blueprint and set `script_path` to its relative path |
| `AttributeError` before any connection is attempted | `fabric_env` was omitted | Pass `fabric_env`, at least as `{}` |
| Script fails with strange characters | Script saved with CRLF endings | The plugin strips CRLF automatically. Check for other encoding problems, such as a byte-order mark |
| Environment value cut off at a space | `process.env` values are written without quotes | Quote the value inside the string, for example `"'two words'"` |
| "Unable to find task ..." or "... is not callable" | `task_name` does not exist in `tasks_file`, or `task_mapping` is wrong | Check the function name and the dot-notation path |
| "Unable to load ..." for `run_module_task` | The module is not installed in the plugin's Python environment | Use `run_task` with your own `tasks.py` instead |
| A `run_task` function gets the wrong arguments | The function has no `@task` decorator, so it is called without the connection | Decorate it with `fabric2.task` |
| `run_module_task` changed the orchestrator instead of the host | Module functions run on the orchestrator | Use `run_commands`, or a `run_task` function that calls `connection.run` |
| Operation retried after a known fatal error | Exit codes are retried unless listed | Add them to `non_recoverable_error_exit_codes` |
| "ctx may only abort or return once" | The script called `ctx returns`, `ctx retry-operation` or `ctx abort-operation` more than once in total | Call only one of them, once per run |

## Rolling back

- The Fabric plugin does **not** undo anything. Uninstall runs only the lifecycle steps you mapped, so map a cleanup command or script to `delete` if you need one.
- Uploaded scripts and the `ctx` helpers remain under the `nativeedge-ctx` directory in `process.base_dir`, the platform execution temp directory, or the host's temporary directory. Remove them in your cleanup step if required.
