---
title: "Terraform Plugin"
---

# Terraform Plugin

> **Back to plugin index:** [Dell Automation Platform Plugins](../../index.md)

The Terraform plugin runs HashiCorp Terraform modules as part of a Dell Automation Platform blueprint. One node type installs or locates the Terraform CLI on the orchestrator. A second node type represents one Terraform root module: the plugin fetches the module source, generates backend and provider files, runs `init`, `plan` and `apply`, and publishes the Terraform state and outputs as runtime properties so that other nodes can use them. Uninstall runs `terraform destroy`. Day-2 workflows cover planning, re-applying with new inputs, refreshing state, importing existing resources, migrating state, cost estimation and updating the Terraform binary. Optional linting, security scanning, tagging, policy and cost tools plug into the same module.

| Item | Value |
|---|---|
| Package name | `terraform-plugin` |
| Version documented | **1.2.4.2** |
| Executor | `central_deployment_agent` (Terraform runs on the orchestrator, not on a target host) |
| Supported targets | Anything a Terraform provider can manage: public and private clouds, virtualization, network and IPAM services, SaaS APIs |
| Default Terraform version | 1.14.3 (Linux amd64, downloaded from `releases.hashicorp.com`) |
| Node types | 2 |
| Relationships | 1 (`dell.relationships.terraform.run_on_host`) |
| Day-2 workflows | 7 |

**Reference pages:** [Inputs](inputs.md) · [Outputs](outputs.md) · [Operations](operations.md) · [Use cases](use-cases.md) · [Troubleshooting](troubleshooting.md)

---

## When to use this plugin

Use the Terraform plugin when infrastructure is already described in Terraform, or when a Terraform provider is the best available integration for a target:

- Reuse existing Terraform modules from a blueprint without rewriting them as native node types.
- Provision cloud or on-premises infrastructure through any Terraform provider, and pass the results to later blueprint steps.
- Put quality, security and policy checks (tflint, tfsec, Open Policy Agent) and cost estimates (Infracost) in front of changes.
- Tag every taggable resource consistently with Terratag.
- Bring resources that were created outside the blueprint under Terraform management with `terraform import`.
- Keep Terraform state in a remote backend, and move it between backends.
- Detect drift between the Terraform configuration and the real infrastructure on day 2.

Related guides:

- To configure the hosts that Terraform creates, chain this plugin with the [Ansible](../ansible-plugin/content.md) or [Utilities](../utilities-plugin/content.md) plugins.

---

## How it works

```mermaid
flowchart LR
    U[User / Portal] -->|deploy blueprint or run workflow| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] -->|node operations| P[Terraform plugin<br/>central deployment agent]
        S[(Secrets)] -.->|cloud credentials,<br/>source credentials| O
    end
    M[(Module archive<br/>ZIP or tar.gz<br/>URL or blueprint file)] -->|fetched and extracted| P
    P -->|writes backend.tf,<br/>provider.tf, versions.tf.json,<br/>variables file| C[Terraform CLI<br/>init · plan · apply · destroy]
    P -.->|optional| T[tflint · tfsec · Terratag<br/>OPA · Infracost]
    C -->|provider APIs| X[Providers and targets<br/>clouds · vSphere · IPAM · SaaS]
    C <-->|state| B[(Local state or<br/>remote backend)]
    C -->|state and outputs| P
    P -->|runtime properties<br/>outputs · resources · plan| O
```

### Two node types and one relationship

| Node type | Represents | Install | Uninstall |
|---|---|---|---|
| `dell.nodes.terraform` | The Terraform CLI on the orchestrator | Downloads the binary from `installation_source` into the deployment directory, and downloads any provider packages listed in `plugins`. With `use_existing_resource: true` it uses an existing binary instead | Removes the downloaded binary. Nothing is removed when `use_existing_resource` is `true` |
| `dell.nodes.terraform.Module` | One Terraform root module and its state | Fetches the source, runs `init` and `apply`, then refreshes state and reads outputs | Runs `terraform destroy` for everything in the module state |

