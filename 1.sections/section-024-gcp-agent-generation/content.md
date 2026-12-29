# Section 024: Authoring GCP Blueprints

> **Audience: cloud architects and DevOps engineers deploying to Google Cloud
> Platform.** This section covers authoring DAP blueprints for GCP with the
> `gcp-plugin` and its `dell.nodes.gcp.*` node types, using the normal Blueprint
> Assist flow: skills, lint, validate, upload.

---

## Overview

There is no GCP-specific generator or `gcp` command in `dap-bpa`. You author GCP
blueprints the same way as any other: describe what you want to your IDE agent
(the `dap` skill picks the node types and properties from the knowledge base), or
write the YAML yourself, then check it with `blueprint lint` and
`blueprint validate-all` and upload it to the orchestrator.

What Blueprint Assist ships for GCP:

- **The `gcp-plugin` reference** - 62 `dell.nodes.gcp.*` node types and 12
  `dell.relationships.gcp.*` relationship types, with their properties, in the
  knowledge base (`~/.blueprint-assist/knowledge/plugin-reference/gcp/`)
- **Library examples** - three GCP blueprints: `gcp-compute-instance`,
  `gcp-network`, and `gcp-persistent-disk`
- **GCP lint rules** - `gcp-missing-client-config`, `gcp-missing-resource-config`,
  `gcp-hardcoded-client-config`, `gcp-empty-client-config`, and
  `gcp-unknown-node-type`, on top of the general blueprint rules

---

## Workflow: End-to-End GCP Blueprint Authoring

### Step 1: Start from the Knowledge Base

Ask your agent in plain English, for example *"Write a blueprint that creates a
GCP Compute Engine VM in an existing VPC subnet"*. The `dap` skill looks up the
GCP types and the closest library example for you.

To explore the same material yourself:

```bash
# Library examples that use the GCP plugin
dap-bpa knowledge blueprints find gcp --plugin gcp

# Print one library example (prints only; it does not write files)
dap-bpa knowledge blueprints get gcp-compute-instance

# Every GCP node type
dap-bpa knowledge plugins list gcp

# The definition of one node type (properties, interfaces)
dap-bpa knowledge plugins get gcp dell.nodes.gcp.Instance
```

`dap-bpa knowledge plugins docs gcp` returns `Docs for plugin 'gcp' not found` in
0.34.0; use `knowledge plugins get` (or `knowledge plugins node-type-docs`) for
the GCP types.

### Step 2: Author the Blueprint

