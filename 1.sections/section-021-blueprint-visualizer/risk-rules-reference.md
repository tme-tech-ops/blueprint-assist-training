# Risk Analysis Rules Reference

> **Complete reference for all risk rules evaluated by the Blueprint Visualizer.** For each rule: severity, category, what it detects, and how to fix it.

---

## Quick Summary by Severity

| Severity | Count | Category | Examples |
|----------|-------|----------|----------|
| **High** | 4 | Security, Reliability | Hardcoded credentials, resource naming collisions, circular dependencies, unresolved components |
| **Medium** | 8 | Reliability, Operability, Lifecycle | Isolated nodes, missing delete operations, external dependencies |
| **Low** | 3 | Operability | Unpinned plugins, unbounded inputs, missing input groups |
| **Info** | 4 | Operability | Missing display labels, descriptions, metadata |

---

## Security Rules

### SC-001: Hardcoded Credentials

**Severity:** High | **Category:** Security | **Fixable:** Yes

**Detects:** Sensitive values (passwords, API keys, tokens) written directly in blueprint YAML instead of using secrets.

**Why it matters:** Hardcoded credentials leak in version control, PRs, logs, and outputs. They're the #1 security incident vector.

**Examples of violations:**

```yaml
# ✗ WRONG
node_templates:
  database:
    properties:
      admin_password: "MySecretP@ss"  # Exposed in YAML!
      api_key: "sk-12345abcde"        # Visible in history!
```

**How to fix:**

```yaml
# ✓ CORRECT - use get_secret with a secret input
inputs:
  db_password_secret:
    type: secret_key
    constraints:
      - type: password
  api_key_secret:
    type: secret_key
    default: api_key_secret

node_templates:
  database:
    properties:
      admin_password: { get_secret: { get_input: db_password_secret } }
      api_key: { get_secret: { get_input: api_key_secret } }

# Create the secret first: dap-bpa orchestrator secrets create api_key_secret --value-from-file secret.txt
```

