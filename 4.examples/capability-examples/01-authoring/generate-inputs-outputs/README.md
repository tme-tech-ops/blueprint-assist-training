# Generate Inputs/Outputs

This example demonstrates how to create proper input definitions with constraints and capability-based outputs for blueprints.

## Capability Overview

**Status**: ✅ Fully Covered | **Skills**: `dap`

## Learning Objectives

By the end of this example, you will be able to:

- Define inputs with proper types, constraints, and validation
- Create input groups for UI organization
- Use conditional visibility with `only_with`
- Generate capability-based outputs instead of legacy outputs
- Use intrinsic functions for input/output resolution
- Handle secret inputs securely

## Prerequisites

- Basic understanding of blueprint structure
- Knowledge of TOSCA intrinsic functions
- Understanding of blueprint-rules.md input requirements

## Input Generation

### Input Types and Properties

Every input must include these required properties (IN-001 type, IN-003 display label, IN-004 description, IN-005 hidden):

```yaml
inputs:
  example_input:
    type: string              # Required: data type
    display_label: Example   # Required: UI label
    description: Description # Required: tooltip text
    default: default_value   # Recommended: default value
    hidden: false            # Required (IN-005), even when false
    allow_update: true       # Recommended (IN-006): set true or false explicitly
    display:                 # Required for non-hidden inputs (IN-009)
      group: input_group     # Links to input_groups section
      index: 0               # Order within the group
    constraints:             # Optional: validation rules
      - pattern: '^[a-zA-Z][a-zA-Z0-9-]*$'
```

### Supported Input Types

| Type | Description | Example Values |
| --- | --- | --- |
| `string` | Text string | `"my-vm"`, `"vcenter.example.com"` |
| `integer` | Whole number | `2`, `4`, `16` |
| `float` | Decimal number | `3.5`, `2.5` |
| `boolean` | True/false | `true`, `false` |
| `list` | Array of values | `["item1", "item2"]` |
| `dict` | Key-value pairs | `{"key": "value"}` |
| `textarea` | Multi-line text | Long descriptions, configs |

### Constraint Types

#### valid_values - Dropdown Selection

```yaml
inputs:
  vm_size:
    type: string
    display_label: VM Size
    description: Size tier for the VM
    default: medium
    constraints:
      - valid_values: [small, medium, large, xlarge]
        error_message: Must be one of: small, medium, large, xlarge
```

#### pattern - Regex Validation

```yaml
inputs:
  vm_name:
    type: string
    display_label: VM Name
    description: Name for the virtual machine
    constraints:
      - pattern: '^[a-zA-Z][a-zA-Z0-9-]*$'
        error_message: Must start with a letter, alphanumeric and hyphens only
```

#### min_length / max_length - String Length

```yaml
inputs:
  hostname:
    type: string
    display_label: Hostname
    description: Server hostname
    constraints:
      - min_length: 1
        error_message: Hostname cannot be empty
      - max_length: 63
        error_message: Hostname cannot exceed 63 characters
```

#### in_range - Numeric Range

```yaml
inputs:
  vm_cpus:
    type: integer
    display_label: vCPUs
    description: Number of virtual CPUs
    default: 2
    constraints:
      - in_range: [1, 16]
        error_message: Must be between 1 and 16 vCPUs
```

#### greater_than / less_than - Numeric Bounds

```yaml
inputs:
  min_memory:
    type: integer
    display_label: Minimum Memory (MB)
    description: Minimum memory allocation
    constraints:
      - greater_than: 0
        error_message: Must be greater than 0 MB
```

### Input Groups

Input groups organize inputs in the UI. Every non-hidden input must belong to exactly one group (IG-002), and each group needs a `display_label`, `collapsible: true`, an `index`, and its `inputs` list (IG-001):

```yaml
input_groups:
  vcenter_settings:
    display_label: vCenter Configuration
    index: 1
    collapsible: true
    inputs:
      - vcenter_host
      - vcenter_username
      - vcenter_secret_name

  vm_configuration:
    display_label: VM Configuration
    index: 2
    collapsible: true
    inputs:
      - vm_name
      - vm_cpus
      - vm_memory_mb
      - vm_disk_gb
```

