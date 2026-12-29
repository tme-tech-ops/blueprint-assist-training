---
title: "Terraform Plugin: Use Cases"
---

# Terraform Plugin: Use Cases

> **Back to plugin overview:** [content.md](content.md)

Each use case below shows the goal, the node types or workflows involved, an architecture diagram, a minimal blueprint fragment, the outputs you can use, and points to watch. The fragments omit `inputs` and display metadata for brevity.

All fragments share the imports, one Terraform binary node, and one set of cloud credentials. The credentials are defined once with a YAML anchor and read from platform secrets:

```yaml
tosca_definitions_version: dell_1_1

imports:
  - dell/types/types.yaml
  - plugin:terraform-plugin?version=>=1.2.4.2,<2.0.0.0

dsl_definitions:
  aws_env: &aws_env
    AWS_ACCESS_KEY_ID: { get_secret: aws_access_key_id }
    AWS_SECRET_ACCESS_KEY: { get_secret: aws_secret_access_key }
    AWS_DEFAULT_REGION: { get_input: aws_region }

node_templates:
  terraform:
    type: dell.nodes.terraform
    # Defaults download Terraform 1.14.3 from releases.hashicorp.com
```

The examples use AWS because many teams know it. The same patterns work with any Terraform provider.

| # | Use case | Main node types and workflows |
|---|---|---|
| 1 | [Reuse an existing Terraform module from a blueprint](#1-reuse-an-existing-terraform-module-from-a-blueprint) | `dell.nodes.terraform.Module`, `backend`, `provider`, `required_providers` |
| 2 | [Policy and cost gates before apply](#2-policy-and-cost-gates-before-apply) | `tflint_config`, `tfsec_config`, `terratag_config`, `opa_config`, `infracost_config`, `terraform_plan`, `run_infracost` |
| 3 | [Import existing resources into Terraform management](#3-import-existing-resources-into-terraform-management) | `import_terraform_resource` |
| 4 | [Hand off Terraform outputs to Ansible](#4-hand-off-terraform-outputs-to-ansible) | `outputs`, `dell.nodes.ansible.Executor` |
| 5 | [Day-2 changes, refresh and drift](#5-day-2-changes-refresh-and-drift) | `terraform_plan`, `reload_terraform_template`, `refresh_terraform_resources` |
| 6 | [Remote state and backend migration](#6-remote-state-and-backend-migration) | `backend`, `migrate_state` |
| 7 | [Pinned Terraform binary for offline sites and deployment update](#7-pinned-terraform-binary-for-offline-sites-and-deployment-update) | `use_existing_resource`, `plugins`, `update_terraform_binary` |

---

## 1. Reuse an existing Terraform module from a blueprint

**Goal:** Run a Terraform module that a platform team already maintains, without changing it. Supply its variables from blueprint inputs and secrets, and expose its outputs as deployment capabilities.

**Flow:**
1. The plugin downloads the module archive (with credentials if needed) and selects the folder in `source_path`.
2. It writes `backend.tf`, `provider.tf` and `versions.tf.json` from the node properties, for anything that the module does not define itself.
3. `terraform init` and `terraform apply` run on the orchestrator. Provider calls go to the target cloud.
4. State and outputs are copied to the `resources` and `outputs` runtime properties.

```mermaid
flowchart LR
    U[User / Portal] -->|deploy with inputs| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
        K[(Secrets)] -.->|AWS keys,<br/>repo token| O
    end
    R[(Module repository<br/>ZIP archive)] -->|download, source_path| P
    P -->|backend.tf · provider.tf ·<br/>versions.tf.json · variables| C[Terraform CLI<br/>init · apply]
    C -->|AWS provider| A[AWS<br/>VPC · subnets · instances]
    C <-->|state| B[(S3 backend)]
    P -->|outputs · resources| O
```

```yaml
node_templates:
  network:
    type: dell.nodes.terraform.Module
    properties:
      resource_config:
        source:
          location: https://repo.example.com/terraform/platform-modules.zip
          username: { get_secret: module_repo_user }
          password: { get_secret: module_repo_token }
        source_path: modules/network
        variables:
          env_name: { get_input: env_name }
          cidr_block: 198.51.100.0/24
        environment_variables: *aws_env
        backend:
          name: s3
          options:
            bucket: tfstate-example
            key: network/terraform.tfstate
            region: us-east-1
        required_providers:
          required_providers:
            aws:
              source: hashicorp/aws
              version: '~> 5.0'
        provider:
          providers:
            - name: aws
              options:
                region: us-east-1
    relationships:
      - type: dell.relationships.terraform.run_on_host
        target: terraform

capabilities:
  vpc_id:
    value: { get_attribute: [network, outputs, vpc_id, value] }
```

**Outputs:** `outputs` (read a value with `[network, outputs, <name>, value]`), `resources`, `terraform_version`, `drifts` and `is_drifted` after the post-apply refresh.

**Watch for:**
- Set `backend`, `provider` and `required_providers` only for blocks that the module does **not** already define. The plugin writes them to `backend.tf`, `provider.tf` and `versions.tf.json` in the module folder, and duplicate blocks make `terraform init` fail.
- `source.location` must point to an archive. If it is a relative path, it is resolved against the blueprint root, so the archive must be part of the blueprint package.
- Use `tfvars` only when the module ships its own variables file. When `tfvars` is set, the `variables` property is not passed to Terraform.
- Uninstalling the deployment destroys everything that the module created.

---

## 2. Policy and cost gates before apply

**Goal:** Stop a non-compliant or over-budget change before it reaches the infrastructure. Lint and security checks run automatically on every apply. Policy and cost checks run on the reviewed plan before the change is applied.

**Flow:**
1. **On every apply:** Terratag adds the standard tags, tflint lints the module, and tfsec scans it. A tflint failure, or a tfsec finding with `soft_fail` removed, fails the apply.
2. **Before a day-2 change:** run `terraform_plan` with the new variables. Review `plain_text_plan`.
3. Run the `terraform.opa` operation with `execute_operation`, passing the same `variables`. `variables` is not a declared input of `terraform.opa`, but the plugin's shared Terraform setup merges extra `variables` keyword arguments into the stored variables before it plans. The plugin plans again and evaluates that plan against the policy bundles. A deny result fails the execution and is recorded in `opa_evaluation_result_json`.
4. Run `run_infracost` and review `plain_text_infracost`.
5. If both pass, run `reload_terraform_template` with the same variables. The plugin applies only if the new plan matches the reviewed plan.

```mermaid
flowchart LR
    U[User / Portal] -->|1 terraform_plan<br/>2 execute_operation terraform.opa<br/>3 run_infracost<br/>4 reload_terraform_template| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
    end
    P --> T1[Terratag · tflint · tfsec]
    P --> OPA[OPA<br/>policy bundles]
    P --> IC[Infracost]
    T1 -->|pass| C[Terraform CLI<br/>plan · apply]
    OPA -.->|evaluates plan JSON| C
    IC -->|pricing API| PR[Infracost Cloud<br/>Pricing API]
    C -->|apply only if plan unchanged| A[Cloud provider]
```

```yaml
node_templates:
  app_infra:
    type: dell.nodes.terraform.Module
    properties:
      resource_config:
        source:
          location: https://repo.example.com/terraform/app-infra.zip
        variables:
          instance_type: { get_input: instance_type }
        environment_variables: *aws_env
      tflint_config:
        enable: true
        config:
          - type_name: rule
            option_name: terraform_unused_declarations
            option_value:
              enabled: true
      tfsec_config:
        enable: true
        flags_override: []          # default [soft_fail] only logs findings
      terratag_config:
        enable: true
        tags:
          cost_center: cc-1234
      opa_config:
        policy_bundles:
          - name: cloud_guardrails
            location: https://repo.example.com/policies/cloud-guardrails.zip
      infracost_config:
        api_key: { get_secret: infracost_api_key }
    relationships:
      - type: dell.relationships.terraform.run_on_host
        target: terraform
```

A minimal policy in the bundle, for the default decision `terraform/deny`:

```rego
package terraform

deny[msg] {
  rc := input.resource_changes[_]
  rc.type == "aws_instance"
  not startswith(rc.change.after.instance_type, "t3.")
  msg := sprintf("%s: instance type is not allowed", [rc.address])
}
```

Parameters for the policy step with `execute_operation`:

```yaml
operation: terraform.opa
node_ids: [app_infra]
operation_kwargs:
  decision: terraform/deny
  variables:                  # not declared on terraform.opa; merged into the stored variables
    instance_type: t3.large
```

**Outputs:** `plan`, `plain_text_plan`, `opa_evaluation_result` (`true` when the policy passes), `opa_evaluation_result_json`, `infracost`, `plain_text_infracost`, and the effective tool settings in `tflint_config`, `tfsec_config`, `terratag_config`, `opa_config` and `infracost_config`.

**Watch for:**
- OPA and Infracost do **not** run during install or apply. The gate is the sequence that you run. Put it in your change process, or in a custom workflow.
- `reload_terraform_template` with `force: true` skips the plan comparison, tflint and tfsec. Do not use `force` in a gated process.
- `terraform_plan` does not save its variable overrides. The OPA step plans with the variables stored on the node, plus any `variables` in `operation_kwargs`. Pass the proposed values to every step (`terraform_plan`, `terraform.opa`, `run_infracost`, `reload_terraform_template`) so that each one sees the change that you will apply.
- Running the `terraform.terratag` operation on its own re-applies the module.
- Tool binaries are downloaded from GitHub releases by default. For offline orchestrators, set each tool's `executable_path`.

---

## 3. Import existing resources into Terraform management

**Goal:** Take over a resource that was created by hand or by another tool, so that the deployment tracks it, detects drift on it and can change it, without recreating it.

**Flow:**
1. Add a `resource` block for the existing object to the module, and publish the new module version.
2. Run `import_terraform_resource` with the `resource_address` from the module and the provider's `resource_id`. Pass `source` if the module moved to a new archive.
3. The plugin runs `terraform init` and `terraform import`, then refreshes state, so the resource appears in `resources` and in drift checks.
4. Run `terraform_plan` to confirm that the configuration matches the imported object. An empty plan means a clean import.

```mermaid
flowchart LR
    U[User / Portal] -->|import_terraform_resource<br/>address + ID| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
    end
    P -->|init · import ·<br/>refresh| C[Terraform CLI]
    C -->|read existing object| A[Existing resource<br/>e.g. S3 bucket]
    C -->|add to state| B[(Module state)]
    P -->|resources · drifts| O
```

Workflow parameters for `import_terraform_resource`:

```yaml
node_ids: [storage]
resource_address: aws_s3_bucket.logs
resource_id: example-app-logs
source:
  location: https://repo.example.com/terraform/storage-v2.zip
```

The module node that receives the import:

```yaml
node_templates:
  storage:
    type: dell.nodes.terraform.Module
    properties:
      resource_config:
        source:
          location: https://repo.example.com/terraform/storage.zip
        environment_variables: *aws_env
    relationships:
      - type: dell.relationships.terraform.run_on_host
        target: terraform
```

**Outputs:** `resources` (now includes the imported resource), `drifts` and `is_drifted`, `previous_tf_state_file`.

**Watch for:**
- Both `resource_address` and `resource_id` are required. The address must match a `resource` block in the module, or the import fails.
- After the import, the resource belongs to the deployment. **Uninstall destroys it** together with the other module resources. If the object must outlive the deployment, do not import it.
- `variables` and `environment_variables` passed to the workflow are saved into the node's stored `resource_config` and used by later operations.
- The ID format depends on the provider and resource type. See the provider's import documentation.

---

## 4. Hand off Terraform outputs to Ansible

**Goal:** Create virtual machines with Terraform, then configure the operating system and applications on them with Ansible, in one deployment.

**Flow:**
1. The Terraform Module creates the hosts and exposes their addresses as Terraform outputs.
2. The Ansible Executor depends on the Module, so it runs only after the apply and the state refresh have written `outputs`.
3. The Executor builds its inventory from `get_attribute` on the Module's `outputs`, and runs the playbook against the new hosts.

```mermaid
flowchart LR
    U[User / Portal] -->|deploy| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
        O --> AP[Ansible plugin]
        P -->|outputs: web_ip| AP
    end
    P --> C[Terraform CLI]
    C -->|provider API| V[Cloud or vSphere<br/>new VMs]
    AP -->|SSH, playbook| V
```

```yaml
imports:
  - plugin:ansible-plugin       # in addition to the shared imports

node_templates:
  web_infra:
    type: dell.nodes.terraform.Module
    properties:
      resource_config:
        source:
          location: https://repo.example.com/terraform/web-vm.zip
        variables:
          admin_key_public: { get_secret: web_admin_public_key }
        environment_variables: *aws_env
    relationships:
      - type: dell.relationships.terraform.run_on_host
        target: terraform

  configure_web:
    type: dell.nodes.ansible.Executor
    properties:
      playbook_path: playbooks/web.yaml
      sources:
        all:
          hosts:
            web:
              ansible_host: { get_attribute: [web_infra, outputs, web_ip, value] }
              ansible_user: { get_input: admin_user }
              # SSH key settings: see the Ansible plugin guide
    relationships:
      - type: dell.relationships.depends_on
        target: web_infra
```

For a variable number of hosts, a Terraform output can return a complete inventory map, which you pass whole with `sources: { get_attribute: [web_infra, outputs, ansible_inventory, value] }`. The output value must have a valid Ansible inventory structure.

**Outputs:** On the Module, `outputs` and `resources` (for example `[web_infra, resources, web, instances, 0, attributes, private_ip]`). For Ansible outputs, see the [Ansible](../ansible-plugin/content.md) guide.

**Watch for:**
- Always read `outputs.<name>.value`. The entry itself also contains `type` and `sensitive`.
- The `dell.relationships.depends_on` relationship is what guarantees that `outputs` exists before Ansible reads it.
- A new VM may not accept SSH immediately. Use the Ansible plugin's retry settings (`number_of_attempts`), or a wait step with the [Utilities](../utilities-plugin/content.md) plugin.
- Prefer `outputs` to `resources` for hand-off values. `resources` is keyed by resource name only, and two resources with the same name overwrite each other.
- If an output carries a secret, such as a generated password, map it with `store_output_secrets` so that it is written to the secret store and masked in `outputs`.

---

## 5. Day-2 changes, refresh and drift

**Goal:** Change a running deployment, for example scale out or resize, in a reviewable way, and find out when someone has changed the infrastructure outside Terraform.

**Flow:**
1. **Refresh:** `refresh_terraform_resources` runs a refresh-only apply, pulls the state and plans. `resources` and `outputs` are updated, and `is_drifted` and `drifts` show whether the real infrastructure no longer matches the configuration.
2. **Plan a change:** `terraform_plan` with new `variables` saves `plan` and `plain_text_plan`.
3. **Apply:** `reload_terraform_template` with the same `variables` applies the change, if the new plan still matches the stored plan.
4. **Correct drift:** run `reload_terraform_template` to apply the configuration again. `destroy_previous: true` rebuilds from scratch.

```mermaid
flowchart LR
    U[User / Portal] -->|refresh · plan · reload| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
    end
    P -->|refresh-only apply ·<br/>state pull · plan| C[Terraform CLI]
    C <-->|read and compare| A[Live infrastructure]
    P -->|drifts · is_drifted ·<br/>plan · plain_text_plan| O
    P -->|apply if plan matches| C
```

Workflow parameters for `terraform_plan`, and then the same values for `reload_terraform_template`:

```yaml
node_ids: [app_infra]
variables:
  instance_count: 4
  instance_type: t3.large
```

**Outputs:** `plan`, `plain_text_plan`, `drifts`, `is_drifted`, `outputs`, `resources`, `previous_tf_state_file`.

**Watch for:**
- `refresh_terraform_resources` never changes infrastructure. It only updates state and runtime properties.
- Variable overrides passed to `reload_terraform_template` are saved and used by later operations. Overrides passed to `terraform_plan` are not, so pass them again on reload.
- A stored `plan` that no longer matches makes reload fail with *"The new plan differs from the old plan"*. Run `terraform_plan` again, or use `force: true` if you accept the difference.
- `reload_terraform_template` needs at least one value in `source`, `source_path`, `variables` or `environment_variables`, from the parameters or the node properties.
- `destroy_previous: true` destroys all module resources before applying, so expect downtime and new resource IDs.

---

## 6. Remote state and backend migration

**Goal:** Keep Terraform state in a shared, durable backend instead of the orchestrator's working directory, or move an existing deployment's state to a new backend.

**Flow:**
1. For new deployments, set `resource_config.backend`. The plugin writes it to `backend.tf` before `terraform init`.
2. For existing deployments, run `migrate_state` with the new `backend` and any `backend_config` values. The plugin rewrites `backend.tf`, runs `terraform init -migrate-state`, confirms the copy, and saves the new backend in the node's stored `resource_config`.

```mermaid
flowchart LR
    U[User / Portal] -->|migrate_state<br/>new backend| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
    end
    P -->|writes backend.tf| C[Terraform CLI<br/>init -migrate-state]
    L[(Current state<br/>local or old backend)] -->|copy| C
    C -->|store| N[(New backend<br/>S3 · azurerm · other)]
```

Workflow parameters for `migrate_state`:

```yaml
node_ids: [network]
backend:
  name: s3
  options:
    bucket: tfstate-example
    key: network/terraform.tfstate
    region: us-east-1
backend_config:
  access_key: { get_secret: aws_access_key_id }
  secret_key: { get_secret: aws_secret_access_key }
```

**Outputs:** `resource_config` (the stored copy now contains the new `backend`).

**Watch for:**
- `backend.credentials` is not used, by `migrate_state` or by normal runs. Pass backend credentials in `backend_config`, or as provider environment variables in `environment_variables`.
- `backend` is required, and `node_ids` and `node_instance_ids` are mutually exclusive.
- Do not set `backend` on the node when the module already contains a `backend` block.
- Run `refresh_terraform_resources` after the migration to confirm that the state reads correctly from the new backend.

---

## 7. Pinned Terraform binary for offline sites and deployment update

**Goal:** Use a Terraform binary and provider packages that you have approved and staged, instead of downloading them at deploy time. This is required when the orchestrator has no internet access, and when deployments must support deployment update.

**Flow:**
1. Place an approved Terraform binary on the orchestrator file system, and set `use_existing_resource: true` with `terraform_config.executable_path`.
2. Or download from a mirror that you control. Set `installation_source` to your mirror, and list provider ZIPs in `plugins`. When the plugins directory contains files, `terraform init` runs with `--plugin-dir`.
3. To move a deployment to a newer Terraform version later, run `update_terraform_binary` with the new `installation_source`.

```mermaid
flowchart LR
    U[User / Portal] -->|deploy ·<br/>update_terraform_binary| O
    subgraph DAP[Dell Automation Platform]
        O[Orchestrator] --> P[Terraform plugin]
    end
    MR[(Mirror<br/>repo.example.com)] -->|binary and provider ZIPs| P
    P -->|executable_path ·<br/>plugins_dir| C[Terraform CLI<br/>pinned version]
    C -->|provider API| T[Targets]
```

```yaml
node_templates:
  terraform:
    type: dell.nodes.terraform
    properties:
      resource_config:
        installation_source: https://repo.example.com/mirror/terraform_1.14.3_linux_amd64.zip
        plugins:
          registry.terraform.io/hashicorp/aws: https://repo.example.com/mirror/terraform-provider-aws_5.80.0_linux_amd64.zip

  # Alternative: binary already on the orchestrator (needed for deployment update)
  # terraform:
  #   type: dell.nodes.terraform
  #   properties:
  #     resource_config:
  #       use_existing_resource: true
  #     terraform_config:
  #       executable_path: /usr/local/bin/terraform
```

**Outputs:** `executable_path`, `plugins_dir` and `storage_path` on both node types. `terraform_version` on each Module (cleared by `update_terraform_binary`, and detected again on the next run).

**Watch for:**
- Deployment update skips Module operations when the plugin installed the binary. Use `use_existing_resource: true` for deployments that you will update.
- `update_terraform_binary` removes and reinstalls the binary. It does nothing to a binary supplied with `use_existing_resource`, so replace that file outside the platform.
- Terraform versions older than 1.14.3 still run, but the plugin logs that the version is outdated.
- `plugins` must be a map of provider address to ZIP URL. Any other format fails the install.
- Tool binaries (tflint, tfsec, Terratag, OPA, Infracost) need their own `executable_path` or `installation_source` on offline sites.
