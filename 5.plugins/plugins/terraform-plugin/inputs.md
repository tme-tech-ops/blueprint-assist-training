---
title: "Terraform Plugin: Inputs"
---


# Terraform Plugin: Inputs

> **Generated reference.** Produced by `_tooling/gen_reference.py` from the plugin definition (`plugin.yaml`) for version **1.2.4.2**. Do not edit by hand. Regenerate instead.


> **Back to plugin overview:** [content.md](content.md)

Inputs are the **properties** you set on a node template in your blueprint. Properties marked *Required: yes* have no default and must be supplied. *Required: yes (has default)* means the definition marks the property required but also gives it a default, so you can leave it out. Types that link below are structured data types defined by this plugin.

## Node types

| Node type | Derived from | Properties |
|---|---|---|
| [`dell.nodes.terraform`](#dellnodesterraform) | `dell.nodes.SoftwareComponent` | 2 |
| [`dell.nodes.terraform.Module`](#dellnodesterraformmodule) | `dell.nodes.ApplicationModule` | 11 |

### `dell.nodes.terraform`

**Derived from:** `dell.nodes.SoftwareComponent`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `terraform_config` | [`dell.types.terraform.DirectoryConfig`](#delltypesterraformdirectoryconfig) | no |  | Terraform directories for executions. |
| `resource_config` | [`dell.types.terraform.InstallConfig`](#delltypesterraforminstallconfig) | yes |  |  |

### `dell.nodes.terraform.Module`

**Derived from:** `dell.nodes.ApplicationModule`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `resource_config` | [`dell.types.terraform.RootModule`](#delltypesterraformrootmodule) | yes |  |  |
| `max_runtime_property_size` | `integer` | no | `1000000` | The maximum terraform source size that you want us to store in the runtime properties. Protect your manager. |
| `max_stored_filesize` | `integer` | no | `1000000` | The maximum file size that you want us to store in the rest service. Protect your manager. |
| `store_plugins_dir` | `boolean` | no | `false` | Whether to store terraform binary plugins. Protect your manager. |
| `provider_upgrade` | `boolean` | no | `false` | Whether to add "--upgrade" to init command. |
| `general_executor_process` | `dict` | no | `{"max_sleep_time": 300}` | Additional keyword args to send the the general executor process argument. |
| `tflint_config` | [`dell.types.terraform.tflint`](#delltypesterraformtflint) | no |  |  |
| `tfsec_config` | [`dell.types.terraform.tfsec`](#delltypesterraformtfsec) | no |  |  |
| `terratag_config` | [`dell.types.terraform.terratag`](#delltypesterraformterratag) | no |  |  |
| `infracost_config` | [`dell.types.terraform.infracost`](#delltypesterraforminfracost) | no |  |  |
| `opa_config` | [`dell.types.terraform.opa`](#delltypesterraformopa) | no |  |  |

## Data types

### `dell.types.terraform.DirectoryConfig`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `executable_path` | `string` | no |  | The path to the terraform binary executable. |
| `storage_path` | `string` | no |  | Directory to store downloaded Terraform templates. The directory must either already exist and be writable by 'the platform service account', or alternatively be create-able by 'the platform service account'. The default is an empty string, which prompts the plugin to use the OS temporary directory. Update 0.13.5: DEPRECATED. |
| `plugins_dir` | `string` | no |  | Location where Terraform plugins are located. If a value is provided, then the Terraform plugin uses '--plugin-dir' with that value, ensuring that no plugins are downloaded on-the-fly, for increased stability. If a value is not provided, plugins will be downloaded on-the-fly. This is not recommended in production environments. Update 0.13.5: DEPRECATED. |

### `dell.types.terraform.InstallConfig`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `use_existing_resource` | `boolean` | no | `false` | If true, use an existing Terraform installation rather than installing it |
| `installation_source` | `string` | no | `https://releases.hashicorp.com/terraform/1.14.3/terraform_1.14.3_linux_amd64.zip` | Location to download the Terraform executable binary from. Ignored if 'use_existing' is true. |
| `plugins` | *(untyped)* | no | `{}` | List of plugins to download and install. **Note:** A map of plugin name to source, despite the definition calling it a list. Default is an empty map. |

### `dell.types.terraform.Backend`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `name` | `string` | no |  | Some name. |
| `options` | *(untyped)* | no |  | Should be a dictionary of key/values. |
| `credentials` | *(untyped)* | no |  | Should be a dictionary of environment variables to export during execution. |

### `dell.types.terraform.Provider`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `filename` | `string` | no | `provider.tf` | Some name. |
| `providers` | `list` | no |  | A list of providers with { name: string, options: dict } structure |

### `dell.types.terraform.RequiredProviders`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `filename` | `string` | no | `versions.tf.json` | Some name. |
| `required_providers` | `dict` | no |  | A dict of required providers |

### `dell.types.terraform.SourceSpecification`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `location` | `string` | yes |  | Path or URL to the ZIP file containing the Terraform project. If this is a path, then it must be relative to the blueprint's root. |
| `username` | `string` | no |  | Username to authenticate with |
| `password` | `string` | no |  | Password to authenticate with |

### `dell.types.terraform.RootModule`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `source` | [`dell.types.terraform.SourceSpecification`](#delltypesterraformsourcespecification) | yes |  | Specification of Terraform module's source. |
| `source_path` | `string` | no | `""` | The path within the source property, where the terraform files may be found. |
| `backend` | [`dell.types.terraform.Backend`](#delltypesterraformbackend) | no | `{}` | If a backend is not defined in source, and you want to use a specific backend, define that here. |
| `provider` | [`dell.types.terraform.Provider`](#delltypesterraformprovider) | no | `{}` | If a provider is not defined in source, and you want to use a specific provider, define that here in a list. |
| `required_providers` | [`dell.types.terraform.RequiredProviders`](#delltypesterraformrequiredproviders) | no | `{}` | If required providers are not defined in source, and you want to use a specific provider, define that here in a list. |
| `variables` | *(untyped)* | no | `{}` | A dictionary of variables. |
| `environment_variables` | *(untyped)* | no | `{}` | A dictionary of environment variables. |
| `flags_override` | `list` | no | `[]` | If you wish to add or modify flags, configure here. A list of flag elements. Strings will be appended to the command. Dicts will be translated to bash key=vars. For example, "{'loglevel': 'debug'}", becomes "--loglevel=debug". |
| `log_stdout` | `boolean` | no | `true` | Set to false, if you wish to suppress stdout logging for apply and plan commands. |
| `tfvars` | `string` | no |  | file Name .tfvars |
| `store_output_secrets` | `dict` | no |  | add/update secrets from terraform senstive outputs. should be in this format terraform_output_name: secrets_to_created_or_updated |
| `obfuscate_sensitive` | `boolean` | no | `false` |  |

### `dell.types.terraform.tfsec`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `installation_source` | `string` | no | `https://github.com/aquasecurity/tfsec/releases/download/v1.1.3/tfsec-linux-amd64` | The URL to download the tfsec binary from. |
| `executable_path` | `string` | no |  | If the binary is located on the file system, this is the path on the file system. |
| `config` | *(untyped)* | no |  | The tfsec config file can override various tfsec configurations. |
| `flags_override` | `list` | no | `["soft_fail"]` | tfsec can by run with no arguments and will act on the current folder. For a richer experience, there are many additional command line arguments that you can make use of. For example: [ "debug", "run-statistics"] (without --) |
| `enable` | `boolean` | no | `false` |  |

### `dell.types.terraform.opa`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `installation_source` | `string` | no | `https://github.com/open-policy-agent/opa/releases/download/v0.47.4/opa_linux_amd64_static` | The URL to download the OPA binary from. |
| `executable_path` | `string` | no |  | Path to an existing OPA binary on the system, if you prefer to use an existing installation. |
| `config` | *(untyped)* | no |  | OPA configuration file to override any default OPA behavior. |
| `policy_bundles` | *(untyped)* | no |  | The policy bundles to use with OPA exec. This should be a list of dictionaries with location, name, and username/password (optional) keys. Policy bundles should be provided as ZIP archives. |
| `flags_override` | `list` | no |  | OPA exec runs with the --bundle and --decision arguments. Additional CLI flags can be specified here. This should be unnecessary, as --bundle and --decision should cover all use cases. |
| `enable` | `boolean` | no | `false` |  |

### `dell.types.terraform.tflint`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `installation_source` | `string` | no | `https://github.com/terraform-linters/tflint/releases/download/v0.34.1/tflint_linux_amd64.zip` | The URL to download the tflint binary from. |
| `executable_path` | `string` | no |  | If the binary is located on the file system, this is the path on the file system. |
| `config` | *(untyped)* | no |  | Configuration for tflint. It can be a list of strings or a list of dicts. If a list of dicts are provided, they should be in a format: type_name, option_name, option_value. This will be translated to HCL. For example, this dict: - type_name: plugin option_name: foo option_value: enabled: true version: "0.1.0" source: "github.com/org/tflint-ruleset-foo" ...will be translated to: plugin "foo" { enabled = true version = "0.1.0" source = "github.com/org/tflint-ruleset-foo" } This is also useful for configuring rules, for example: - type_name: rule option_name: aws_instance_invalid_type option_value: enabled: true ...becomes: rule "aws_instance_invalid_type" { enabled = true } If "options" is not provided, the result will be a block like this: config { module = true } |
| `flags_override` | `list` | no | `[{"loglevel": "debug"}]` | The plugin has its own internal logic for appending flags to the tflint command. However, if you wish to add or modify flags, configure here. A list of flag elements. Strings will be appended to the command. Dicts will be translated to bash key=vars. For example, "{'loglevel': 'debug'}", becomes "--loglevel=debug". |
| `env` | `dict` | no |  | Additional env vars for duration of tflint executions, which are not part of the Terraform environment variables set. This is a subset. |
| `enable` | `boolean` | no | `false` |  |

### `dell.types.terraform.terratag`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `installation_source` | `string` | no | `https://github.com/env0/terratag/releases/download/v0.1.35/terratag_0.1.35_linux_amd64.tar.gz` | The URL to download the terratag binary from. |
| `executable_path` | `string` | no |  | If the binary is located on the file system, this is the path on the file system. |
| `tags` | `dict` | no | `{}` |  |
| `flags_override` | `list` | no |  | Optional CLI flags: dir=<path>, skipTerratagFiles=false, verbose=true, rename=false, filter=<regular expression> For example: flags_override: - verbose: True - rename: False (default) - filter: "aws_vpc"' |
| `enable` | `boolean` | no | `false` |  |

### `dell.types.terraform.infracost`

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| `installation_source` | `string` | no | `https://github.com/infracost/infracost/releases/download/v0.10.30/infracost-linux-amd64.tar.gz` | The URL to download the infracost binary from. |
| `executable_path` | `string` | no |  | If the binary is located on the file system, this is the path on the file system. |
| `api_key` | `string` | no | `""` | free API key used to retrieve prices from infracost Cloud Pricing API. |
| `enable` | `boolean` | no | `false` |  |
