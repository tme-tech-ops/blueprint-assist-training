---
title: "Plugins SDK: Terminal (plugins_terminal_sdk)"
---

# Terminal SDK (`plugins_terminal_sdk`)

> **Back to:** [Plugins SDK overview](content.md) · [Core SDK](core.md)

| Item | Value |
|---|---|
| Distribution | `plugins_terminal_sdk_py313` |
| Version documented | **1.0.0.0** |
| Requires | `plugins_sdk_py313`, `paramiko>=2.7.1`, `xmltodict` |
| Modules | `terminal_connection` (SSH text), `netconf_connection` (NETCONF), `base_connection` (shared) |

The Terminal SDK runs commands on hosts and network devices over SSH and opens NETCONF sessions. It handles prompts, interactive questions and error detection in the output, so a plugin does not need to script that by hand.

---

## Choosing a connection class

| Class | Mode | Use it for |
|---|---|---|
| `SmartConnection` | One SSH session channel with a pseudo-terminal **per command** | Servers and devices where each command can run on its own. `connect` ignores `prompt_check` and `responses` |
| `RawConnection` | One interactive shell kept open across commands | Devices with a CLI that keeps state between commands, such as a configuration mode. `connect` waits for the first prompt and returns the host name |
| `NetConfConnection` | NETCONF subsystem on port 830 | Devices managed with NETCONF XML |

All three share the base behaviour: connection logging to a file, buffered receive, and `close()`.

---

## SmartConnection and RawConnection

```python
from plugins_terminal_sdk.terminal_connection import RawConnection

conn = RawConnection(logger=ctx.logger, log_file_name='/tmp/session.log')
hostname = conn.connect('192.0.2.30', 'admin',
                        password=get_secret('device_password'),
                        port=22,
                        prompt_check=['#', '>'],
                        responses=[{'question': 'Are you sure', 'answer': 'yes', 'newline': True}])
output = conn.run('show version',
                  error_examples=['% Invalid'],
                  critical_examples=['% Authorization failed'])
conn.close()
```

### `connect`

```python
connect(ip, user, password=None, key_content=None, port=22, prompt_check=None, responses=None)
```

| Argument | Meaning |
|---|---|
| `password` or `key_content` | Password login, or an RSA private key as text. If both are given, the key is used |
| `prompt_check` | Strings that mark a prompt. Default `["#", "$"]` |
| `responses` | Answers to questions during login or a command. Each item has `question`, `answer` and optional `newline` |

### `run`

```python
run(command, prompt_check=None, warning_examples=None, error_examples=None,
    critical_examples=None, responses=None)
```

Returns the command output with the echoed command and trailing prompt removed. After the command finishes, the output is searched for the example strings. Each must appear **at the start of a line**:

| Match in | Raised | Effect |
|---|---|---|
| `warning_examples` | `RecoverableWarning` | The operation can retry. The connection stays open |
| `error_examples` | `RecoverableError` | The connection is closed and the operation can retry |
| `critical_examples` | `NonRecoverableError` | The connection is closed and the operation fails |

`RawConnection` checks the output only when at least one of the three lists is given.

### Interactive questions

While reading output, both classes compare it with every `question` in `responses`. On a match they send `answer`, followed by a newline when `newline` is true. Non-ASCII characters are replaced before matching, and backspace characters are applied to the buffer first.

---

## NetConfConnection

```python
from plugins_terminal_sdk.netconf_connection import NetConfConnection

conn = NetConfConnection(logger=ctx.logger)
capabilities = conn.connect('192.0.2.31', 'admin', hello_string=HELLO_XML,
                            password=get_secret('device_password'))
reply = conn.send(RPC_XML)
conn.close(goodbye_string=CLOSE_XML)
```

| Method | Behaviour |
|---|---|
| `connect(ip, user, hello_string, password=None, key_content=None, port=830)` | Opens the SSH session, starts the `netconf` subsystem, sends your hello and returns the device's capabilities reply |
| `send(xml)` | Sends one message and returns the reply. Framing follows `current_level`: NETCONF 1.0 end-of-message (`]]>]]>`) by default, or 1.1 chunked framing when `current_level` is set to the 1.1 capability |
| `close(goodbye_string=None)` | Optionally sends a final message, then closes the session |

The class does not negotiate the version for you. Read the capabilities returned by `connect`, and set `current_level` to `urn:ietf:params:netconf:base:1.1` when both sides support it.

---

## Behaviour to know about

- **Host keys are accepted automatically.** Unknown host keys are not verified.
- **Connect timeout is 5 seconds.**
- **Key login uses RSA keys.** `key_content` is parsed as an RSA private key. Password-less agent lookup is off for `RawConnection` and NETCONF, and on for `SmartConnection`.
- **Reuse.** `reuse_connection(ssh, conn)` attaches an already-open client and channel to a new object.
- **Cleanup.** The destructor closes the connection, but call `close()` explicitly in `finally` blocks.
- **Session logging.** Pass `log_file_name` to keep a transcript. Output goes to that file and input to `<file>.in`. Both can contain secrets, so protect or delete them.
