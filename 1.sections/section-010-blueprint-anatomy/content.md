# Section 010: Blueprint Anatomy

## Overview

A blueprint is a TOSCA document that describes what to deploy and how to deploy it. Section 7 covered how to author one end to end. This section takes a blueprint apart and explains each structural piece: the directory layout, the top-level sections of `blueprint.yaml`, the inside of a node template, and the lifecycle the orchestrator runs over it.

The examples below are drawn from a real reference blueprint in the local library, `edge-vm-ansible`, which you can open yourself:

```bash
dap-bpa knowledge blueprints get edge-vm-ansible --include-files
```

Every blueprint begins by declaring its TOSCA dialect:

```yaml
tosca_definitions_version: dell_1_1
```

## Blueprint Directory Structure

A blueprint lives in a directory. A simple blueprint can be a single `blueprint.yaml`, but production blueprints are split across multiple files. The `edge-vm-ansible` reference blueprint is laid out like this:

```text
vm-ansible/
├── blueprint.yaml          # Main file: imports, input groups, labels
├── CHANGELOG.md            # Revision history
├── vm/                     # Infrastructure layer
│   ├── definitions.yaml    # node_templates
│   ├── inputs.yaml         # inputs
│   ├── outputs.yaml        # capabilities (note: file is named outputs.yaml)
│   └── scripts/
│       └── get_proxy.py
└── app/                    # Application layer
    ├── definitions.yaml
    ├── inputs.yaml
    └── ansible/
        └── playbook.yaml
```

Conventions worth knowing:

- The main file is always named `blueprint.yaml`. Only `blueprint.yaml` imports plugins and `dell/types/types.yaml`.
- The split files are conventionally named `inputs.yaml`, `definitions.yaml` (for node templates), and `outputs.yaml`. Note the naming quirk above: the file is called `outputs.yaml`, but the key inside it is `capabilities:`, not `outputs:`. The authoring guidance (rule BS-010) describes the canonical split as `blueprint.yaml` plus `inputs.yaml` plus `capabilities.yaml`; real library blueprints often use `outputs.yaml` as the filename for the capabilities block. The filename is a convention; the key name is what matters.
- A `CHANGELOG.md` is mandatory (rule BS-009). Its content uses a YAML layout (see [`CHANGELOG.md`](#changelogmd) below). The rule asks for `.md`, not `.yaml`, because the DAP UI picks the alphabetically-first `.yaml` file as the upload entry point, so a `CHANGELOG.yaml` could be taken for `blueprint.yaml`. A `README.md` and an `icon.png` are common but not present in every blueprint.
- Node template IDs must be unique across all files, not just within one file.

## Anatomy of `blueprint.yaml`

In a multi-file blueprint, `blueprint.yaml` acts as the manifest. It does not necessarily contain the inputs and node templates itself; it imports the files that do. Here is the real `vm-ansible` manifest, lightly trimmed:

```yaml
tosca_definitions_version: dell_1_1

description: >-
  Deploy a Linux VM on a Dell NativeEdge Endpoint and configure it
  with an Ansible playbook.

imports:
  - dell/types/types.yaml
  - plugin:edge-plugin?version= >=3.3.17.0,<4.0.0.0
  - plugin:utilities-plugin?version= >=3.1.4.0,<4.0.0.0
  - plugin:ansible-plugin?version= >=4.1.8.0,<5.0.0.0
  - vm/definitions.yaml
  - vm/inputs.yaml
  - vm/outputs.yaml
  - app/definitions.yaml
  - app/inputs.yaml

input_groups:
  vm:
    display_label: Virtual Machine
    collapsible: true
    index: 1
    inputs:
      - vm_name
      - vm_hostname

labels:
  csys-obj-type:
    values:
      - environment

blueprint_labels:
  obj-type:
    values:
      - edge
      - hzp
```

The top-level sections you will encounter across a blueprint are:

| Section | Purpose |
| -------- | --------- |
| `tosca_definitions_version` | The TOSCA dialect. Always `dell_1_1`. |
| `description` | Human-readable summary of what the blueprint deploys. |
| `imports` | Plugins, the Dell type library, and split files. Only `blueprint.yaml` imports plugins. |
| `dsl_definitions` | YAML anchors for reusable values. Scoped to the file they are declared in. |
| `inputs` | Deployment-time parameters the user supplies. |
| `input_groups` | Groups inputs into collapsible sections in the orchestrator UI. |
| `node_templates` | The resources to deploy. The core of the blueprint. |
| `capabilities` | Values exposed to users and to other deployments. |
| `labels` / `blueprint_labels` | Classification metadata. Both are required. |
| `workflows` | Built-in and custom workflows. |

### `imports`

Imports pull in three kinds of thing: the Dell type library (`dell/types/types.yaml`), plugins (with a version range), and other files in the blueprint. The plugin version syntax pins a compatible range:

```yaml
imports:
  - dell/types/types.yaml
  - plugin:edge-plugin?version= >=3.3.17.0,<4.0.0.0
  - vm/definitions.yaml
```

### How the orchestrator, blueprint, and plugins work together

A DAP blueprint declares *what* to deploy, but it does not contain the target-specific logic that actually creates or deletes resources. That logic lives in **plugins**.

When the orchestrator processes a blueprint, it performs the following steps:

1. **Resolves plugin imports.** `blueprint.yaml` imports one or more plugins by name and version range, plus the Dell type library. Only `blueprint.yaml` may import plugins; the split files (`inputs.yaml`, `definitions.yaml`, `capabilities.yaml`) reuse those definitions but do not import plugins themselves.

2. **Loads node types and relationships.** Each plugin exposes a set of node types under the `dell.nodes.<plugin>.<Type>` namespace - for example, `dell.nodes.nativeedge.template.NativeEdgeVM` from the `edge` plugin or `dell.nodes.aws.ec2.Instances` from the `aws` plugin. Plugins may also provide relationship types such as `dell.relationships.depends_on`.

3. **Validates the topology.** The orchestrator checks that every `type:` used in `node_templates` exists in an imported plugin and that each property is valid for that type. You can inspect available types and properties with the CLI:

   ```bash
   dap-bpa knowledge plugins list <plugin>
   dap-bpa knowledge plugins get <plugin> <node_type>
   ```

4. **Executes lifecycle operations.** During the `install` workflow the orchestrator walks nodes in dependency order and invokes each plugin's `create`, `configure`, `start`, and so on. During `uninstall` it invokes the matching `stop` and `delete` implementations. Plugins translate these lifecycle calls into the actual API calls, CLI commands, or scripts that provision or deprovision resources.

5. **Captures and exposes runtime state.** After a node is created, the plugin populates runtime attributes. The blueprint exposes selected attributes through `capabilities` for users and for other deployments that consume this one.

Plugins are organized by target: cloud (AWS, Azure, GCP, vSphere, OpenStack), containers/orchestration (Kubernetes, Helm, Docker), automation (Ansible, Fabric), IaC (Terraform, Terragrunt), utilities (scripts, REST, general helpers), and others such as libvirt, Redfish, and Serverless. The version range in the `imports` line pins the plugin implementation the orchestrator will load.

```mermaid
flowchart TD
    Blueprint["Blueprint package\nblueprint.yaml\ninputs.yaml\ndefinitions.yaml\ncapabilities.yaml"]
    Plugins["Plugins\nedge / ansible / utilities\nvsphere / aws / kubernetes\n..."]
    Orchestrator["DAP Orchestrator"]
    Deployment["Deployment"]
    Resources["Target resources"]
    Capabilities["Capabilities"]

    Blueprint -->|"imports node types"| Plugins
    Orchestrator -->|"reads & parses"| Blueprint
    Orchestrator -->|"loads implementations"| Plugins
    Orchestrator -->|"creates & manages"| Deployment
    Deployment -->|"provisions / configures"| Resources
    Resources -->|"runtime attributes"| Deployment
    Deployment -->|"exposes values"| Capabilities
```

### `dsl_definitions`

`dsl_definitions` holds YAML anchors for values you reuse within a file. In `vm/definitions.yaml`, a Fabric connection block is defined once and referenced by anchor:

```yaml
dsl_definitions:
  fabric_env: &fabric_env
    host_string: { get_attribute: [vm, vm_details, name] }
    user: { get_input: vm_user_name }
    key: { get_secret: { get_input: vm_password_secret } }
    port: 22
```

A structural gotcha: anchors are scoped to the file they are defined in. You cannot define an anchor in `blueprint.yaml` and reference it from `vm/definitions.yaml`. Each imported file that needs anchors must declare its own `dsl_definitions` block. To share values across files, use inputs.

### `inputs`

Inputs are the parameters a user fills in at deployment time. Each input declares its type, UI metadata, and validation:

```yaml
inputs:
  vm_name:
    type: string
    display_label: VM Name
    description: Name for the virtual machine
    default: my-vm
    hidden: false
    allow_update: true
    display:
      group: vm_settings
    constraints:
      - pattern: '^[a-zA-Z][a-zA-Z0-9-]*$'
        error_message: Must start with a letter, alphanumeric and hyphens only.
```

Common input properties:

| Property | Description |
| ---------- | ------------- |
| `type` | `string`, `integer`, `float`, `boolean`, `list`, `dict`, or `textarea` |
| `display_label` | UI label in Title Case, no underscores (rule IN-003) |
| `description` | Tooltip text (rule IN-004) |
| `default` | Default value. An empty string is fine; `null` is discouraged |
| `hidden` | Hide from the UI (default `false`) |
| `allow_update` | Whether the value can change during a deployment update (default `true`) |
| `display.group` | Links the input to an `input_groups` entry; required for visible inputs |
| `constraints` | Validation rules |

Constraints are how you validate input before deployment:

| Constraint | Applies to |
| ------------ | ------------ |
| `valid_values: [a, b, c]` | Any type (renders as a dropdown) |
| `pattern: '<regex>'` | `string` |
| `min_length` / `max_length` | `string` |
| `in_range: [min, max]` | `integer`, `float` |
| `greater_than` / `less_than` | `integer`, `float` |

### `input_groups`

Inputs are organised for the UI through a separate top-level `input_groups` section, not per input. Each group lists the inputs it contains and how it renders:

```yaml
input_groups:
  vm:
    display_label: Virtual Machine
    collapsible: true
    index: 1
    inputs:
      - vm_name
      - vm_hostname
```

### `capabilities`

Capabilities expose values from the deployment, both to the user in the orchestrator UI and to other deployments that consume this one. Use `capabilities`, not `outputs`: `outputs` is a legacy alias, and the current rules are that all relevant deployment information is exposed as capabilities (CP-001) and every capability has a `description` (CP-002), alongside its `value`. This is the real `vm/outputs.yaml` (named `outputs.yaml`, keyed `capabilities:`):

```yaml
capabilities:
  vm_name:
    description: Name of the deployed VM on the NativeEdge Endpoint.
    value: { get_attribute: [vm, vm_details, name] }
  vm_ip:
    description: Primary IP address of the deployed VM.
    value: { get_attribute: [vm, vm_details, ip] }
```

Do not place a `get_secret` value in a capability. Capabilities are visible in the orchestrator UI, so a secret exposed there leaks.

### `labels` and `blueprint_labels`

Both label sections are required. Each label key maps to an object with a single `values` key, which is a list containing exactly one string:

```yaml
labels:
  csys-obj-type:
    values:
      - environment

blueprint_labels:
  obj-type:
    values:
      - edge
```

#### `csys-obj-type`

`csys-obj-type` is a system label that tells the DAP portal and orchestrator what kind of object a deployment or blueprint is. It drives categorization, filtering, and icons in the portal. Where you set it determines what it describes:

- In `labels`, it applies to each **deployment** at runtime, which is what the portal shows for every running instance.
- In `blueprint_labels`, it applies to the **blueprint** in the catalog, which is what the portal shows in the blueprint library.

| Value | Set in | Meaning |
| ------- | -------- | --------- |
| `environment` | `labels` | A full environment: infrastructure and application together. The most common value, used for a master orchestrator blueprint and for any blueprint deployed on its own. |
| `service` | `labels` | A service or application layer, typically a `ServiceComponent` sub-deployment. Shown nested under its environment. |
| `component` | `labels` | A reusable infrastructure component, such as a VM sub-blueprint used by several services. |
| `resource` | `labels` | A shared infrastructure resource, such as storage or a network. |
| `blueprint` | `blueprint_labels` | Marks the blueprint as a blueprint artifact in the catalog view. |

The portal builds its tree view from these values: an `environment` is the top-level container, and `service` and `component` deployments hang beneath it. In a composed service, for example, the top-level blueprint labels its deployments `environment`, and the engine blueprint it deploys as a `ServiceComponent` labels its sub-deployments `service`:

```yaml
# Top-level blueprint: each deployment appears as an environment
labels:
  csys-obj-type:
    values:
      - environment

# Sub-blueprint deployed as a ServiceComponent: nested under the environment
labels:
  csys-obj-type:
    values:
      - service
```

`blueprint_labels` can carry `csys-obj-type: blueprint` alongside other classification keys such as `obj-type` in the example above.

## Anatomy of a Node Template

Node templates are the heart of a blueprint. Each one describes a resource to create: a VM, a network, a script execution, a REST call. A node template has up to four parts: a `type`, `properties`, `interfaces`, and `relationships`. Here are real node templates from `vm/definitions.yaml`, trimmed:

```yaml
node_templates:

  cloudinit:
    type: dell.nodes.CloudInit.CloudConfig
    properties:
      resource_config:
        hostname: { get_input: vm_hostname }
        users:
          - name: { get_input: vm_user_name }
            passwd: { get_secret: { get_input: vm_password_secret } }

  proxy_resolver:
    type: dell.nodes.ApplicationModule
    interfaces:
      dell.interfaces.lifecycle:
        precreate:
          implementation: vm/scripts/get_proxy.py
          executor: central_deployment_agent
          inputs:
            service_tag: { get_input: service_tag }

  vm:
    type: dell.nodes.nativeedge.template.NativeEdgeVM
    properties:
      vm_config:
        name: { get_input: vm_name }
        cloudinit: { get_attribute: [cloudinit, cloud_config] }
    relationships:
      - type: dell.relationships.depends_on
        target: cloudinit
```

### `type`

The node type determines what the node does and which properties it accepts. Types are namespaced as `dell.nodes.<plugin>.<Type>`. Never invent a node type. Look up what a plugin actually offers:

```bash
dap-bpa knowledge plugins list edge
dap-bpa knowledge plugins get edge dell.nodes.nativeedge.template.NativeEdgeVM
```

If a type is not in the plugin's list, it does not exist.

### `properties`

Properties configure the resource. Their shape is defined by the node type, so the same `plugins get` lookup tells you which properties are valid and required. Property values are frequently intrinsic functions rather than literals (see below).

### `interfaces`

Interfaces attach lifecycle operations to a node. Most plugin node types handle their own create and delete, so you only write an `interfaces` block when you need custom behaviour, such as running a script. Operations live under `dell.interfaces.lifecycle`:

```yaml
interfaces:
  dell.interfaces.lifecycle:
    create:
      implementation: fabric.fabric_plugin.tasks.run_script
      inputs:
        script_path: scripts/setup.sh
    delete:
      implementation: fabric.fabric_plugin.tasks.run_script
      inputs:
        script_path: scripts/teardown.sh
```

Each operation accepts:

| Field | Description |
| ------- | ------------- |
| `implementation` | Plugin function or script path (required) |
| `inputs` | Arguments passed to the implementation |
| `executor` | Where it runs, for example `central_deployment_agent` |
| `max_retries` | Retries on failure (`-1` is infinite) |
| `retry_interval` | Seconds between retries |
| `timeout` | Seconds before termination (`0` is no timeout) |

A defining rule of a well-formed node (ND-003): every persistent change made by `create` must be reversed by `delete`, and every `start` must have a matching `stop`. The orchestrator does not track what `create` did, so the blueprint is responsible for undoing it. Forgetting leaves orphaned resources or breaks the next reinstall.

### `relationships`

Relationships connect nodes and, importantly, order them. A node with `depends_on` is created after its target:

```yaml
relationships:
  - type: dell.relationships.depends_on
    target: cloudinit
```

| Relationship | Purpose |
| -------------- | --------- |
| `dell.relationships.depends_on` | Ordering dependency; the target is created first |
| `dell.relationships.connected_to` | Network or logical connection |
| `dell.relationships.contained_in` | Parent-child containment |

Ordering matters more than it looks. Nodes with no relationships run their lifecycle operations in parallel. A node that reads `get_attribute` from another node will fail if that node has not finished `create` yet, so dependencies that exist only implicitly through `get_attribute` must still be declared with `depends_on`.

### Intrinsic functions

Property and capability values are usually computed by intrinsic functions rather than hardcoded. The ones you will see most:

| Function | Resolves | Description |
| ---------- | ---------- | ------------- |
| `get_input: name` | Deploy-time | The value of an input |
| `get_secret: key` | Runtime | A value from the secret store |
| `get_attribute: [node, attr]` | Runtime | A runtime property of another node |
| `get_property: [node, prop]` | Deploy-time | A static property of another node |
| `concat: [a, b, ...]` | Varies | String concatenation |
| `get_capability: [dep, cap]` | Runtime | A capability from another deployment |

Secrets always go through the nested form. Never pass a literal string to `get_secret` (rule SC-001):

```yaml
key: { get_secret: { get_input: vm_password_secret } }
```

## Lifecycle and Execution Flow

When the orchestrator deploys a blueprint, it runs a workflow. A workflow walks every node, in dependency order, and runs that node's lifecycle operations in a fixed sequence.

### Built-in workflows

| Workflow | Purpose |
| ---------- | --------- |
| `install` | Provision the deployment |
| `uninstall` | Tear it down |
| `update` | Apply a deployment update (Day-2 changes) |
| `execute_operation` | Run a single operation on demand |

`install` and `uninstall` are the lifecycle pair. `update` drives Day-2 changes. `execute_operation` is a general escape hatch, not a lifecycle stage.

### The lifecycle operation sequence

The `install` workflow runs each node through this sequence (operations without an implementation are skipped):

| Operation | When it runs | Typical use |
| ----------- | -------------- | ------------- |
| `precreate` | Before any resource exists | Validation, assembling dynamic inputs |
| `create` | Main provisioning step | Create the VM, volume, container |
| `configure` | After the resource exists | Tune settings, apply configuration |
| `start` | After configuration | Activate the service, run a playbook |
| `poststart` | After the service is running | Health checks, post-deployment patching |

The `uninstall` workflow runs the inverse, in reverse dependency order:

| Operation | When it runs | Typical use |
| ----------- | -------------- | ------------- |
| `prestop` | Before shutdown | Pre-shutdown cleanup |
| `stop` | Graceful shutdown | Stop the service, drain connections |
| `delete` | Remove the resource | Delete it and reverse `create` |
| `postdelete` | After deletion | Final cleanup |

Most node types only implement `create` and `delete`. Some add `start` and `stop`, or `precreate` and `poststart`, as the resource requires.

### Deployment flow

At the deployment level, the path a blueprint follows is:

```text
Author blueprint  ──►  Upload to orchestrator  ──►  Create deployment
                                                          │
                                                          ▼
                                                   Run install workflow
                                                          │
                          ┌───────────────────────────────┤
                          ▼                                ▼
                  Day-2: run update             Eventually: run
                  workflow (drift, input         uninstall workflow
                  changes, reinstall)
```

The orchestrator, not the CLI, holds deployment state. To inspect it, query the orchestrator:

```bash
dap-bpa orchestrator deployments get <deployment-id>
dap-bpa orchestrator executions list
```

## Day-2 Operations, Updates, and Drift

A deployment is not static. After it is installed, you can change its inputs, reconcile it against reality, or reinstall parts of it. This is a deployment update, started through the orchestrator with a JSON body that names what changes (new inputs, a new blueprint, reinstall options):

```bash
dap-bpa orchestrator deployment-updates initiate <deployment_id> --body @update.json
```

Two structural pieces in the blueprint enable this:

- **`allow_update` on inputs.** An input with `allow_update: true` can be changed during an update. One with `allow_update: false` is fixed at install time.
- **`check_drift` lifecycle operations.** Drift checking compares the deployment against the real infrastructure. The Optional rule ND-009 recommends `check_drift` among the `update` workflow operations, and a blueprint that supports `update` without `check_drift` cannot detect drift. Drift support is a distinct authoring topic covered by the deployment-update guidance; the key point for anatomy is that drift checking is a lifecycle operation the blueprint must provide. Once it does, `dap-bpa orchestrator deployments drift <id>` reports what drifted and `dap-bpa orchestrator deployments remediate-drift <id>` restores what the blueprint declares (both new in 0.34.0).

There is no `dap-bpa drift-detect`, `dap-bpa rollback`, or `dap-bpa history` command. Day-2 behaviour is expressed in the blueprint and driven through deployment updates and the drift commands.

## `CHANGELOG.md`

Every blueprint carries a changelog named `CHANGELOG.md` (rule BS-009). Despite the `.md` extension, its content is YAML that maps each revision to the changes it introduced:

```yaml
1.0.0:
  - ticket: INITIAL
    developer: Your Name
    description: Initial blueprint creation
```

## Composing Blueprints

A blueprint does not have to be self-contained. One blueprint can consume another as a building block through a `dell.nodes.ServiceComponent` node, and read the parent deployment's exposed values with `get_environment_capability`. This is how larger services are assembled from smaller, independently deployable blueprints. Service composition is its own topic; for anatomy, the point is that the `capabilities` a blueprint exposes are exactly what a composing blueprint consumes.

## Next Steps

1. **Section 11: Skill Anatomy** moves from the blueprint to the dap-bpa skills that help you author one.
2. **Section 7: Building Blueprints with BPA** is the end-to-end authoring walkthrough that puts these pieces together.
3. **Section 13: dap-bpa CLI Command Reference** documents the `knowledge`, `blueprint`, and `orchestrator` commands referenced here in full.