**Best practices:**
- All sensitive inputs use `type: secret_key`
- Reference via `get_secret` in node properties and operation inputs, always with the nested `{ get_secret: { get_input: ... } }` form, never a literal secret name
- Never include `get_secret` in capabilities or outputs (they're logged)
- Store actual values in Dell Secrets Manager or orchestrator Vault

---

## Reliability Rules

### RC-001: Resource Naming Collisions

**Severity:** High | **Category:** Reliability | **Fixable:** No (design decision)

**Detects:** Multiple nodes managing the same external resource (e.g., two nodes both creating a VM with the same name).

**Why it matters:** Can cause deployment failures (resource already exists) or unintended resource overwrites.

**Example:**

```yaml
node_templates:
  vm_primary:
    type: dell.nodes.vsphere.Server
    properties:
      server:
        name: "production-vm"  # ← This name

  vm_secondary:
    type: dell.nodes.vsphere.Server
    properties:
      server:
        name: "production-vm"  # ← Same name - collision!
```

**How to fix:**

Choose one approach:

**Option A: Make names unique with inputs**

```yaml
inputs:
  vm_name_primary:
    type: string
    default: "production-vm-primary"

  vm_name_secondary:
    type: string
    default: "production-vm-secondary"

node_templates:
  vm_primary:
    properties:
      server:
        name: { get_input: vm_name_primary }

  vm_secondary:
    properties:
      server:
        name: { get_input: vm_name_secondary }
```

**Option B: Use dynamic naming**

```yaml
node_templates:
  vm_primary:
    properties:
      server:
        name: { concat: ["vm-", { get_sys: [deployment, id] }, "-primary"] }

  vm_secondary:
    properties:
      server:
        name: { concat: ["vm-", { get_sys: [deployment, id] }, "-secondary"] }
```

---

### ND-001: Isolated Node

**Severity:** Medium | **Category:** Reliability | **Fixable:** Yes

**Detects:** A node with no incoming or outgoing relationships (no dependencies).

**Why it matters:** Nodes without relationships run in parallel with everything else. If that's unintended, it can cause ordering issues.

**Example:**

```yaml
node_templates:
  network:
    type: dell.nodes.vsphere.Network
    # No relationships ← runs in parallel with everything

  vm:
    type: dell.nodes.vsphere.Server
    # Should depend on network being created first
```

**How to fix:**

Add explicit relationships if a dependency exists:

```yaml
node_templates:
  vm:
    relationships:
      - target: network
        type: dell.relationships.depends_on
```

Or suppress if the node truly has no dependencies:

```
# .riskignore
ND-001:network
```

---

### ND-005: External Source Capacity Impact

**Severity:** Medium | **Category:** Reliability | **Fixable:** No

**Detects:** Using external resources (databases, queues, networks) that may have capacity constraints.

**How to fix:**
- Document capacity requirements in blueprint description
- Consider auto-scaling where available
- Set up monitoring alerts for capacity

---

### ND-006: Oversized Blast Radius

**Severity:** Medium | **Category:** Reliability | **Fixable:** No

**Detects:** A blueprint that manages more than 10 managed (non-external) nodes, which increases complexity and failure risk.

**How to fix:**

Split large blueprints into smaller, focused modules:

```
Before: 1 blueprint managing 24 nodes
After:  3 blueprints managing 8 nodes each
```

---

### ND-007: Circular Dependency Detected

**Severity:** High | **Category:** Reliability | **Fixable:** No

**Detects:** A node that is part of a dependency cycle. Circular relationships prevent the orchestrator from determining a valid execution order.

**How to fix:**

Break the cycle by removing or restructuring one of the relationships involved.

---

## Operability Rules

### ND-002: External Resource Dependency

**Severity:** Medium | **Category:** Operability | **Fixable:** No

**Detects:** A node that uses an existing (external) resource (`use_external_resource: true`), which must exist before deployment.

**Why it matters:** The orchestrator won't create this resource; it must exist beforehand.

**Example:**

```yaml
node_templates:
  existing_network:
    type: dell.nodes.vsphere.Network
    properties:
      use_external_resource: true  # ← Must pre-exist!
      network:
        name: "production-net"
```

**How to fix:**

Document in description and add display label to inputs:

```yaml
inputs:
  existing_network_name:
    type: string
    display_label: Existing vSphere Network Name
    description: >-
      Name of a pre-existing vSphere distributed network.
      This network must be created manually in vCenter before deployment.
    default: "production-net"

node_templates:
  existing_network:
    properties:
      use_external_resource: true
      network:
        name: { get_input: existing_network_name }
```

Or add to blueprint description:

```yaml
description: >-
  Deploy a VM on vSphere.
  
  **Prerequisites:**
  - A pre-existing vSphere distributed network named 'production-net'
  - A pre-existing VM template named 'ubuntu-22.04'
```

---

### ND-003: Orphaned Attachment Risk

**Severity:** Medium | **Category:** Lifecycle | **Fixable:** No

**Detects:** An attachment or volume mapping that may leak on uninstall failure.

**How to fix:**
- Ensure corresponding delete operations exist
- Use contained_in relationships to force install order

---

### ND-004: Missing Delete Lifecycle

**Severity:** Medium | **Category:** Lifecycle | **Fixable:** Yes

**Detects:** A node with a `create` operation but no `delete` operation.

**Why it matters:** Without a delete operation, the node can't be cleanly removed during uninstall.

**Example:**

```yaml
node_templates:
  app:
    type: dell.nodes.ApplicationModule
    interfaces:
      dell.interfaces.lifecycle:
        create:                    # ← Create exists
          implementation: my.app.create
        # delete is missing ← Risk!
```

**How to fix:**

Implement a delete operation:

```yaml
node_templates:
  app:
    interfaces:
      dell.interfaces.lifecycle:
        create:
          implementation: my.app.create
        delete:                    # ← Add delete
          implementation: my.app.delete
```

---

### IM-003: Unpinned Plugin Version

**Severity:** Low | **Category:** Operability | **Fixable:** Yes

**Detects:** A plugin imported without a version constraint (e.g., `plugin:kubernetes-plugin` instead of `plugin:kubernetes-plugin?version= >=3.4.0.0,<4.0.0.0`).

**Why it matters:** Without pinning, the orchestrator uses whatever version is available, leading to non-deterministic behavior.

**Example:**

```yaml
# ✗ WRONG - unpinned
imports:
  - plugin:kubernetes-plugin

# ✓ CORRECT - pinned
imports:
  - plugin:kubernetes-plugin?version= >=3.4.0.0,<4.0.0.0
```

**How to fix:**

Use the blueprint rule reference table in [Section 010](../section-010-blueprint-anatomy/content.md), or check the plugin's reference (`dap-bpa knowledge plugins list <plugin>`, `dap-bpa knowledge plugins get <plugin> <node_type>`) for the version range to pin.

---

### IG-001: No Input Groups

**Severity:** Low | **Category:** Operability | **Fixable:** Yes

**Detects:** A blueprint with inputs but no `input_groups` section.

**Why it matters:** Input groups organize inputs into collapsible sections in the UI, improving usability.

**Example:**

```yaml
# ✗ WRONG
inputs:
  vm_cpu_count: { type: integer }
  vm_memory: { type: integer }
  database_password_secret: { type: secret_key }
  # No way to group these!

# ✓ CORRECT
input_groups:
  vm:
    display_label: VM Configuration
    index: 0
    inputs: [vm_cpu_count, vm_memory]
  database:
    display_label: Database
    index: 1
    inputs: [database_password_secret]

inputs:
  vm_cpu_count:
    type: integer
    display: { group: vm, index: 1 }
  # ... etc
```

---

### IN-003: Missing Display Label

**Severity:** Info | **Category:** Operability | **Fixable:** Yes

**Detects:** An input without a human-readable `display_label`.

**How to fix:**

```yaml
# ✗ WRONG
inputs:
  pod_replicas:
    type: integer

# ✓ CORRECT
inputs:
  pod_replicas:
    type: integer
    display_label: Pod Replica Count
```

---

### IN-004: Missing Description

**Severity:** Info | **Category:** Operability | **Fixable:** Yes

**Detects:** An input without a `description`.

**How to fix:**

```yaml
inputs:
  pod_replicas:
    type: integer
    display_label: Pod Replica Count
    description: Number of pod replicas to deploy (1-10 for HA)
```

---

### IN-005: Missing Hidden Property

**Severity:** Info | **Category:** Operability | **Fixable:** Yes

**Detects:** An input without an explicit `hidden` property.

**How to fix:**

```yaml
inputs:
  # ✗ implicit (assuming false)
  region:
    type: string

  # ✓ explicit
  region:
    type: string
    hidden: false    # ← Be explicit

  # Secrets should always be hidden
  db_password_secret:
    type: secret_key
    hidden: true     # ← Never show to users
```

---

### IN-007: Unbounded Input

**Severity:** Low | **Category:** Operability | **Fixable:** Yes

**Detects:** An input without constraints (no `valid_values`, `pattern`, `in_range`, etc.).

**Why it matters:** Unbounded inputs can accept invalid values, causing deployment failures.

**Example:**

```yaml
# ✗ WRONG - no constraints
inputs:
  vm_memory:
    type: integer
    default: 1024

# ✓ CORRECT - bounded
inputs:
  vm_memory:
    type: integer
    default: 1024
    constraints:
      - valid_values: [512, 1024, 2048, 4096, 8192]
        error_message: "Must be a standard memory size"
```

---

### TD-001: Outdated TOSCA Version

**Severity:** Medium | **Category:** Lifecycle | **Fixable:** Yes

**Detects:** Using an outdated `tosca_definitions_version` (e.g., `dell_1_0` when current is `dell_1_1`).

**How to fix:**

```yaml
# ✗ OLD
tosca_definitions_version: dell_1_0

# ✓ CURRENT
tosca_definitions_version: dell_1_1
```

---

### TD-002: Legacy nativeedge References

**Severity:** Medium | **Category:** Operability | **Fixable:** Yes

**Detects:** Using old `nativeedge.*` prefixes instead of `dell.*`.

**How to fix:**

```yaml
# ✗ OLD
node_types:
  mytype:
    derived_from: nativeedge.nodes.Root

# ✓ CORRECT
node_types:
  mytype:
    derived_from: dell.nodes.Root
```

---

### CP-001: No Capabilities

**Severity:** Info | **Category:** Operability | **Fixable:** No

**Detects:** A blueprint with no capabilities or outputs defined.

**Why it matters:** Capabilities expose values to users and other deployments; without them, users can't easily discover what the deployment created.

**How to fix:**

```yaml
# ✓ ADD CAPABILITIES
capabilities:
  web_endpoint:
    description: URL to access the deployed web application
    value: { get_attribute: [web_server, url] }

  database_connection:
    description: Database connection string
    value: { concat: [
      "postgres://",
      { get_attribute: [database, host] },
      ":5432/mydb"
    ] }
```

---

## Composer-Specific Rules

For blueprints using `dell.nodes.ServiceComponent` sub-deployments. The visualizer reports an unresolved component as `BS-005`. This is a Visualizer finding, not the `blueprint-rules.md` lint rule BS-005 (each component in its own subdirectory), which shares the ID.

### BS-005: Unresolved Component Definition

**Severity:** High | **Category:** Reliability | **Fixable:** No

**Detects:** A ServiceComponent that references a blueprint that doesn't exist or can't be resolved.

**How to fix:**
- Ensure referenced blueprint is uploaded
- Check blueprint ID matches exactly (case-sensitive)
- Verify orchestrator access

### Recursive Component Reference

**Severity:** High | **Category:** Reliability | **Fixable:** No

**Detects:** A ServiceComponent that references itself, directly or through other components. This finding is reported by title; it has no rule ID.

**How to fix:**
- Restructure components to remove cycle
- Add an intermediate orchestrator blueprint

---

## Using Risk Findings in Reviews and CI/CD

### Review High-Severity Risks

`dap-bpa blueprint visualize` 0.34.0 has no option to fail on a severity level, and its `--export json|yaml` structure file does not include risk findings. Findings appear in the **Risk Analysis** panel of the generated HTML. Generate it as part of review and check the panel for High-severity findings before merging:

```bash
dap-bpa blueprint visualize --file ./my-blueprint/blueprint.yaml
# Open the generated HTML and review the Risk Analysis panel
```

### Suppress Known Issues

```
# .riskignore
# Suppress all input-metadata findings
IN-003
IN-004
IN-005

# Suppress only on specific node
ND-001:logging_service

# Suppress by exact title (case-sensitive)
No Capabilities or Outputs Defined
```

### Export the Blueprint Structure

```bash
dap-bpa blueprint visualize --file ./my-blueprint/blueprint.yaml --export json
```

This writes `<name>-visualizer.structure.json` next to the HTML. It contains the blueprint's `nodes`, `relationships`, `plugins`, and `inputs` (useful for diffing or tooling), but not the risk findings.

---

## Next Steps

1. **Generate a visualizer**: `dap-bpa blueprint visualize --file ./my-blueprint`
2. **Review the Risk Analysis panel** for your blueprint
3. **Click any finding** to see the rule reference and remediation steps
4. **Fix the findings**: apply the remediation steps yourself or ask your agent to, and run `dap-bpa blueprint lint --file <path> --autofix` for lint findings that have an automatic fix
5. **Add `.riskignore`** if you need to suppress specific findings (with good reason!)
