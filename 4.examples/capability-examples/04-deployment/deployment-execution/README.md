# Deployment Execution

This example demonstrates the complete blueprint deployment workflow: uploading a blueprint to the orchestrator, creating a deployment, and monitoring execution.

## Capability Overview

**Status**: ✅ Fully Covered | **Skills**: `dap`, `deployment-update`

## Learning Objectives

By the end of this example, you will be able to:

- Upload blueprints to the DAP orchestrator
- Create deployments with input validation
- Monitor deployment execution in real-time
- Stream and analyze deployment events
- Handle deployment errors and failures
- Verify successful deployment completion

## Prerequisites

- Validated blueprint (see validate-blueprint example)
- dap-bpa CLI installed and configured
- DAP orchestrator connection configured
- Blueprint lint and schema validation passed

## Deployment Workflow Overview

The deployment execution workflow consists of 4 main stages:

1. **Upload Blueprint** - Upload blueprint archive to orchestrator
2. **Wait for Upload Completion** - Monitor upload status
3. **Create Deployment** - Create deployment with inputs
4. **Monitor Execution** - Track deployment progress and events

## Stage 1: Upload Blueprint

### Prepare Blueprint Archive

Ensure your blueprint directory contains all required files:

```text
my-blueprint/
├── blueprint.yaml
├── inputs.yaml
├── capabilities.yaml
├── CHANGELOG.md
└── scripts/ (if using custom operations)
```

### Upload to Orchestrator

```bash
dap-bpa orchestrator blueprints upload \
  --file blueprint.yaml \
  --id my-blueprint \
  --revision v1.0.0
```

**Parameters**:

- `--file`: Path to main blueprint file (blueprint.yaml)
- `--id`: Blueprint identifier (must be unique)
- `--revision`: Semantic version (e.g., v1.0.0, v2.1.3)
- `--validate` (optional): Lint the main blueprint file first, as `blueprint lint` does. Errors stop the upload with exit code 1; warnings are reported. Add `--schema` to also check node templates against the plugin schemas

The upload also writes an HTML visualization of the blueprint next to it (set `BPA_DISABLE_VISUALIZATION=true` to skip). Output is a table on a terminal and JSON when piped.

### Monitor Upload Status

```bash
dap-bpa orchestrator blueprints get my-blueprint --fields id state revisions
```

**States**:

- `uploaded`: Upload complete, ready for deployment
- `failed` or `invalid`: The orchestrator rejected the blueprint; the `revisions` array (or `--fields error`) holds the reason

Do not create a deployment until the state is `uploaded`.

**Wait until state is `uploaded` before proceeding**. Piped output is JSON, so read the field with `jq`:

```bash
while true; do
  state=$(dap-bpa orchestrator blueprints get my-blueprint --fields state --json | jq -r '.state')
  case "$state" in
    uploaded) echo "Blueprint uploaded successfully"; break ;;
    failed|invalid) echo "Upload $state"; dap-bpa orchestrator blueprints get my-blueprint --fields revisions; exit 1 ;;
  esac
  echo "Current state: $state, waiting..."
  sleep 5
done
```

### Upload Error Handling

**Common Upload Errors**:

1. **Invalid blueprint structure**:

   ```text
   Error: Blueprint validation failed
   Fix: Run `dap-bpa blueprint lint --file blueprint.yaml --verify`
   ```

2. **Missing files**:

   ```text
   Error: File not found: inputs.yaml
   Fix: Ensure all required files are present in blueprint directory
   ```

3. **Duplicate blueprint ID**:

   ```text
   Error: Blueprint ID already exists
   Fix: Use a different ID or upload a new revision
   ```

4. **Plugin not available**:

   ```text
   Error: Plugin 'vsphere' not found
   Fix: Ensure required plugin is installed on orchestrator
   ```

## Stage 2: Create Deployment

### Prepare Input File

Create a JSON inputs file with your deployment-specific values
(`deployments create` requires JSON, not YAML):

```json
{
  "vcenter_host": "vcenter-prod.example.com",
  "vcenter_username": "admin@vsphere.local",
  "vcenter_secret_name": "vcenter-prod-credentials",
  "vm_name": "production-web-01",
  "vm_cpus": 4,
  "vm_memory_mb": 8192,
  "vm_disk_gb": 100
}
```

### Create Deployment

```bash
dap-bpa orchestrator deployments create \
  --blueprint-id my-blueprint \
  --deployment-id deployment-xyz789 \
  --inputs @deployment-inputs.json
```

**Parameters**:

- `--blueprint-id`: ID of uploaded blueprint
- `--inputs`: Inline JSON, a file path, or `@file` (optional if blueprint has defaults)
- `--deployment-id`: Custom deployment ID (optional, generated if not provided; setting it saves parsing the output in scripts)
- `--display-name`: Human-readable name (optional)