Every GCP node takes a `client_config` (how to authenticate with the GCP API)
and a `resource_config` (the resource's own parameters). Define `client_config`
once and reuse it with a YAML anchor. This is the shipped `gcp-compute-instance`
library example, trimmed:

```yaml
tosca_definitions_version: dell_1_1

description: Creates a GCP Compute Engine VM instance with SSH key, network interface, and agent configuration.

imports:
  - dell/types/types.yaml
  - plugin:gcp-plugin
  - plugin:utilities-plugin

input_groups:

  gcp_config:
    display_label: GCP Configuration
    inputs:
      - gcp_credentials_secret_name
      - zone
      - region

  instance_config:
    display_label: Instance Configuration
    inputs:
      - subnet_id
      - network_id
      - agent_user
      - image
      - instance_type

inputs:

  gcp_credentials_secret_name:
    display_label: Gcp Credentials Secret Name
    type: string
    description: Name of the secret containing GCP credentials

  zone:
    display_label: Zone
    type: string
    description: A GCP zone such as `us-west1-a`.
    default: 'us-east4-a'

  region:
    display_label: Region
    type: string
    description: A GCP region such as `us-west1`.
    default: 'us-east4'

  # subnet_id, network_id, agent_user, image, instance_type: see the full example

dsl_definitions:

  client_config: &client_config
    auth: { get_secret: { get_input: gcp_credentials_secret_name } }
    zone: { get_input: zone }

node_templates:

  vm:
    type: dell.nodes.gcp.Instance
    properties:
      client_config: *client_config
      agent_config:
        install_method: none
        key: { get_attribute: [rsa_key, private_key_export] }
        user: { get_input: agent_user }
      resource_config:
        image_id: { get_input: image }
        instance_type: { get_input: instance_type }
        zone: { get_input: zone }
    relationships:
      - type: dell.relationships.depends_on
        target: subnet
      - type: dell.relationships.depends_on
        target: rsa_key

  rsa_key:
    type: dell.nodes.keys.RSAKey
    properties:
      resource_config:
        key_name: { get_sys: [deployment, id] }
      use_secret_store: true
      use_secrets_if_exist: true
    interfaces:
      dell.interfaces.lifecycle:
        create:
          implementation: keys.ne_ssh_key.operations.create
          inputs:
            store_private_key_material: true

  subnet:
    type: dell.nodes.gcp.SubNetwork
    properties:
      client_config: *client_config
      use_external_resource: true
      resource_config:
        name: { get_input: subnet_id }
        region: { get_input: region }
    relationships:
      - type: dell.relationships.gcp.contained_in_network
        target: network

  network:
    type: dell.nodes.gcp.Network
    properties:
      client_config: *client_config
      use_external_resource: true
      resource_config:
        name: { get_input: network_id }
```

Points to copy from it:

- `input_groups` is a **mapping** keyed by group id, not a list.
- Use `client_config`. The older `gcp_config` property is deprecated in the plugin
  ("Future versions of this plugin will remove this parameter. Use client_config
  instead.").
- The credentials come from a secret (`get_secret`), never from a literal value
  in `client_config`.
- `use_external_resource: true` with a `resource_config.name` looks up an existing
  network or subnet instead of creating one.

### Step 3: Lint and Validate

```bash
# Structural and best-practice checks, including the GCP rules
dap-bpa blueprint lint --file my-gcp-blueprint/blueprint.yaml

# Apply the available automatic fixes, then lint the result
dap-bpa blueprint lint --file my-gcp-blueprint/blueprint.yaml --autofix

# Check every node template against the plugin's schema
dap-bpa blueprint validate-all --file my-gcp-blueprint/blueprint.yaml
```

Lint prints one line per finding with its rule id, and a summary such as
`0 error(s), 2 warning(s)`. From v0.35.0 lint exits `1` when it reports errors
(0.34.0 and earlier exited `0`); `errorsFound` in `--json` output works on every
version, so scripts can check either.
Fix the findings (or ask your agent to) and lint again until there are no errors.

### Step 4: Create the Secret and Upload

```bash
# Store the GCP credentials (for example a service account key JSON) as a secret
dap-bpa orchestrator secrets create gcp_credentials --value-from-file ~/Downloads/sa-key.json

# Upload, lint first, and stop on errors
dap-bpa orchestrator blueprints upload --file ./my-gcp-blueprint --id my-gcp-blueprint --validate

# Or upload, create a deployment, and run install in one step
dap-bpa install --file ./my-gcp-blueprint --blueprint-id my-gcp-blueprint \
  --deployment-id gcp-vm-01 --inputs '{"gcp_credentials_secret_name": "gcp_credentials", "subnet_id": "<subnet>", "network_id": "<network>"}'
```

`orchestrator secrets create` takes the secret name as its first argument and
stores the file as is (a trailing newline triggers a warning; `--trim` drops it).
To review the topology and risk findings before you upload, run
`dap-bpa blueprint visualize --file ./my-gcp-blueprint` (Section 021).

---

## GCP Resource Types Reference

All 62 types are listed by `dap-bpa knowledge plugins list gcp`. The most used:

| Area | Node types |
| --- | --- |
| Compute | `dell.nodes.gcp.Instance`, `InstanceGroup`, `Image`, `Volume`, `Snapshot`, `KeyPair` |
| Networking | `dell.nodes.gcp.Network`, `SubNetwork`, `FirewallRule`, `SecurityGroup`, `Route`, `Address`, `GlobalAddress`, `ExternalIP`, `StaticIP`, `VPCNetworkPeering` |
| Load balancing | `dell.nodes.gcp.BackendService`, `RegionBackendService`, `HealthCheck`, `UrlMap`, `TargetProxy`, `ForwardingRule`, `GlobalForwardingRule`, `SslCertificate` |
| DNS | `dell.nodes.gcp.DNSZone`, `DNSRecord`, `DNSAAAARecord`, `DNSMXRecord`, `DNSNSRecord`, `DNSTXTRecord` |
| Kubernetes (GKE) | `dell.nodes.gcp.KubernetesCluster`, `KubernetesNodePool`, `KubernetesClusterMonitoring`, `KubernetesClusterNetworkPolicy`, `KubernetesClusterlegacyAbac` |
| Pub/Sub | `dell.nodes.gcp.Topic`, `Subscription`, `TopicMessage`, `TopicPolicy`, `SubscriptionPolicy`, `PullRequest`, `Acknowledge` |
| IAM and projects | `dell.nodes.gcp.IAM.Role`, `PolicyBinding`, `project` |
| Logging and monitoring | `dell.nodes.gcp.LoggingSink`, `LoggingExclusion`, `Logging.Projects.sinks`, `Logging.Projects.metrics`, `StackDriverGroup`, `StackDriverTimeSeries`, `StackDriverUpTimeCheckConfig` |

Relationship types include `dell.relationships.gcp.contained_in_network`,
`instance_contained_in_network`, `instance_connected_to_disk`,
`instance_connected_to_ip`, `instance_connected_to_keypair`,
`instance_connected_to_security_group`, `dns_record_contained_in_zone`, and
`uses_as_backend`.

The plugin has no Cloud Run, Cloud SQL, Cloud Storage bucket, Firestore, or KMS
node types. For those services, use another approach your orchestrator supports
(for example the Terraform plugin).

---

## GCP Credential Configuration

### Service Account Authentication

Store the credentials as an orchestrator secret and pass its name to
`client_config.auth` through an input:

```bash
dap-bpa orchestrator secrets create gcp_credentials --value-from-file ~/Downloads/sa-key.json
```

```yaml
dsl_definitions:
  client_config: &client_config
    auth: { get_secret: { get_input: gcp_credentials_secret_name } }
    zone: { get_input: zone }
```

Lint reports `gcp-missing-client-config` when a GCP node has no `client_config`,
`gcp-hardcoded-client-config` when `client_config` holds credential fields
(`private_key`, `client_email`, `client_secret`, ...) as literal values, and
`gcp-empty-client-config` when it is `{}`.

---

## Best Practices

### 1. Pin the Plugin Version

The library examples import `plugin:gcp-plugin` unpinned, and the visualizer
reports that as `IM-003` (Unpinned Plugin). Pin the version range of the
`gcp-plugin` uploaded to your orchestrator (`dap-bpa orchestrator plugins list`
shows it):

```yaml
imports:
  - plugin:gcp-plugin?version= <range of your orchestrator's gcp-plugin>
```

### 2. Use Secrets for Sensitive Data

Never hardcode credentials, API keys, or passwords, and never put a secret value
itself into `get_secret` (lint: `get-secret-literal-value` reports a `get_secret`
value that looks like a secret rather than a secret store key name). Resolve the
secret name through an input, so each deployment can choose its secret:

```yaml
# ✗ WRONG - hardcoded credential in client_config (lint: gcp-hardcoded-client-config)
client_config:
  auth:
    private_key: "-----BEGIN PRIVATE KEY-----..."

# ✗ AVOID - fixed secret name, every deployment shares one secret
client_config:
  auth: { get_secret: gcp_credentials }

# ✓ CORRECT - secret name from an input
client_config:
  auth: { get_secret: { get_input: gcp_credentials_secret_name } }
```

### 3. Design for Multi-Region Deployments

Use inputs to make region and zone configurable:

```yaml
inputs:
  region:
    type: string
    default: us-east4
    constraints:
      - valid_values: [us-east4, us-central1, us-west1, europe-west1, asia-southeast1]

  zone:
    type: string
    default: us-east4-a

dsl_definitions:
  client_config: &client_config
    auth: { get_secret: { get_input: gcp_credentials_secret_name } }
    zone: { get_input: zone }
```

### 4. Implement Proper Relationship Dependencies

Always express dependencies explicitly, with the GCP relationship types where
they apply:

```yaml
subnet:
  type: dell.nodes.gcp.SubNetwork
  relationships:
    - type: dell.relationships.gcp.contained_in_network   # Network first
      target: network

vm:
  type: dell.nodes.gcp.Instance
  relationships:
    - type: dell.relationships.depends_on                 # Then the VM
      target: subnet
```

### 5. Monitor Cost with Labels

Add cost-tracking labels to the blueprint:

```yaml
labels:
  cost-center:
    values:
      - engineering
```

---

## Troubleshooting

### Lint Reports `gcp-missing-client-config` or `gcp-missing-resource-config`

**Symptom**: `Node template "<name>" (dell.nodes.gcp.<Type>) is missing required property "resource_config"` (or `client_config`)

**Cause**: a GCP node template without the property, often one written with the
deprecated `gcp_config` instead of `client_config`

**Solution**: add `client_config: *client_config` and a `resource_config` with the
resource's parameters (`dap-bpa knowledge plugins get gcp <node_type>` lists them).

### Lint Warns `gcp-unknown-node-type`

**Symptom**: a `dell.nodes.gcp.*` type is not in the known GCP type registry

**Cause**: a misspelled or invented type name (for example `dell.gcp.nodes.Instance`
or a service the plugin does not cover)

**Solution**: pick the type from `dap-bpa knowledge plugins list gcp`.

### Credentials Visible in Logs

**Symptom**: Service account JSON visible in logs

**Cause**: the credentials were passed as a plain input value instead of through
`get_secret`

**Solution**: Always resolve the value through `get_secret`, with the secret
  name coming from an input:

```yaml
# ✗ WRONG - the JSON itself is an input and will be logged in plaintext
auth: { get_input: sa_json_input }

# ✓ CORRECT - read from the secret store
auth: { get_secret: { get_input: gcp_credentials_secret_name } }
```

---

## Next Steps

1. **Ask your agent** for a GCP blueprint, or start from
   `dap-bpa knowledge blueprints get gcp-compute-instance`
2. **Review the GCP types**: `dap-bpa knowledge plugins list gcp` and
   `dap-bpa knowledge plugins get gcp dell.nodes.gcp.Instance`
3. **Deploy your first GCP blueprint**: `dap-bpa install --file ./my-gcp-blueprint --blueprint-id my-gcp-blueprint`
4. **Learn multi-region patterns**: See [Section 017: Model Architecture Decisions](../section-017-model-architecture-decisions/content.md)
