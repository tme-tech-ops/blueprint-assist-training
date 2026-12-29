---
title: "Helm Plugin: Inputs"
---


# Helm Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.4.4.0**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.helm.Binary`](#dellnodeshelmbinary) | `dell.nodes.SoftwareComponent` | 5 |
| [`dell.nodes.helm.Release`](#dellnodeshelmrelease) | `dell.nodes.Root` | 9 |
| [`dell.nodes.helm.Repo`](#dellnodeshelmrepo) | `dell.nodes.Root` | 4 |
| [`dell.nodes.helm.Registry`](#dellnodeshelmregistry) | `dell.nodes.Root` | 3 |

### `dell.nodes.helm.Binary`

**Derived from:** `dell.nodes.SoftwareComponent`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `helm_config` | [`dell.datatypes.helm.HelmConfig`](#delldatatypeshelmhelmconfig) | no |  |  |
| `use_existing_resource` | `boolean` | no | `false` | If true, use an existing helm installation rather than installing it. |
| `installation_source_checksum` | `string` | no | `""` | The sha256sum for the installation_source. Merged into FileSource checksum verification. **Note:** Merged into the FileSource checksum. If both are set and differ, the install fails. FileSource checksums support md5, sha256, sha384 and sha512. A checksum mismatch fails the install. It is not retried. |
| `installation_source` | *(untyped)* | no | `https://get.helm.sh/helm-v3.19.0-linux-amd64.tar.gz` | Helm binary archive source. Accepts a FileSource dictionary, a legacy dictionary (url, user, password, verify), or a shorthand string (URL, URL with credentials, or blueprint archive path). Validated at run time against the matching dell.datatypes.FileSource.* type. **Note:** Since 1.4.4.0 this also accepts the plugins SDK FileSource forms: Https, Http, Ftps, Ftp, Sftp, Scp, Smb, S3 and Git, each with optional checksum and limits (see the FileSource data types below). A legacy plain URL string or url/user/password/verify dictionary is still accepted and converted. A legacy https source with verify false maps to allow_insecure. |
| `max_sleep_time` | `integer` | no | `300` | Retained for backward compatibility. Downloads use SDK retries (3 transient retries with exponential backoff). **Note:** Kept on Binary for backward compatibility only. |

### `dell.nodes.helm.Release`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `helm_config` | [`dell.datatypes.helm.HelmConfig`](#delldatatypeshelmhelmconfig) | no |  |  |
| `use_external_resource` | `boolean` | no | `false` | Indicate whether the resource exists or if the orchestrator should create the resource, true if you are bringing an existing resource, false if you want the orchestrator to create it. |
| `use_if_exists` | `boolean` | no | `false` | If any resource in the release already exists, use "helm upgrade -i" instead of "helm install". |
| `client_config` | [`dell.datatypes.helm.ClientConfig`](#delldatatypeshelmclientconfig) | yes |  |  |
| `resource_config` | [`dell.datatypes.helm.ReleaseConfig`](#delldatatypeshelmreleaseconfig) | yes |  |  |
| `max_sleep_time` | `integer` | no | `900` |  |
| `rollback` | `boolean` | no | `true` | Whether to add the "atomic" flag to upgrade and install. |
| `raise_on_check_status_fail` | `boolean` | no | `false` | If exceptions are raised during check status to allow them to raise. |
| `sensitive_keys` | `list` | no | `[]` | The secure logger will hide the values to these keys. |

### `dell.nodes.helm.Repo`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `helm_config` | [`dell.datatypes.helm.HelmConfig`](#delldatatypeshelmhelmconfig) | no |  |  |
| `use_external_resource` | `boolean` | no | `false` | Indicate whether the resource exists or if the orchestrator should create the resource, true if you are bringing an existing resource, false if you want the orchestrator to create it. |
| `resource_config` | [`dell.datatypes.helm.RepoConfig`](#delldatatypeshelmrepoconfig) | yes |  |  |
| `max_sleep_time` | `integer` | no | `300` |  |

### `dell.nodes.helm.Registry`

**Derived from:** `dell.nodes.Root`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `helm_config` | [`dell.datatypes.helm.HelmConfig`](#delldatatypeshelmhelmconfig) | no |  |  |
| `resource_config` | [`dell.datatypes.helm.RegistryConfig`](#delldatatypeshelmregistryconfig) | yes |  |  |
| `max_sleep_time` | `integer` | no | `300` |  |

## Data types

### `dell.datatypes.helm.HelmConfig`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `executable_path` | `string` | no | `""` | Helm binary path. |

### `dell.datatypes.helm.ProxySettings`

These are Kubernetes Python SDK Configuration class proxy settings.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `proxy` | `string` | no |  | The proxy URL, e.g. http://example.com:80. |
| `proxy_headers` | `dict` | no |  | A map of headers to add. |
| `no_proxy` | `list` | no |  | a list of domains to not allow to use proxy. |
| `target_ip` | `string` | no |  | ECE IP. |
| `service_tag` | `string` | no |  | ECE Service tag. |
| `disable` | `boolean` | yes (has default) | `false` | Whether to disable applying the proxy settings. |
| `auto_resolve` | `boolean` | yes (has default) | `true` | Whether to automatically resolve the proxy settings. |
| `target_id` | `string` | no |  | The deployment ID of the proxy target. |
| `oxy_id` | `string` | no |  | The ID of the OXY. |
| `enable_socks5` | `boolean` | no | `false` | Use SOCKS proxy. False by default for backward compatibility. |
| `interface_type` | `string` | no | `OOB` | The interface type of the proxy. |

### `dell.types.helm.Proxies`

External Proxy definition

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `proxy_url` | `string` | no |  | URL of external proxy |
| `no_proxy` | `list` | no |  | list of none proxy hosts |
| `proxy_headers` | `dict` | no | `{}` | A map of headers to add. |

### `dell.datatypes.helm.ConfigurationVariant`

Type representing all Kubernetes API configuration variants. Each property represents separate supported variant of configuration. For now, until Helm support "--insecure" one of "blueprint_file_name", "manager_file_path" and "file_content" must be used. "api_key" inputs will override kubeconfig data.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `blueprint_file_name` | `string` | no |  | Name of Kubernetes configuration file attached to blueprint(path) |
| `manager_file_path` | `string` | no |  | Path to Kubernetes configuration file placed on the orchestrator filesystem. |
| `file_content` | *(untyped)* | no |  | Content (YAML) of Kubernetes configuration file. kubeconfig string or dict are supported. |
| `api_options` | [`dell.datatypes.helm.ApiOptions`](#delldatatypeshelmapioptions) | no |  | Set of basic properties describing Kubernetes API access. |
| `proxy_settings` | [`dell.datatypes.helm.ProxySettings`](#delldatatypeshelmproxysettings) | no |  | Settings for the client configuration proxy. |
| `proxies` | [`dell.types.helm.Proxies`](#delltypeshelmproxies) | no |  | Client proxy without resolution. |

### `dell.datatypes.helm.ApiOptions`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `host` | `string` | no |  | HTTP/HTTPS URL to Kubernetes API. |
| `api_key` | `string` | no |  | Bearer token used for authentication. |
| `ssl_ca_cert` | `string` | no |  | Either a path to a file or the content of a CA Cert file. Path can be relative to the blueprint or path to file on the orchestrator filesystem. |
| `verify_ssl` | `boolean` | no |  | Whether to verify SSL host certificate. |

### `dell.datatypes.helm.AuthenticationVariant`

Type representing all authentication variants. for different Kubernetes cloud providers. Each property represents separate supported variant of authentication. You should choose one variant and fill in only on property.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `gcp_service_account` | `string` | no |  | (JSON) Content of Google Cloud Platform Service Account file. |
| `aws_access_key_id` | `string` | no |  | Aws access key id, for authentication with aws. |
| `aws_secret_access_key` | `string` | no |  | Aws secret access key, for authentication with aws. |
| `aws_default_region` | `string` | no |  | Aws region, where the cluster deployed. |

### `dell.datatypes.helm.ClientConfig`

Configuration properties for Helm to interact with kubernetes cluster. If kube_config file is not provided then kube_token and kube_api_server should be provided.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `configuration` | [`dell.datatypes.helm.ConfigurationVariant`](#delldatatypeshelmconfigurationvariant) | no |  | Configuration properties of Kubernetes API. For now, until Helm support "--insecure" one of 1-3 must be used. 1. Kubernetes config file contained by blueprint archive 2. Kubernetes config file previously uploaded into the orchestrator manager file system. 3. Content of Kubernetes config file (YAML). 4. Kubernetes API set of properties |
| `authentication` | [`dell.datatypes.helm.AuthenticationVariant`](#delldatatypeshelmauthenticationvariant) | no |  | Authentication properties of Kubernetes Cloud providers. Optional. Currently supported providers: Google Cloud Platform. |
| `host` | `string` | no |  | This is either the IP or the routable hostname or fully qualified domain name of the Kubernetes API endpoint. |
| `port` | `integer` | no |  | The port that the Kubernetes API server is listening on. |
| `ssl_ca_cert` | `string` | no |  | PEM-encoded certificate authority certificate data. |
| `verify_ssl` | `string` | no |  | Either "TLS" or "Token". If providing TLS, then User Certificate and Private Key will be provided. If Token is selected, then Bearer Token will need to be provided. |
| `key_file` | `string` | no |  | If "TLS" is selected for authentication, this is the content of the PEM-encoded data from a client key file for TLS. |
| `cert_file` | `string` | no |  | If "TLS" is selected for authentication, this is the content of the PEM-encoded data from a client cert file for TLS. |
| `token` | `string` | no |  | If "Token" is selected for authentication, this is the content of the bearer token for authentication to the Kubernetes cluster. |

### `dell.datatypes.helm.ReleaseConfig`

configuration properties for release node type.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | Name of the created release. |
| `chart` | `string` | yes |  | Name of the chart to install.For example: stable/mysql. |
| `values_file` | `string` | no |  | Path to values files. |
| `set_values` | *(untyped)* | no | `[]` | List of variables names and values to set. For example: - name: x value: y - name: a value: b It equals to --set x=y --set a=b in helm command. |
| `flags` | *(untyped)* | no | `[]` | List of flags add to both "helm install" and "helm uninstall" commands. For example: - name: namespace value: my_namespace If the flag not requieres value, omit "value" and specify only the name as element in the list. |
| `environment_variables` | `dict` | no | `{}` | Environment variables to set during the process calling helm. |

### `dell.datatypes.helm.RepoConfig`

configuration properties for repo node type.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | yes |  | Name of the repo that added/removed. |
| `repo_url` | `string` | yes |  | URL of the repo to add. |
| `flags` | *(untyped)* | no | `[]` | List of flags add to both "helm repo add" and "helm repo remove" commands. For example: - name: namespace value: my_namespace If the flag not requieres value, omit "value" and specify only the name as element in the list. |
| `environment_variables` | `dict` | no | `{}` | Environment variables to set during the process calling helm. **Note:** Accepted but ignored. Only Release operations read environment_variables. |

### `dell.datatypes.helm.RegistryConfig`

Login and logout of a helm registry in the deployment directory.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `host` | `string` | no |  | The host argument for the helm registry login command. |
| `flags` | *(untyped)* | no | `[]` | List of flags to add to "helm registry login". The logout command only takes the host parameter and inherited "flags". |
| `environment_variables` | `dict` | no | `{}` | Environment variables to set during the process calling helm. **Note:** Accepted but ignored. Only Release operations read environment_variables. |

### `dell.datatypes.FileSource`

File needed by a plugin. Used directly for a file packaged in the blueprint archive; remote files use the protocol types derived from it.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `url` | `string` | yes |  | Location of the file. A file in the blueprint archive uses the file:/// prefix followed by its path relative to the blueprint root, for example file:///resources/tool.tar.gz; ".." is rejected. Remote files use the scheme of their type. Credentials in the url (user[:password]@) are rejected; use auth. |
| `checksum` | [`dell.datatypes.FileSource.Checksum`](#delldatatypesfilesourcechecksum) | no |  | Expected checksum of the complete file. Optional. |
| `limits` | [`dell.datatypes.FileSource.Limits`](#delldatatypesfilesourcelimits) | no |  | Retrieval limits. Defaults apply when omitted. |

### `dell.datatypes.FileSource.Checksum`

Cryptographic integrity checksum validation for the downloaded file.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `algorithm` | `string` | no | `sha256` | Hash algorithm (sha256 default, md5, sha384, sha512). md5 is accepted and logs a warning. Allowed values: `md5`, `sha256`, `sha384`, `sha512`. |
| `value` | `string` | yes |  | Hex-encoded digest string. |

### `dell.datatypes.FileSource.Limits`

Guardrail resource limits (timeout and maximum file size) for download retrieval.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `timeout` | `integer` | no | `300` | Maximum time in seconds for one retrieval attempt. Range is 1 to 3600 seconds. Default is 300. Constraint `in_range`: `1`, `3600`. |
| `max_size` | `integer` | no | `100` | Maximum file size in MiB. Range is 1 to 10240 MiB. Default is 100. Constraint `in_range`: `1`, `10240`. |

### `dell.datatypes.FileSource.Https`

HTTPS download. url is https://host[:port]/path/file.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.Https.Auth`](#delldatatypesfilesourcehttpsauth) | no |  | Authentication configuration (certificate, token, api_key, basic). Omit for anonymous access. |
| `ca_cert` | `string` | no |  | PEM CA bundle for a self-signed or private server, added to the system trust store. |
| `allow_insecure` | `boolean` | no | `false` | Skip TLS server verification (certificate and host name), also on redirects. TLS stays on and ca_cert is not used. Insecure; a warning is logged. |
| `allowed_redirects` | `integer` | no | `5` | Maximum number of redirects followed; 0 disables redirects. https targets only, server verified again on each, credentials sent only to the original host. A redirect beyond the limit or outside these rules fails with source_unavailable. Range is 0 to 10. Default is 5. Constraint `in_range`: `0`, `10`. |

### `dell.datatypes.FileSource.Http`

HTTP download. url is http://host[:port]/path/file. Cleartext; a warning is logged when auth is used.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.Http.Auth`](#delldatatypesfilesourcehttpauth) | no |  | Basic authentication configuration. Omit for anonymous access. |
| `allowed_redirects` | `integer` | no | `5` | Maximum number of redirects followed; 0 disables redirects. http or https targets, https servers verified, credentials sent only to the original host. A redirect beyond the limit or outside these rules fails with source_unavailable. Range is 0 to 10. Default is 5. Constraint `in_range`: `0`, `10`. |

### `dell.datatypes.FileSource.Ftps`

FTPS download (explicit TLS, passive mode, encrypted data channel). url is ftps://host[:port]/path/file.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.Ftps.Auth`](#delldatatypesfilesourceftpsauth) | no |  | Authentication configuration (client certificate or basic). Omit for anonymous login. |
| `ca_cert` | `string` | no |  | PEM CA bundle for a self-signed or private server. |
| `allow_insecure` | `boolean` | no | `false` | Skip TLS server verification (certificate and host name). TLS stays on and ca_cert is not used. Insecure; a warning is logged. |

### `dell.datatypes.FileSource.Ftp`

FTP download. url is ftp://host[:port]/path/file. Anonymous only, passive mode.

**Derived from:** `dell.datatypes.FileSource`

_No properties._

### `dell.datatypes.FileSource.Sftp`

SFTP download. url is sftp://host[:port]/path/file.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.Ssh.Auth`](#delldatatypesfilesourcesshauth) | yes |  | SSH login credentials (username required; private_key, password, or both). |
| `host_key` | `string` | yes |  | Expected server public key in OpenSSH format, for example "ssh-ed25519 AAAAC3...". |

### `dell.datatypes.FileSource.Scp`

SCP download. Legacy protocol; prefer FileSource.Sftp. url is scp://host[:port]/path/file.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.Ssh.Auth`](#delldatatypesfilesourcesshauth) | yes |  | SSH login credentials (username required; private_key, password, or both). |
| `host_key` | `string` | yes |  | Expected server public key in OpenSSH format, for example "ssh-ed25519 AAAAC3...". |

### `dell.datatypes.FileSource.Smb`

SMB 2/3 download with NTLMv2. url is smb://server[:port]/share/path/file.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.Smb.Auth`](#delldatatypesfilesourcesmbauth) | yes |  | NTLMv2 credentials (username, password, and optional domain). |
| `require_encryption` | `boolean` | no | `true` | Require SMB3 packet encryption. Default is true. When false, unencrypted sessions are allowed; a warning is logged. |

### `dell.datatypes.FileSource.S3`

S3 or S3-compatible download. url is s3://bucket/key. Credentials from the executor environment are never used.

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `auth` | [`dell.datatypes.FileSource.S3.Auth`](#delldatatypesfilesources3auth) | no |  | SigV4 access credentials. Omit for an unsigned request to a public bucket. |
| `unsigned` | `boolean` | no | `false` | Send an unsigned request to a public bucket. Optional: a value without auth is already unsigned. Cannot be combined with auth. |
| `region` | `string` | no | `us-east-1` | AWS or S3 endpoint region. Default is us-east-1. |
| `endpoint_url` | `string` | no |  | https URL of an S3-compatible endpoint. AWS is used when omitted. |
| `path_style` | `boolean` | no | `false` | Use path-style bucket addressing (https://endpoint/bucket/key). Default is false (virtual-hosted). |
| `ca_cert` | `string` | no |  | PEM CA bundle for a private endpoint. |
| `allow_insecure` | `boolean` | no | `false` | Skip TLS verification of the endpoint (certificate and host name). TLS stays on and ca_cert is not used. Insecure; a warning is logged. |

### `dell.datatypes.FileSource.Git`

File from a Git repository. url is git+https://host/org/repo.git, git+http://host/org/repo.git, git+ssh://host/org/repo.git, or git+file:///path/to/repo.git (git+file only inside directories listed in the executor setting git_file_roots).

**Derived from:** `dell.datatypes.FileSource`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `ref` | `string` | no |  | Branch, tag, or full commit SHA. Default branch when omitted. |
| `path` | `string` | no |  | File in the repository, relative to its root. When omitted, a tar.gz archive of the repository at ref is published. |
| `auth` | [`dell.datatypes.FileSource.Git.Auth`](#delldatatypesfilesourcegitauth) | no |  | Required for git+ssh; not allowed for git+file. |
| `ca_cert` | `string` | no |  | PEM CA bundle for a self-signed or private git+https server. |
| `allow_insecure` | `boolean` | no | `false` | git+https only (setting it for git+http, git+ssh, or git+file is rejected). Skip TLS server verification (certificate and host name), also on redirects. TLS stays on and ca_cert is not used. Insecure; a warning is logged. |
| `host_key` | `string` | no |  | Expected server public key for git+ssh (required for git+ssh). |
| `allowed_redirects` | `integer` | no | `5` | git+https and git+http only (setting it for git+ssh or git+file is rejected). Maximum number of HTTP redirects followed, with the same rules as FileSource.Https and FileSource.Http; 0 disables redirects. Range is 0 to 10. Default is 5. Constraint `in_range`: `0`, `10`. |

### `dell.datatypes.FileSource.Https.Auth`

Any combination is allowed. Configured methods are tried in the order certificate, token, api_key, basic; the next one is used after a 401 or 403 response.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `certificate` | [`dell.datatypes.FileSource.Auth.Certificate`](#delldatatypesfilesourceauthcertificate) | no |  | Client certificate for mutual TLS. |
| `token` | `string` | no |  | Bearer token, sent as "Authorization: Bearer <token>". Use get_secret. |
| `api_key` | [`dell.datatypes.FileSource.Auth.ApiKey`](#delldatatypesfilesourceauthapikey) | no |  | Custom API key header and value. |
| `basic` | [`dell.datatypes.FileSource.Auth.Basic`](#delldatatypesfilesourceauthbasic) | no |  | Basic username and password authentication. |

### `dell.datatypes.FileSource.Http.Auth`

Sent in cleartext; a warning is logged.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `basic` | [`dell.datatypes.FileSource.Auth.Basic`](#delldatatypesfilesourceauthbasic) | yes |  | Basic username and password authentication. Cleartext; a warning is logged. |

### `dell.datatypes.FileSource.Ftps.Auth`

The client certificate is presented first, then the basic login.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `certificate` | [`dell.datatypes.FileSource.Auth.Certificate`](#delldatatypesfilesourceauthcertificate) | no |  | Client certificate for mutual TLS. |
| `basic` | [`dell.datatypes.FileSource.Auth.Basic`](#delldatatypesfilesourceauthbasic) | no |  | Basic username and password authentication. |

### `dell.datatypes.FileSource.Ssh.PrivateKeyAuth`

SSH public-key login, used by FileSource.Git (auth.ssh, git+ssh). Base type of FileSource.Ssh.Auth.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `username` | `string` | yes |  | SSH login name. |
| `private_key` | `string` | yes |  | PEM or OpenSSH private key. Use get_secret. |
| `passphrase` | `string` | no |  | Passphrase of an encrypted private_key. Use get_secret. |

### `dell.datatypes.FileSource.Ssh.Auth`

SSH login, used by FileSource.Sftp and FileSource.Scp. At least one of private_key and password. The key is tried first; the password only if no key is set or the server rejects the key. Both use username.

**Derived from:** `dell.datatypes.FileSource.Ssh.PrivateKeyAuth`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `private_key` | `string` | no |  | PEM or OpenSSH private key. Optional here (overrides FileSource.Ssh.PrivateKeyAuth) so that a password-only login is possible. Use get_secret. |
| `password` | `string` | no |  | SSH password login. Use get_secret. |

### `dell.datatypes.FileSource.Smb.Auth`

NTLMv2 login.

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `basic` | [`dell.datatypes.FileSource.Auth.Basic`](#delldatatypesfilesourceauthbasic) | yes |  | NTLMv2 basic username and password login. |
| `domain` | `string` | no |  | NTLM domain or workgroup. Empty for a local account. |

### `dell.datatypes.FileSource.S3.Auth`

Access key used to sign requests (SigV4).

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `access_key_id` | `string` | yes |  | AWS or S3 access key ID. |
| `secret_access_key` | `string` | yes |  | AWS or S3 secret access key. Use get_secret. |
| `session_token` | `string` | no |  | Temporary-credential session token. Use get_secret. |

### `dell.datatypes.FileSource.Git.Auth`

Allowed methods depend on the transport in url: git+https - certificate, token, basic (tried in that order); git+http - basic (cleartext, warning logged); git+ssh - ssh (required, key only).

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `certificate` | [`dell.datatypes.FileSource.Auth.Certificate`](#delldatatypesfilesourceauthcertificate) | no |  | Client certificate for git+https mutual TLS. |
| `token` | `string` | no |  | Bearer token, sent as "Authorization: Bearer <token>". Use get_secret. |
| `basic` | [`dell.datatypes.FileSource.Auth.Basic`](#delldatatypesfilesourceauthbasic) | no |  | Basic username and password / PAT authentication. |
| `ssh` | [`dell.datatypes.FileSource.Ssh.PrivateKeyAuth`](#delldatatypesfilesourcesshprivatekeyauth) | no |  | git+ssh only (required there). SSH public-key login. |

### `dell.datatypes.FileSource.Auth.Basic`

Username and password (http, https, ftps, smb, git).

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `username` | `string` | yes |  | Login username. |
| `password` | `string` | yes |  | Login password. Use get_secret. |

### `dell.datatypes.FileSource.Auth.ApiKey`

API key sent in a request header (https).

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `header` | `string` | yes |  | Custom HTTP header name, for example X-API-Key. |
| `value` | `string` | yes |  | API key secret value. Use get_secret. |

### `dell.datatypes.FileSource.Auth.Certificate`

Client certificate for mutual TLS (https, ftps, git).

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `client_cert` | `string` | yes |  | Client certificate in PEM format. |
| `client_key` | `string` | yes |  | Client private key in PEM or PKCS#8 format. Use get_secret. |
| `client_key_password` | `string` | no |  | Password or passphrase for an encrypted client_key. Use get_secret. |
