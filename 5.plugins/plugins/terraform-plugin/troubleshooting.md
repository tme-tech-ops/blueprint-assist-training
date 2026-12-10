---
title: "Terraform Plugin: Troubleshooting"
---

# Terraform Plugin: Troubleshooting

> **Back to plugin overview:** [content.md](content.md)

## Where to look first

The plugin keeps the result of each Terraform run on the Module node instance. Check these runtime properties in the deployment before you read logs:

| Runtime property | Node type | Tells you |
|---|---|---|
| `plain_text_plan`, `plan` | Module | What the last `terraform_plan` run proposed |
| `drifts`, `is_drifted` | Module | Which resources differ from the configuration after the last refresh |
| `outputs`, `resources` | Module | What Terraform reported after the last apply or refresh |
| `resource_config` | Module | The configuration actually in use, including overrides saved by `reload_terraform_template` or `import_terraform_resource` |
| `terraform_version` | Module | Detected Terraform version, and whether it is older than 1.14.3 |
| `opa_evaluation_result_json` | Module | Full OPA response, including which rules denied the plan |
| `plain_text_infracost` | Module | Cost breakdown table from the last Infracost run |
| `tflint_config`, `tfsec_config`, `terratag_config`, `opa_config`, `infracost_config` | Module | The tool settings actually used, after merging overrides |
| `executable_path`, `plugins_dir`, `storage_path` | Both | Where the binary, provider plugins and working files are on the orchestrator |

The execution log shows each Terraform command and its output. Set `log_stdout: false` only when plan and apply output is too large. When a tool (tflint, tfsec, OPA, Infracost, Terratag) fails, the error message contains the exact command and the directory it ran in.

## Common problems

