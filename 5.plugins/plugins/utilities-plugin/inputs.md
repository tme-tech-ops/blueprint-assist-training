---
title: "Utilities Plugin: Inputs"
---


# Utilities Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **3.2.6.1**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.CloudInit.CloudConfig`](#dellnodescloudinitcloudconfig) | `dell.nodes.Root` | 4 |
| [`dell.nodes.ConfigurationLoader`](#dellnodesconfigurationloader) | `dell.nodes.ApplicationServer` | 1 |
| [`dell.nodes.keys.RSAKey`](#dellnodeskeysrsakey) | `dell.nodes.Root` | 4 |
| [`dell.nodes.terminal.Raw`](#dellnodesterminalraw) | `dell.nodes.Root` | 1 |
| [`dell.nodes.File`](#dellnodesfile) | `dell.nodes.Root` | 1 |
| [`dell.nodes.ftp`](#dellnodesftp) | `dell.nodes.Root` | 3 |
| [`dell.nodes.rest.Requests`](#dellnodesrestrequests) | `dell.nodes.Root` | 9 |
| [`dell.nodes.rest.BunchRequests`](#dellnodesrestbunchrequests) | `dell.nodes.Root` | 9 |
| [`dell.nodes.secrets.Writer`](#dellnodessecretswriter) | `dell.nodes.Root` | 6 |
| [`dell.nodes.secrets.Reader`](#dellnodessecretsreader) | `dell.nodes.Root` | 3 |
| [`dell.nodes.resources.List`](#dellnodesresourceslist) | `dell.nodes.Root` | 1 |
| [`dell.nodes.resources.ListItem`](#dellnodesresourceslistitem) | `dell.nodes.Root` | 0 |
| [`dell.nodes.resources.ModifiedIso`](#dellnodesresourcesmodifiediso) | `dell.nodes.Root` | 4 |

### `dell.nodes.CloudInit.CloudConfig`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `header` | *(untyped)* | no | `cloud-config` |  |
| `encode_base64` | *(untyped)* | no | `false` |  |
| `secrets` | [`dell.datatypes.CloudInit.SecretProperty`](#delldatatypescloudinitsecretproperty) | no |  |  |
| `resource_config` | *(untyped)* | no | `{}` |  |

### `dell.nodes.ConfigurationLoader`

**Derived from:** `dell.nodes.ApplicationServer`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `parameters_json` | *(untyped)* | no | `""` | **Note:** Set this. The empty default fails to parse as JSON when the node is created. |

### `dell.nodes.keys.RSAKey`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_secret_store` | `boolean` | no | `true` |  |
| `use_secrets_if_exist` | `boolean` | no | `false` | this flag is able to be true only if use_secret_store is true if this property is false the secret for the key value will be created, if true then the existing secrets of an existing node with same key_name will be used as a key, if this property is true and the secrets does not exist they will be created. |
| `key_name` | `string` | no |  | Deprecated. Use resource_config.key_name. |
| `resource_config` | [`dell.datatypes.key`](#delldatatypeskey) | yes |  | A dictionary of values to pass to configure the key. |

### `dell.nodes.terminal.Raw`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `terminal_auth` | [`dell.datatypes.terminal_auth`](#delldatatypesterminal_auth) | no |  | terminal credentials, like example: user: <user name> password: <user password> ip: <host name> |

### `dell.nodes.File`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `resource_config` | [`dell.datatypes.File`](#delldatatypesfile) | yes |  |  |

### `dell.nodes.ftp`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `resource_config` | [`dell.datatypes.ftp_auth`](#delldatatypesftp_auth) | yes |  |  |
| `raw_files` | *(untyped)* | no | `{}` | list files from blueprint to upload |
| `files` | *(untyped)* | no | `{}` | list files with content from blueprint to upload |

### `dell.nodes.rest.Requests`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `hosts` | *(untyped)* | no | `[]` | list of hosts name or IP addresses of Rest Servers |
| `host` | *(untyped)* | no | `[]` | host name or IP addresses of Rest Servers if list of hosts is not needed single host can be provided by this property. NOTE: the 'hosts' property overwirte the 'host' property |
| `port` | `integer` | no | `-1` | port number. When -1 default ports are used (80 for ssl = false and 443 for ssl = true) |
| `ssl` | `boolean` | no | `false` | http or https |
| `verify` | *(untyped)* | no | `true` | A boolean which controls whether we verify the server's TLS certificate. Supported such values: * `True`: default value, check certificaties, * `False`: ignore server certificates, * `<file path>`: path to certificate on local system, * `<certificate content>`: certificate content. |
| `cert` | *(untyped)* | no | `null` | Supported such values: * `None`: default value, ignore client certificates, * `<file path>`: path to certificate on local system, * `<certificate content>`: certificate content. |
| `timeout` | *(untyped)* | no | `null` | Timeout value for requests. |
| `proxies` | *(untyped)* | no | `{}` | List of proxies. |
| `params` | *(untyped)* | no | `{}` | Template parameters. Default is empty dictionary. |

### `dell.nodes.rest.BunchRequests`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `hosts` | *(untyped)* | no | `[]` | list of hosts name or IP addresses of Rest Servers |
| `host` | *(untyped)* | no | `[]` | host name or IP addresses of Rest Servers if list of hosts is not needed single host can be provided by this property. NOTE: the 'hosts' property overwirte the 'host' property |
| `port` | `integer` | no | `-1` | port number. When -1 default ports are used (80 for ssl = false and 443 for ssl = true) |
| `ssl` | `boolean` | no | `false` | http or https |
| `verify` | *(untyped)* | no | `true` | A boolean which controls whether we verify the server's TLS certificate. Supported such values: * `True`: default value, check certificaties, * `False`: ignore server certificates, * `<file path>`: path to certificate on local system, * `<certificate content>`: certificate content. |
| `cert` | *(untyped)* | no | `null` | Supported such values: * `None`: default value, ignore client certificates, * `<file path>`: path to certificate on local system, * `<certificate content>`: certificate content. |
| `timeout` | *(untyped)* | no | `null` | Timeout value for requests. |
| `proxies` | *(untyped)* | no | `{}` | List of proxies. |
| `params` | *(untyped)* | no | `{}` | Template parameters. Default is empty dictionary. |

### `dell.nodes.secrets.Writer`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `entries` | *(untyped)* | no | `{}` |  |
| `do_not_delete` | `boolean` | no | `false` |  |
| `variant` | `string` | no |  |  |
| `separator` | `string` | no |  |  |
| `logs_secrets` | `boolean` | no | `false` |  |
| `update_if_exists` | `boolean` | no | `false` |  |

### `dell.nodes.secrets.Reader`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `keys` | *(untyped)* | no | `[]` |  |
| `variant` | `string` | no |  |  |
| `separator` | `string` | no |  |  |

### `dell.nodes.resources.List`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `resource_config` | *(untyped)* | no | `[]` |  |

### `dell.nodes.resources.ListItem`

**Derived from:** `dell.nodes.Root`

_No properties._

### `dell.nodes.resources.ModifiedIso`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `iso_path` | `string` | yes |  | The manager path to original iso |
| `output_iso_path` | `string` | no |  | The manager path to output iso |
| `new_directories` | *(untyped)* | no | `[]` | The list of new directories which should be added to file system. https://clalancette.github.io/pycdlib/example-walking-iso-filesystem.html Must including keys: iso_path, rr_name (only for rocky ridge iso), joliet_path (only for joliet iso), file_mode (only for rocky ridge iso), udf_path (only for udf iso) |
| `new_files` | *(untyped)* | no | `[]` | The list of new files which should be added to file system. https://clalancette.github.io/pycdlib/example-walking-iso-filesystem.html Must including keys: iso_path, file_context(context of file), rr_name (only for rocky ridge iso), joliet_path (only for joliet iso), file_mode (only for rocky ridge iso), udf_path (only for udf iso) |

## Data types

### `dell.datatypes.key`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `private_key_path` | `string` | no |  |  |
| `public_key_path` | `string` | no | `~/.ssh/id_rsa.pub` |  |
| `key_name` | `string` | no |  |  |
| `algorithm` | `string` | no | `RSA` |  |
| `bits` | `integer` | no | `2048` |  |
| `comment` | `string` | no |  |  |
| `passphrase` | `string` | no |  |  |
| `openssh_format` | `boolean` | no |  |  |
| `unvalidated` | *(untyped)* | no |  | Unvalidated parameters. |

### `dell.datatypes.ftp_auth`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `user` | *(untyped)* | no | `""` | The login credentials for ftp server. |
| `password` | *(untyped)* | no | `""` | optional, ftp password |
| `ip` | *(untyped)* | no | `""` | optional, device ip |
| `port` | *(untyped)* | no | `21` | optional, ftp port |
| `ignore_host` | *(untyped)* | no | `false` | optional, ignore host in ftp response |
| `tls` | *(untyped)* | no | `false` | optional, use tls connection to ftp |

### `dell.datatypes.terminal_auth`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `user` | *(untyped)* | no | `""` | The login credentials for ssh server. |
| `password` | *(untyped)* | no | `""` | optional, ssh password |
| `ip` | *(untyped)* | no | `""` | optional, device ip |
| `key_content` | *(untyped)* | no | `""` | optional, ssh user key |
| `port` | *(untyped)* | no | `22` | optional, ssh port |
| `store_logs` | *(untyped)* | no | `false` | optional, save communication logs |
| `promt_check` | *(untyped)* | no | `[]` | optional, list of prompts accepted from device, default is "#/$" |
| `warnings` | *(untyped)* | no | `[]` | optional, list of possible warnings without new line |
| `errors` | *(untyped)* | no | `[]` | optional, list of possible errors without new line |
| `criticals` | *(untyped)* | no | `[]` | optional, list of possible criticals without new line |
| `exit_command` | *(untyped)* | no | `exit` | optional, command for close connection, default 'exit' |
| `smart_device` | *(untyped)* | no | `false` | optional, use shell extension |

### `dell.datatypes.File`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `resource_path` | `string` | yes |  | The path relative to the blueprint where the file is stored. Currently this must be packaged in the blueprint. An external URI is not valid. |
| `file_path` | `string` | yes |  | The path on the machine where the file should be saved. |
| `owner` | `string` | yes |  | The owner string, such as "centos:wheel" |
| `mode` | `integer` | yes |  | The file permissions, such as 777. Must be provided as an integer. "0777" and 0777 are not valid. Only 777. |
| `template_variables` | *(untyped)* | no |  | Variables to render Jinja templates. |
| `use_sudo` | `boolean` | no | `false` | Whether or not to use sudo to move, rename, delete, chown, chmod, the file. |
| `allow_failure` | `boolean` | no | `false` | If the download fails, log the error and continue. |

### `dell.datatypes.CloudInit.SecretProperty`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `enabled` | `boolean` | no | `false` | Whether to store values in a secret or not. |
| `prefix` | `string` | no | `""` | The prefix for the name of the secrets. This will default to the node instance id. Provided, this provided prefix is "prefix", the secret names will be "prefix_resource_config", "prefix_client_config", "prefix_json_config". |
| `overrides` | `dict` | no | `{}` | Extra parameters to send to the rest client create secret kwargs. |

## Notes on the plugin definition

These corrections come from reviewing the plugin code against its definition. Where a note disagrees with a table above, the note describes what the code does.

- Cloud-init secrets are named with hyphens: `<prefix>-resource_config`, `<prefix>-cloud_config` and `<prefix>-json_config`.
