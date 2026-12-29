---
title: "Plugins SDK: REST (plugins_rest_sdk)"
---

# REST SDK (`plugins_rest_sdk`)

> **Back to:** [Plugins SDK overview](content.md) · [Core SDK](core.md)

| Item | Value |
|---|---|
| Distribution | `plugins_rest_sdk_py313` |
| Version documented | **1.0.0.0** |
| Requires | `plugins_sdk_py313`, `requests`, `pyyaml>=6.0.1`, `xmltodict` |
| Entry point | `plugins_rest_sdk.utility.process` |

The REST SDK turns a **YAML template of REST calls** into real HTTP requests. A call can use values from the previous call, check the response for success or failure, and write selected response fields into a result dictionary that the plugin stores as runtime properties. The [Utilities](../../utilities-plugin/content.md) plugin uses the same mechanism for its REST node types.

---

## `process`

```python
process(params, template, request_props, prerender=False, resource_callback=False)
```

| Argument | Meaning |
|---|---|
| `params` | Values available to Jinja expressions in the template. Updated with each call's result properties, so later calls can use earlier results |
| `template` | YAML text with a top-level `rest_calls` list |
| `request_props` | Defaults merged into every call: `host` or `hosts`, `port`, `ssl`, `verify`, `cert`, `auth`, `headers`, and so on. A call's own keys override them |
| `prerender` | `False` renders each call after the previous one finishes. `True` renders the whole template once, up front |
| `resource_callback` | Function that returns the content of a blueprint resource. **Required** when a call uses `payload_raw` or `files_raw` |

**Returns** a dictionary with `result_properties` (what the translations stored) and `calls` (the rendered calls). An empty template or an empty `rest_calls` list returns `{}`.

---

## Call fields

### Request

| Field | Default | Notes |
|---|---|---|
| `method` | none | HTTP method |
| `path` | none | Path appended to the base URL |
| `host` / `hosts` | none | One host, or a list tried in order. Connection errors move on to the next host, and the error is raised for the last one |
| `port` | none | `-1` means 443 when `ssl` is true, otherwise 80 |
| `ssl` | none | `true` selects `https` |
| `payload` | none | Body. Sent as JSON unless `payload_format` says otherwise |
| `payload_format` | `json` | `json`, `urlencoded` (a dict payload is merged into the query parameters), or any other value to send the payload as raw body data |
| `payload_raw` (alias `raw_payload`) | none | Blueprint resource name. The callback supplies the content |
| `params` | `{}` | Query parameters |
| `files`, `files_raw` (alias `raw_files`) | none | Multipart files. A list becomes a tuple, a string is sent as file content, `files_raw` values go through `resource_callback` |
| `auth` | none | `{user, password}` for basic authentication |
| `headers` | none | HTTP headers |
| `verify` | `true` | `true`, `false`, a CA bundle path, or CA text. Text is written to a temporary file and removed afterwards |
| `cert` | none | Client certificate path or text, handled the same way |
| `proxies`, `timeout` | none | Passed to the HTTP client |

### Success and retry

| Field | Meaning |
|---|---|
| `successful_codes` | Status codes treated as success even though the client would raise |
| `recoverable_codes` | Status codes that raise a recoverable error, so the operation retries |
| `retry_on_connection_error` | When true, a connection error is recoverable and the operation retries |
| `response_expectation` | Retry until a response value matches a regular expression |
| `nonrecoverable_response` | Fail permanently when a response value matches a regular expression |

Both response checks are lists written as a key path ending in the pattern, for example `[status, state, '^ready$']`. A list of lists applies several checks. Checks run on JSON and XML responses only.

### Response handling

| Field | Meaning |
|---|---|
| `response_format` | `auto` (default), `json`, `xml`, `text` or `raw`. `auto` uses the `Content-Type` header and falls back to JSON |
| `response_translation` | Which response fields to store, and under which result names |
| `header_translation`, `cookies_translation` | Same, for response headers and cookies |
| `translation_format` | `auto` (default), `v1`, `v2` or `v3`. Selects how translation rules are read |

With `response_format: text` the body is stored under the result name `text`. With `raw` nothing is stored.

### Translation formats

| Format | Rule shape | Meaning |
|---|---|---|
| `v3` | `{name: [path, in, response]}` | Store the value at the response path under `name`. A missing path stores nothing useful (`None`) instead of failing. **Must be selected explicitly** with `translation_format: v3` |
| `v2` | `[[[source path], [result path]], ...]` | Copy each source path to the result path. A nested list in the source path loops over a response list. Chosen by `auto` when the rules have this shape |
| `v1` | Structure that mirrors the response, ending in a result path | Original format. Used by `auto` when the rules do not look like v2 |

---

## Example

<!-- {% raw %} -->
```yaml
rest_calls:
  - path: /api/v1/session
    method: POST
    payload:
      user: "{{ username }}"
      password: "{{ password }}"
    successful_codes: [201]
    recoverable_codes: [503]
    translation_format: v3
    response_translation:
      token: [session, token]

  - path: /api/v1/items
    method: GET
    headers:
      Authorization: "Bearer {{ token }}"
    response_expectation:
      - [status, '^ready$']
    translation_format: v3
    response_translation:
      item_id: [items, 0, id]
```
<!-- {% endraw %} -->

The second call reads `token`, stored by the first. The plugin calls `process` with `request_props` such as `{'hosts': ['192.0.2.20'], 'port': 443, 'ssl': True, 'verify': False}` and credentials read with `get_secret`.

---

## Errors

| Exception | When |
|---|---|
| `RecoverableStatusCodeCodeException` | Response code is listed in `recoverable_codes` |
| `RecoverableResponseException` | `response_expectation` did not match, or a connection error with `retry_on_connection_error` |
| `NonRecoverableResponseException` | `nonrecoverable_response` matched |
| `ExpectationException` | A key path in a response check does not exist in the response |
| `WrongTemplateDataException` | A response check is not a list, or `response_format` is unknown |
| Client `HTTPError` | Status is an error and not listed in `successful_codes` |

Request and response logging passes through `obfuscate_passwords` and is truncated, so secrets in headers or bodies are masked.