**Critical Rule**: The `inputs` list must exactly match input names defined in the `inputs:` section. No typos, no extras, no missing names.

### Conditional Visibility with only_with

Hide inputs conditionally based on the value of another input (IN-010). `only_with` is a list of conditions, each with an `input`, an `operator` and a `value`:

```yaml
inputs:
  enable_monitoring:
    type: boolean
    display_label: Enable Monitoring
    description: Enable monitoring stack deployment
    default: false
    hidden: false
    allow_update: false

  monitoring_retention_days:
    type: integer
    display_label: Retention Days
    description: Monitoring data retention period
    default: 30
    hidden: false
    allow_update: true
    only_with:                    # Only shown when enable_monitoring is true
      - input: enable_monitoring
        operator: equal
        value: true
```

### Secret Input Handling

For sensitive data like passwords, API keys, and credentials:

```yaml
inputs:
  api_key:
    type: secret_key  # Use secret_key type (SC-002)
    display_label: API Key
    description: Name of the secret containing the API key
    constraints:
      - type: <secret_schema>  # a schema from `dap-bpa knowledge secret-type list`
    display:
      group: credentials
```

**Usage in node templates**:

```yaml
node_templates:
  my_node:
    properties:
      # CORRECT: Resolve secret via input (SC-001)
      credential: { get_secret: { get_input: api_key } }
      
      # INCORRECT: Literal secret
      # credential: { get_secret: "hardcoded_key" }
```

## Output Generation (Capabilities)

### Use Capabilities, Not Outputs

Blueprint Assist uses `capabilities:` instead of legacy `outputs:` (CP-001):

```yaml
# WRONG (legacy):
outputs:
  vm_ip:
    value: { get_attribute: [ vm, ip ] }

# CORRECT:
capabilities:
  vm_ip:
    description: IP address assigned to the VM
    value: { get_attribute: [ vm, ip ] }
```

### Capability Structure

Every capability must have:

- `description`: Human-readable description
- `value`: The actual value using intrinsic functions

```yaml
capabilities:
  vm_ip:
    description: IP address assigned to the VM
    value: { get_attribute: [ vm, ip ] }

  vm_name:
    description: Name of the VM in vCenter
    value: { get_attribute: [ vm, name ] }

  cluster_endpoint:
    description: Kubernetes cluster API endpoint
    value: { get_attribute: [ cluster, endpoint ] }
```

### Intrinsic Functions for Capabilities

#### get_attribute - Runtime Properties

Use only runtime properties the node type sets. For `dell.nodes.vsphere.Server` these include `ip`, `public_ip`, `name` and `vsphere_server_id` (see `dap-bpa knowledge plugins get vsphere dell.nodes.vsphere.Server`).

```yaml
capabilities:
  vm_ip:
    value: { get_attribute: [ vm, ip ] }
  vm_id:
    value: { get_attribute: [ vm, vsphere_server_id ] }
```

#### get_property - Static Properties

```yaml
capabilities:
  vm_cpus:
    value: { get_property: [ vm, server, cpus ] }
```

#### get_input - Input Values

```yaml
capabilities:
  deployment_environment:
    value: { get_input: environment }
```

#### concat - String Concatenation

```yaml
capabilities:
  fqdn:
    value:
      concat:
        - { get_attribute: [ vm, name ] }
        - "."
        - { get_input: domain }
```

## Complete Example

The three files below lint with `0 error(s)` and pass `validate-all` on v0.34.0. `input_groups`, `labels` and `blueprint_labels` stay in `blueprint.yaml` (BS-004); add a `CHANGELOG.md` next to them (BS-009).

### blueprint.yaml