The command prints the new deployment (a table on a terminal, JSON when piped).

### Input Validation

The orchestrator validates inputs against blueprint constraints:

```yaml
# Invalid input example
vm_cpus: 20  # Exceeds constraint range [1, 16]
```

**Error**:

```text
Error: Input validation failed
- vm_cpus: Must be between 1 and 16
```

## Stage 3: Monitor Execution

### Get Execution ID

List the deployment's executions and find the `install` one:

```bash
dap-bpa orchestrator executions list --deployment-id deployment-xyz789
```

The default columns include `id`, `workflow_id`, `status` and `created_at`. The deployment's newest execution is also in its `latest_execution_id` field:

```bash
dap-bpa orchestrator deployments get deployment-xyz789 --fields id latest_execution_id
```

If no `install` execution is listed, start it yourself:

```bash
dap-bpa orchestrator executions start --deployment-id deployment-xyz789 --workflow-id install
```

### Monitor Execution Status

```bash
dap-bpa orchestrator executions get <execution-id> \
  --fields id status error finished_operations total_operations
```

**Status Values**:

- `pending` / `queued`: Waiting to start
- `started`: Currently running
- `terminated`: Finished successfully
- `failed`: Failed with error
- `cancelling` / `cancelled`: Being cancelled / cancelled by user

`finished_operations` and `total_operations` show progress within the execution.

### Wait for the Result

`executions wait` blocks until the execution ends and sets its exit code from the result, so scripts need no polling loop:

```bash
dap-bpa orchestrator executions wait <execution-id> --timeout 3600
# exit 0: terminated (success); 1: failed or cancelled; 124: timed out
```

### Stream Live Events

To watch the events and logs as they arrive, follow the execution:

```bash
dap-bpa orchestrator executions logs <execution-id> --follow
```

`--follow` prints new lines until the execution finishes and exits `1` if it failed or was cancelled. For a one-time list of an execution's events, use `dap-bpa orchestrator events get <execution-id>`; for everything a deployment has logged across its executions, use `dap-bpa orchestrator deployments logs deployment-xyz789`.

### Continuous Monitoring Script

```bash
#!/bin/bash
# monitor-deployment.sh

DEPLOYMENT_ID=$1
EXECUTION_ID=$2

echo "Monitoring deployment: $DEPLOYMENT_ID"
echo "Execution ID: $EXECUTION_ID"

# Stream events and logs until the execution ends; the exit code is the result
if dap-bpa orchestrator executions logs "$EXECUTION_ID" --follow; then
  echo "Deployment succeeded"
else
  echo "Deployment failed or was cancelled"
  dap-bpa orchestrator executions get "$EXECUTION_ID" --fields status error
  exit 1
fi
```

## Stage 4: Post-Deployment Verification

### Check Deployment State

```bash
dap-bpa orchestrator deployments get deployment-xyz789 --fields id deployment_status installation_status
```

A successful install shows `deployment_status: created` and `installation_status: good`.

### Verify Capabilities

Ensure expected capabilities are present and have valid values:

```bash
# All capabilities (outputs) of the deployment
dap-bpa orchestrator deployments capabilities deployment-xyz789

# One capability (--fields selects top-level fields only, so use jq)
dap-bpa orchestrator deployments capabilities deployment-xyz789 --json | jq -r '.capabilities.vm_ip'
```

### Manual Resource Verification

Perform platform-specific verification:

```bash
# For vSphere: check VM exists in vCenter
# For Kubernetes: check pods are running
# For AWS: check instances in EC2 console
```

## Error Handling and Troubleshooting

### Common Execution Errors

#### 1. Authentication Failure

**Error**:

```text
Error: Authentication failed for vCenter
```

**Troubleshooting**:

```bash
# Verify secret exists
dap-bpa orchestrator secrets list | grep vcenter-prod-credentials

# Verify secret has correct values
dap-bpa orchestrator secrets get vcenter-prod-credentials

# Test connection manually
# (platform-specific connection test)
```

#### 2. Resource Unavailable

**Error**:

```text
Error: Unable to allocate requested resources
```

**Troubleshooting**:

```bash
# Check resource availability
# Verify input values are within platform limits
# Check for resource conflicts
```

#### 3. Timeout

**Error**:

```text
Error: Operation timed out after 3600 seconds
```

**Troubleshooting**:

```bash
# Check network connectivity
# Verify target system is responsive
# Increase timeout if operation is legitimately long-running
```

#### 4. Plugin Error

**Error**:

```text
Error: Plugin operation failed: Invalid parameter
```

**Troubleshooting**:

```bash
# Verify node type properties match schema
# Check plugin logs
# Validate input values
```

### Retry Failed Deployments