| Symptom | Likely cause | What to do |
|---|---|---|
| *"No executable was discovered"* or *"Terraform's executable not found from relationship"* | The Module has no `dell.relationships.terraform.run_on_host` relationship, or the binary node uses an `executable_path` that does not exist | Add the relationship to a `dell.nodes.terraform` node. With `use_existing_resource: true`, check that `terraform_config.executable_path` exists on the orchestrator |
| *"No download URL for terraform binary executable file was provided"* | `installation_source` is empty and `use_existing_resource` is `false` | Set `installation_source`, or use an existing binary |
| Binary download, `terraform init` or tool download times out | The orchestrator cannot reach `releases.hashicorp.com`, the Terraform registry or GitHub releases | Allow outbound access, or stage the binaries (`use_existing_resource`, tool `executable_path`) and providers (`plugins`) |
| *"The plugins value is not valid"* | `plugins` is not a map | Use `registry.terraform.io/<namespace>/<name>: <zip URL>` entries |
| *"The new plan differs from the old plan. Please Rerun plan workflow"* | A stored `plan` from an earlier `terraform_plan` no longer matches what Terraform would do now | Run `terraform_plan` again with the same inputs and review it, then reload. Use `force: true` only if you accept the difference |
| *"A new value for one of the following parameters must be provided: source, source_path, variables, environment_variables"* | `reload_terraform_template` had no value for any of them, either from the parameters or from the node properties | Pass at least one of them, for example the current `variables` |
| *"A new value for the following parameters must be provided: resource_address, resource_id"* | `import_terraform_resource` was run without both values | Pass both. `resource_address` must match a `resource` block in the module |
| Import fails with an address error | The module has no `resource` block at `resource_address` | Add the block to the module, publish it, and pass the new `source` to the import workflow |
| *"Failed executing terraform plan. If you ran plan prior to installation..."* | `terraform_plan` ran on a deployment whose Module reads attributes from nodes that are not installed yet | Install the deployment first, or remove those dependencies before planning |
| *"Policy evaluation failed. See opa_evaluation_result_json"* | An OPA rule returned a non-empty result for the plan | Read `opa_evaluation_result_json` for the denying rules. Change the inputs or the policy |
| OPA step fails before evaluating | `opa_config.policy_bundles` is missing, a bundle URL is unreachable, or the bundle is not a ZIP | Provide a list of bundles with `name` and `location` (and `username`/`password` if needed). Bundles must be ZIP archives |
| Apply fails with a *"TFLint error"* or *"TFsec error"* | tflint reported issues, or tfsec found issues with `soft_fail` removed | Fix the module, or adjust the rules in `config`. To log tfsec findings without failing, keep `soft_fail` in `flags_override` |
| *"Validation failed. Reasons: A static path to a ... executable was provided, and the path does not exist"* | A tool `executable_path` outside the node instance directory does not exist | Fix the path, or remove `executable_path` so that the tool is downloaded from `installation_source` |
| tflint *"Config option ... is not supported"* | A `tflint_config.config` entry uses a `type_name` that the plugin does not accept | Use block types such as `config`, `plugin` and `rule` |
| Infracost shows no prices or fails | Missing or invalid `api_key`, or no access to the Infracost pricing API | Store a valid key as a secret and set `infracost_config.api_key` |
| Terraform output contains a password in clear text in `outputs` | The output is `sensitive` but neither `obfuscate_sensitive` nor `store_output_secrets` is set | Set `obfuscate_sensitive: true`, or map the output in `store_output_secrets` to write it to the secret store |
| `get_attribute` on `outputs` returns an object instead of a value | Each output entry contains `value`, `type` and `sensitive` | Read `[node, outputs, <name>, value]` |
| A resource is missing from `resources` | Another resource with the same name but a different type overwrote it | Give resources unique names, or expose the value as a Terraform output |
| Backend authentication fails although `backend.credentials` is set | `backend.credentials` is not passed to Terraform | Put backend credentials in `environment_variables` (or `backend_config` for `migrate_state`) |
| `variables` seem to be ignored | `tfvars` is set, so the variables file named there is used instead | Remove `tfvars`, or put the values in that file |
| An extra CLI flag from `flags_override` has no effect | The flag is not supported by that Terraform subcommand, so the plugin dropped it | Check `terraform <subcommand> -help` for the flag name |
| *"The property resource_config.storage_path is no longer supported"* | A deprecated directory setting is in use | Remove it. The plugin manages a working directory per deployment and node instance |
| Module operations are skipped during deployment update with an error about the binary installation method | The Terraform binary was installed by the plugin. Deployment update is supported only with an existing binary | Create the deployment with `use_existing_resource: true` and `terraform_config.executable_path` |
| *"Not storing terraform_source, because its size is ..."* | The packaged module is larger than `max_runtime_property_size` | Remove large files from the module archive, or raise `max_runtime_property_size` |
| *"The operation ... is not a valid operation. Please use terraform.pull"* | The lifecycle `pull` operation was called directly | Run `terraform.pull`, or use `refresh_terraform_resources` |
| `check_drift` aborts with *"has drifts"* | The plan shows changes between the configuration and the real infrastructure | Inspect `drifts`, then run `reload_terraform_template` to apply the configuration again, or update the module to accept the change |
| *"The parameters node_ids and node_instance_ids are mutually exclusive"* | Both filters were given to `terraform_plan`, `migrate_state` or `update_terraform_binary` | Use only one of them |
| Terraform reports *"invalid memory address or nil pointer dereference"* | A transient Terraform panic | The plugin retries the operation automatically. If the panic repeats, check the Terraform and provider versions |

## Rolling back

- **Uninstall** runs `terraform destroy` and removes everything in the module state, including imported resources. Keep any resource that must survive the deployment out of the module.
- **To undo a day-2 change**, run `reload_terraform_template` with the previous `variables` or the previous `source`. Variable overrides are saved, so pass the old values explicitly.
- **To rebuild from scratch**, run `reload_terraform_template` with `destroy_previous: true`. All module resources are destroyed before the apply.
- **State** is in the module working directory on the orchestrator unless you configure a `backend`. Use a remote backend for state that must survive the orchestrator working directory, and move existing state with `migrate_state`.
- **Not reversible by the plugin:** changes that the providers make outside Terraform state, secrets written by `store_output_secrets`, and resources destroyed by uninstall or `destroy_previous`.