```yaml
tosca_definitions_version: dell_1_1

description: >
  vSphere VM with grouped, constrained inputs and capability-based outputs.

imports:
  - dell/types/types.yaml
  - plugin:vsphere-plugin?version= >=3.1.1.0,<4.0.0.0
  - inputs.yaml
  - capabilities.yaml

input_groups:
  vcenter_settings:
    display_label: vCenter Configuration
    index: 0
    collapsible: true
    inputs:
      - vcenter_host
      - vcenter_username
      - vcenter_secret_name

  vm_settings:
    display_label: VM Configuration
    index: 1
    collapsible: true
    inputs:
      - vm_name
      - vm_template
      - vm_cpus
      - vm_memory_mb
      - vm_disk_gb

  optional_features:
    display_label: Optional Features
    index: 2
    collapsible: true
    inputs:
      - enable_monitoring
      - monitoring_retention_days

node_templates:
  vm:
    type: dell.nodes.vsphere.Server
    properties:
      connection_config:
        host: { get_input: vcenter_host }
        username: { get_input: vcenter_username }
        password: { get_secret: { get_input: vcenter_secret_name } }
      agent_config:
        install_method: none
      server:
        name: { get_input: vm_name }
        template: { get_input: vm_template }
        cpus: { get_input: vm_cpus }
        memory: { get_input: vm_memory_mb }
        disk_size: { get_input: vm_disk_gb }

labels:
  csys-obj-type:
    values:
      - environment

blueprint_labels:
  obj-type:
    values:
      - vsphere
```

### inputs.yaml

```yaml
inputs:
  # vCenter Configuration
  vcenter_host:
    type: string
    display_label: vCenter Host
    description: vCenter server hostname or IP address
    default: vcenter.example.com
    hidden: false
    allow_update: false
    display:
      group: vcenter_settings
      index: 0
    constraints:
      - pattern: '^[a-zA-Z0-9.-]+$'
        error_message: Must be a valid hostname or IP address

  vcenter_username:
    type: string
    display_label: vCenter Username
    description: Username for vCenter authentication
    default: administrator@vsphere.example
    hidden: false
    allow_update: false
    display:
      group: vcenter_settings
      index: 1

  vcenter_secret_name:
    type: secret_key
    display_label: vCenter Password Secret
    description: Name of the secret containing the vCenter password
    hidden: false
    allow_update: false
    constraints:
      - type: password
        error_message: Select a secret of type password
    display:
      group: vcenter_settings
      index: 2

  # VM Configuration
  vm_name:
    type: string
    display_label: VM Name
    description: Name for the virtual machine
    default: my-vm
    hidden: false
    allow_update: true
    display:
      group: vm_settings
      index: 0
    constraints:
      - pattern: '^[a-zA-Z][a-zA-Z0-9-]*$'
        error_message: Must start with a letter, alphanumeric and hyphens only

  vm_template:
    type: string
    display_label: VM Template
    description: Name of the vSphere template to clone the VM from
    hidden: false
    allow_update: false
    display:
      group: vm_settings
      index: 1

  vm_cpus:
    type: integer
    display_label: vCPUs
    description: Number of virtual CPUs
    default: 2
    hidden: false
    allow_update: true
    display:
      group: vm_settings
      index: 2
    constraints:
      - in_range: [1, 16]
        error_message: Must be between 1 and 16 vCPUs

  vm_memory_mb:
    type: integer
    display_label: Memory (MB)
    description: Memory in megabytes
    default: 4096
    hidden: false
    allow_update: true
    display:
      group: vm_settings
      index: 3
    constraints:
      - in_range: [1024, 65536]
        error_message: Must be between 1024 and 65536 MB

  vm_disk_gb:
    type: integer
    display_label: Disk Size (GB)
    description: Primary disk size in gigabytes
    default: 50
    hidden: false
    allow_update: true
    display:
      group: vm_settings
      index: 4
    constraints:
      - in_range: [10, 1024]
        error_message: Must be between 10 and 1024 GB

  # Optional Features
  enable_monitoring:
    type: boolean
    display_label: Enable Monitoring
    description: Enable monitoring agent installation
    default: false
    hidden: false
    allow_update: false
    display:
      group: optional_features
      index: 0
    constraints:
      - valid_values: [true, false]
        error_message: Must be true or false

  monitoring_retention_days:
    type: integer
    display_label: Monitoring Retention (Days)
    description: Monitoring data retention period
    default: 30
    hidden: false
    allow_update: true
    only_with:
      - input: enable_monitoring
        operator: equal
        value: true
    display:
      group: optional_features
      index: 1
    constraints:
      - in_range: [1, 365]
        error_message: Must be between 1 and 365 days
```