Every `Module` node needs a `dell.relationships.terraform.run_on_host` relationship to a `dell.nodes.terraform` node. The relationship passes the binary location and working directories to the module. The `Module` type has no property of its own that points at a binary.

### Module lifecycle

| Stage | Operation | What the plugin does |
|---|---|---|
| install: `create` | setup | Validates the tflint, tfsec and Terratag configuration if they are enabled |
| install: `configure` | apply | `terraform init`, Terratag if enabled, comparison with a stored plan if one exists, tflint and tfsec if enabled, `terraform apply -auto-approve`, then `show` and `output` |
| install: `start` | state pull | Refresh-only apply, `state pull`, `plan`, `output`. Writes `resources`, `outputs`, `drifts` and `is_drifted` |
| uninstall: `delete` | destroy | `terraform plan` and `terraform destroy -auto-approve`, then removes downloaded tool binaries |
| `heal` and `update` | reload | Re-fetches the source, applies again, and pulls state (see [Day-2 changes](#day-2-changes-and-the-plan-check)) |
| `check_drift` | drift check | Refresh and plan. The operation is aborted when the plan shows changes, and `drifts` lists them |
| `check_status` | status check | Plans, refreshes, and runs `terraform state show` for each planned resource. Lists resources that cannot be shown |

All Terraform commands run with `-no-color` and, where Terraform supports it, `-input=false`. The plugin never waits for interactive input.

```mermaid
flowchart LR
    subgraph install
        A[setup tools] --> B[init] --> C[tflint · tfsec] --> D[apply] --> E[refresh and<br/>state pull]
    end
    subgraph day2 [day 2]
        F[terraform_plan] -->|stored plan| G[reload_terraform_template]
        H[refresh_terraform_resources] --> I[drifts · is_drifted]
    end
    subgraph uninstall
        J[destroy] --> K[remove tool binaries]
    end
    E --> F
    G --> J
```

### Day-2 changes and the plan check

`terraform_plan` saves the JSON plan in `plan` and the readable plan in `plain_text_plan`. When `reload_terraform_template` (or a deployment `update`) later applies, the plugin plans again and compares the resource changes with the stored plan. If they differ, the apply stops with *"The new plan differs from the old plan"*. This means the change that runs is the change that was reviewed. Set `force: true` on `reload_terraform_template` to skip the comparison. `force` also skips tflint and tfsec.

### Quality, security, policy and cost tools

Each tool is optional, has its own property on the `Module` node, and is downloaded from its public release URL on first use unless you set `executable_path`.

| Tool | Property | When it runs | Effect |
|---|---|---|---|
| tflint | `tflint_config` | Every apply when `enable: true` (not with `force`). Also on demand with the `terraform.tflint` operation | A failed tflint run fails the operation. `config` is converted to a `.tflint.hcl` file |
| tfsec | `tfsec_config` | Every apply when `enable: true` (not with `force`). Also on demand with `terraform.tfsec` | Default `flags_override` is `[soft_fail]`, so findings are logged but do not fail. Remove `soft_fail` to enforce |
| Terratag | `terratag_config` | During plan and apply when `enable: true`. On demand with `terraform.terratag`, which also re-applies the module | Adds `tags` to every taggable resource. The deployment's resource tags are merged into `tags` |
| Open Policy Agent | `opa_config` | Only on demand, with the `terraform.opa` operation | Evaluates the current plan against the `policy_bundles`. The default decision is `terraform/deny`. Any non-empty result fails the operation |
| Infracost | `infracost_config` | Only on demand, with the `run_infracost` workflow or the `terraform.infracost` operation | Writes a cost breakdown to `infracost` and `plain_text_infracost`. Needs an Infracost `api_key` |

Operations without a dedicated workflow (`terraform.opa`, `terraform.tflint`, `terraform.tfsec`, `terraform.terratag`) are run with the built-in `execute_operation` workflow.

---

## Capabilities

### Node types

| Node type | Derived from | Main properties |
|---|---|---|
| `dell.nodes.terraform` | `dell.nodes.SoftwareComponent` | `resource_config` (`use_existing_resource`, `installation_source`, `plugins`), `terraform_config` (`executable_path`) |
| `dell.nodes.terraform.Module` | `dell.nodes.ApplicationModule` | `resource_config` (source, variables, backend, providers), tool configs, size limits |

### Day-2 workflows

| Workflow | Runs on | Purpose |
|---|---|---|
| `terraform_plan` | Module | Run `terraform plan`, optionally with a new `source`, `source_path`, `variables` or `environment_variables`. Saves `plan` and `plain_text_plan` for review. Variable overrides apply to this plan only. A new `source` or `source_path` is saved |
| `reload_terraform_template` | Module | Apply again, with a new `source`, `source_path`, `variables` or `environment_variables`. `destroy_previous: true` destroys the existing resources first. `force: true` skips the plan comparison, tflint and tfsec |
| `refresh_terraform_resources` | Module | Refresh the state from the real infrastructure, plan, and update `resources`, `outputs`, `drifts` and `is_drifted`. Does not change infrastructure |
| `import_terraform_resource` | Module | Run `terraform import` for a `resource_address` in the module and a provider `resource_id`, then refresh state |
| `run_infracost` | Module | Estimate cost with Infracost. Enabled by default in this workflow, regardless of `infracost_config.enable` |
| `migrate_state` | Module | Write a new `backend` and run `terraform init -migrate-state`, with optional `backend_config` key/value pairs |
| `update_terraform_binary` | Terraform binary | Remove the binary and install a new one from the required `installation_source` URL |

Every workflow accepts `node_ids` or `node_instance_ids` to limit which nodes it runs on. For `terraform_plan`, `migrate_state` and `update_terraform_binary` these two parameters are mutually exclusive. Full parameters are in [Operations](operations.md).

### Relationships

| Relationship | From → To | Purpose |
|---|---|---|
| `dell.relationships.terraform.run_on_host` | Module → `dell.nodes.terraform` | Gives the module the Terraform executable path and working directories. Required for every Module |

Use the generic `dell.relationships.depends_on` to order a Module after other nodes whose attributes it reads, and to order other nodes after a Module whose outputs they read.

---

## Inputs at a glance

Most configuration lives in the Module's `resource_config` (type `dell.types.terraform.RootModule`). The full property tables are on the [Inputs](inputs.md) page.

| Property | Applies to | Notes |
|---|---|---|
| `source.location` | Module | **Required.** URL or blueprint-relative path of a ZIP or tar.gz archive with the Terraform files. Optional `source.username` and `source.password` for protected URLs |
| `source_path` | Module | Folder inside the archive that holds the root module, for example `modules/web` |
| `variables` | Module | Terraform input variables, passed to Terraform as a JSON variables file. Values can use `get_secret`, `get_input` and `get_attribute` |
| `tfvars` | Module | Name of a `.tfvars` file in the module to use **instead of** `variables` |
| `environment_variables` | Module | Environment for every Terraform command, for example provider credentials such as `AWS_ACCESS_KEY_ID`. Read them from `get_secret` |
| `backend` | Module | Backend that the plugin writes to `backend.tf`: `name` (for example `s3`, `azurerm`) and `options`. Leave empty to keep local state or a backend that the module already defines |
| `provider` | Module | Provider blocks written to `provider.tf` (`filename` sets another file name): a list of `{ name, options }` |
| `required_providers` | Module | `required_providers` block written to `versions.tf.json` (`filename` sets another file name) |
| `flags_override` | Module | Extra Terraform CLI flags. A string is appended. A dict such as `{lock-timeout: 60s}` becomes `--lock-timeout=60s`. Flags that a subcommand does not support are dropped for that subcommand |
| `log_stdout` | Module | `false` hides Terraform `plan` and `apply` output from the execution log |
| `store_output_secrets` | Module | Map of Terraform output name to platform secret name. The plugin creates or updates those secrets after each apply or refresh |
| `obfuscate_sensitive` | Module | `true` masks every Terraform output marked `sensitive` in the `outputs` runtime property |
| `provider_upgrade` | Module | `true` adds `--upgrade` to `terraform init` |
| `tflint_config`, `tfsec_config`, `terratag_config`, `opa_config`, `infracost_config` | Module | Tool settings. Each has `enable` (default `false`), `installation_source` and `executable_path` |
| `max_runtime_property_size`, `max_stored_filesize`, `store_plugins_dir` | Module | Size guards for the module files that the plugin packages and keeps between operations. Files over `max_stored_filesize` and provider plugin files are left out unless `store_plugins_dir` is `true` |
| `general_executor_process` | Module | Options for the process that runs the CLI. Default `max_sleep_time: 300` |
| `resource_config.use_existing_resource`, `resource_config.installation_source`, `resource_config.plugins` | Terraform binary | Use an existing binary, or download one. `plugins` maps a provider address to a provider ZIP URL to pre-download |
| `terraform_config.executable_path` | Terraform binary | Path of an existing binary, used with `use_existing_resource: true` |

Read credentials from platform secrets rather than typing them into the blueprint:

```yaml
resource_config:
  source:
    location: https://repo.example.com/terraform/network-module.zip
    username: { get_secret: module_repo_user }
    password: { get_secret: module_repo_token }
  variables:
    region: { get_input: region }
  environment_variables:
    AWS_ACCESS_KEY_ID: { get_secret: aws_access_key_id }
    AWS_SECRET_ACCESS_KEY: { get_secret: aws_secret_access_key }
```

## Outputs at a glance

The plugin writes runtime properties that later nodes, blueprint outputs and capabilities can read with `get_attribute`. The full list is on the [Outputs](outputs.md) page.

| Runtime property | Node type | Meaning |
|---|---|---|
| `outputs` | Module | The module's Terraform outputs, as returned by `terraform output -json`. Each entry has `value`, `type` and `sensitive`, so read a value with `[node, outputs, <name>, value]` |
| `resources` | Module | Resources in the state, keyed by resource name. Read attributes with `[node, resources, <name>, instances, 0, attributes, <attribute>]` |
| `state` | Module | Same content as `resources`, kept for backward compatibility |
| `plan`, `plain_text_plan` | Module | JSON and readable plan from the last `terraform_plan` run |
| `drifts`, `is_drifted` | Module | Resources whose plan shows changes, and whether any drift exists. `is_drifted` is written as a boolean (`true` or `false`), although the plugin definition declares it as a `dict`. Updated by install, refresh, reload and import |
| `opa_evaluation_result`, `opa_evaluation_result_json` | Module | Pass or fail of the last policy evaluation, and the full OPA response |
| `infracost`, `plain_text_infracost` | Module | JSON and table output of the last Infracost run |
| `tflint_config`, `tfsec_config`, `terratag_config`, `opa_config`, `infracost_config` | Module | The tool configuration actually used, after merging overrides |
| `terraform_version` | Module | Detected Terraform version (`terraform_version`), and whether it is older than 1.14.3 (`terraform_outdated`) |
| `resource_config` | Module | Rendered copy of the last `resource_config` used, including persisted overrides |
| `previous_tf_state_file` | Module | Path of the state file from the previous run |
| `terraform_source` | Module | Packaged copy of the module files, when the platform keeps it in runtime properties |
| `executable_path`, `plugins_dir`, `storage_path` | Both | Terraform binary path, provider plugins directory and working directory on the orchestrator |

```yaml
capabilities:
  vm_public_ip:
    value: { get_attribute: [cloud_resources, outputs, public_ip, value] }
  vm_id:
    value: { get_attribute: [cloud_resources, resources, web, instances, 0, attributes, id] }
```

---

## Limitations and what the plugin does not do

Plan blueprints around these behaviours:

**Scope and environment**
- Terraform and all tools run on the orchestrator, as the central deployment agent. The orchestrator must reach the provider APIs, the module source, and the state backend.
- The default download URLs are Linux amd64 builds on `releases.hashicorp.com` and GitHub releases. Without outbound internet access, set `use_existing_resource` and `executable_path` for Terraform, and `executable_path` for each tool. Pre-download providers with `plugins`. When the plugins directory contains files, `terraform init` runs with `--plugin-dir`.
- A tool `executable_path` outside the node instance directory must already exist. The plugin will not create it.
- The module source must be an archive (ZIP or tar.gz) by URL or as a blueprint file. `source_path` selects a folder inside it.
- Each `Module` node is one root module with one state. Use several Module nodes for several root modules.

**Not automatic**
- OPA and Infracost never run during install or apply. Run them on demand before you apply (see [Use cases](use-cases.md)).
- tfsec runs in `soft_fail` mode by default, so findings do not stop the apply.
- tflint and tfsec are skipped when `force: true`.
- `refresh_terraform_resources` updates the state and runtime properties only. It never corrects drift. Run `reload_terraform_template` to apply the configuration again.

**Lifecycle and state**
- Uninstall runs `terraform destroy` for **everything in the module state**, including resources added with `import_terraform_resource`.
- `reload_terraform_template` with `destroy_previous: true` destroys all module resources before applying again.
- Deployment update is not supported with a Terraform binary that the plugin downloaded. Module operations are skipped with an error during `update`. Use `use_existing_resource: true` with `terraform_config.executable_path` for deployments that you plan to update.
- `reload_terraform_template` needs at least one of `source`, `source_path`, `variables` or `environment_variables` to have a value, from the workflow or from the node properties.
- `variables` and `environment_variables` passed to `reload_terraform_template` or `import_terraform_resource` are merged into the stored `resource_config` and stay in use for later operations. Variable overrides passed to `terraform_plan` apply to that plan only.
- A stored `plan` that no longer matches makes a later apply fail. Run `terraform_plan` again, or use `force: true`.
- `migrate_state` needs a `backend`. It ignores `backend.credentials`. Pass backend credentials in `backend_config` or `environment_variables`.

**Data and secrets**
- `outputs` holds sensitive outputs in clear text unless `obfuscate_sensitive` is `true`, or the output is listed in `store_output_secrets`. Then the value is shown as `**********`. Non-sensitive outputs are never masked.
- `store_output_secrets` writes the output value to the secret, JSON-encoded if it is not a string.
- `backend.credentials` is not exported to the Terraform environment. Put backend credentials in `environment_variables`.
- When `tfvars` is set, the `variables` property is not passed to Terraform.
- `resources` is keyed by resource name only. Two resources with the same name and different types, for example `aws_instance.web` and `aws_eip.web`, overwrite each other. Use unique names, or read values through `outputs`.
- The `terraform_config.storage_path` and `terraform_config.plugins_dir` properties are deprecated. The plugin uses a directory per deployment and node instance.
- If the packaged module exceeds `max_runtime_property_size`, the plugin does not store it in `terraform_source`.

---

## Prerequisites

- Outbound access from the orchestrator to the module source, provider APIs and state backend. Also access to the Terraform and tool download URLs, unless you pre-stage the binaries.
- Provider credentials stored as platform secrets and passed through `environment_variables` or `variables`.
- A Terraform root module packaged as a ZIP or tar.gz archive, and published at a URL or included in the blueprint archive.
- For Infracost, an Infracost API key stored as a secret. For OPA, policy bundles as ZIP archives with Rego policies that define the decision you evaluate (default `terraform/deny`).
- Terraform 1.14.3 or later is recommended. Older versions work, but the plugin logs that the version is outdated.

## Using the plugin in a blueprint

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:terraform-plugin?version=>=1.2.4.2,<2.0.0.0

node_templates:
  terraform:
    type: dell.nodes.terraform

  cloud_resources:
    type: dell.nodes.terraform.Module
    properties:
      resource_config:
        source:
          location: https://repo.example.com/terraform/web-tier.zip
        variables:
          env_name: { get_input: env_name }
    relationships:
      - type: dell.relationships.terraform.run_on_host
        target: terraform
```

See [Use cases](use-cases.md) for complete patterns with architecture diagrams.