To stop a running execution, cancel it (`--force` stops without waiting for running operations; `--kill` also kills their processes):

```bash
dap-bpa orchestrator executions cancel <execution-id>
```

To clear a failed deployment's resources before retrying, run its `uninstall` workflow, wait for it, delete the deployment, then re-create it:

```bash
# Uninstall the failed deployment's resources
dap-bpa orchestrator executions start \
  --deployment-id deployment-xyz789 \
  --workflow-id uninstall
dap-bpa orchestrator executions wait <uninstall-execution-id>

# Delete the deployment and wait until it is gone
dap-bpa orchestrator deployments delete deployment-xyz789 --yes --wait

# Re-create the deployment with corrected inputs
dap-bpa orchestrator deployments create \
  --blueprint-id my-blueprint \
  --deployment-id deployment-xyz789 \
  --inputs @deployment-inputs.json
```

`dap-bpa uninstall deployment-xyz789 --yes` does the uninstall, the deployment delete and (unless you add `--no-delete-blueprint`) the blueprint delete in one command.

## Complete Deployment Example

```bash
#!/bin/bash
# complete-deployment.sh
set -e

BLUEPRINT_ID="my-blueprint"
BLUEPRINT_REVISION="v1.0.0"
DEPLOYMENT_ID="my-deployment"
INPUTS_FILE="deployment-inputs.json"

echo "=== Stage 1: Upload Blueprint ==="
dap-bpa orchestrator blueprints upload \
  --file blueprint.yaml \
  --id "$BLUEPRINT_ID" \
  --revision "$BLUEPRINT_REVISION" \
  --validate

echo "Waiting for upload to complete..."
while true; do
  state=$(dap-bpa orchestrator blueprints get "$BLUEPRINT_ID" --fields state --json | jq -r '.state')
  case "$state" in
    uploaded) echo "Blueprint uploaded successfully"; break ;;
    failed|invalid) echo "Upload $state"; exit 1 ;;
  esac
  echo "Current state: $state"
  sleep 5
done

echo "=== Stage 2: Create Deployment ==="
dap-bpa orchestrator deployments create \
  --blueprint-id "$BLUEPRINT_ID" \
  --deployment-id "$DEPLOYMENT_ID" \
  --inputs "@$INPUTS_FILE"

echo "=== Stage 3: Monitor Execution ==="
sleep 5
EXECUTION_ID=$(dap-bpa orchestrator deployments get "$DEPLOYMENT_ID" --fields latest_execution_id --json | jq -r '.latest_execution_id')
WORKFLOW=$(dap-bpa orchestrator executions get "$EXECUTION_ID" --fields workflow_id --json | jq -r '.workflow_id')
if [ "$WORKFLOW" != "install" ]; then
  # No install execution yet: start it
  dap-bpa orchestrator executions start --deployment-id "$DEPLOYMENT_ID" --workflow-id install
  sleep 2
  EXECUTION_ID=$(dap-bpa orchestrator deployments get "$DEPLOYMENT_ID" --fields latest_execution_id --json | jq -r '.latest_execution_id')
fi
echo "Execution ID: $EXECUTION_ID"

# Exit 0 on success, 1 on failure or cancel, 124 on timeout
if ! dap-bpa orchestrator executions wait "$EXECUTION_ID" --timeout 3600; then
  echo "Deployment failed"
  dap-bpa orchestrator executions get "$EXECUTION_ID" --fields status error
  exit 1
fi

echo "=== Stage 4: Verify Deployment ==="
dap-bpa orchestrator deployments get "$DEPLOYMENT_ID" --fields id deployment_status installation_status
dap-bpa orchestrator deployments capabilities "$DEPLOYMENT_ID"

echo "Deployment complete!"
```

## Best Practices

1. **Always validate before uploading**: Run lint and schema validation
2. **Use semantic versioning**: Follow semver for blueprint revisions (v1.0.0, v1.1.0, v2.0.0)
3. **Monitor in real-time**: Stream events during execution for early problem detection
4. **Keep input files separate**: Don't hardcode values in blueprints
5. **Document deployment parameters**: Maintain deployment-specific input files
6. **Use descriptive IDs**: Make blueprint and deployment IDs meaningful
7. **Handle errors gracefully**: Implement proper error handling in scripts
8. **Clean up failed deployments**: Uninstall failed deployments before retrying

## Related Capabilities

- **Deployment Planning** - Plan deployment architecture before execution
- **Pre-flight Checks** - Validate readiness before deployment
- **Post-deployment Verification** - Verify deployment success

## Related Training Sections

- Section 004: Skills Overview - Comprehensive capabilities reference
- Section 008: Blueprint Monitoring - Deployment monitoring and diagnostics
- Section 013: dap-bpa CLI Commands - Complete CLI reference