### capabilities.yaml

```yaml
capabilities:
  vm_ip:
    description: IP address assigned to the VM
    value: { get_attribute: [ vm, ip ] }

  vm_name:
    description: Name of the VM in vCenter
    value: { get_attribute: [ vm, name ] }

  vm_id:
    description: vSphere managed object ID of the VM
    value: { get_attribute: [ vm, vsphere_server_id ] }

  vm_cpus:
    description: Number of vCPUs configured on the VM
    value: { get_property: [ vm, server, cpus ] }

  vcenter_host:
    description: vCenter server that manages the VM
    value: { get_input: vcenter_host }

  deployment_id:
    description: ID of the deployment that created the VM
    value: { get_sys: [ deployment, id ] }

  monitoring_retention_days:
    description: Monitoring data retention period in days
    value: { get_input: monitoring_retention_days }
```

## Common Mistakes to Avoid

1. **Missing input description** (IN-004):

   ```yaml
   # Wrong:
   vm_name:
     type: string
     default: my-vm
   
   # Correct:
   vm_name:
     type: string
     description: Name for the virtual machine  # Required
     default: my-vm
   ```

2. **Missing display_label** (IN-003):

   ```yaml
   # Wrong:
   vm_name:
     type: string
     description: Name for the virtual machine
   
   # Correct:
   vm_name:
     type: string
     display_label: VM Name  # Required (Title Case, no underscores)
     description: Name for the virtual machine
   ```

3. **Input group mismatch** (IG-002):

   ```yaml
   # Wrong:
   input_groups:
     vm_settings:
       inputs:
         - vm_nam  # Typo - should be vm_name
   
   # Correct:
   input_groups:
     vm_settings:
       inputs:
         - vm_name  # Must match exact input name
   ```

4. **Using outputs instead of capabilities** (CP-001):

   ```yaml
   # Wrong:
   outputs:
     vm_ip:
       value: { get_attribute: [ vm, ip ] }
   
   # Correct:
   capabilities:
     vm_ip:
       description: IP address assigned to the VM
       value: { get_attribute: [ vm, ip ] }
   ```

5. **Literal secrets** (SC-001):

   ```yaml
   # Wrong:
   credential: { get_secret: "hardcoded_key" }
   
   # Correct:
   credential: { get_secret: { get_input: secret_name } }
   ```

6. **Wrong secret type** (SC-002):

   ```yaml
   # Wrong:
   api_key:
     type: string
     description: API key
   
   # Correct:
   api_key:
     type: secret_key  # Use secret_key type
     description: Name of the secret containing the API key
     constraints:
       - type: <secret_schema>  # a schema from `dap-bpa knowledge secret-type list`
   ```

## Best Practices

1. **Always provide descriptions** - Required for all inputs (IN-004)
2. **Use meaningful default values** - Help users get started quickly
3. **Organize inputs logically** - Group related inputs together
4. **Use appropriate constraints** - Validate user input effectively
5. **Provide helpful error messages** - Guide users to correct input
6. **Use capabilities instead of outputs** - Required (CP-001)
7. **Describe capabilities clearly** - Help users understand what values mean
8. **Use secret_key with a secret schema for sensitive data** - Required for secrets (SC-002)

## Related Capabilities

- **Create New Blueprint** - Generate complete blueprint structure
- **Validate Blueprint** - Ensure inputs/capabilities comply with rules

## Related Training Sections

- Section 004: Skills Overview - Comprehensive capabilities reference
- Section 007: Building Blueprints - Blueprint creation guide
- Section 010: Blueprint Anatomy - Blueprint structure deep dive
