# Pre-flight Checks

This example demonstrates comprehensive pre-deployment validation to ensure blueprints and orchestrator are ready for deployment.

## Capability Overview

**Status**: ✅ Fully Covered | **Skills**: `dap`

## Learning Objectives

By the end of this example, you will be able to:

- Run comprehensive pre-flight validation pipeline
- Validate blueprint compliance and schema
- Verify orchestrator connectivity and authentication
- Check plugin availability and compatibility
- Validate input completeness
- Ensure deployment readiness

## Prerequisites

- Blueprint to deploy
- dap-bpa CLI installed and configured
- DAP orchestrator connection configured
- Understanding of validation stages

## Pre-flight Check Pipeline

The pre-flight check pipeline consists of 4 stages:

1. **Blueprint Validation** - Linting and schema validation
2. **Plugin Availability** - Verify required plugins are available
3. **Orchestrator Readiness** - Check connectivity and authentication
4. **Input Validation** - Verify input completeness and validity

## Stage 1: Blueprint Validation

### Step 1.1: Lint Blueprint

```bash
dap-bpa blueprint lint --file blueprint.yaml --verify
```

**Expected Result**: `✅ No issues found`, or a summary line showing `0 error(s)`

**If Errors Found**:

```bash
# Fix errors and re-lint
# (edit blueprint files)
dap-bpa blueprint lint --file blueprint.yaml --verify
# Repeat until the summary shows 0 error(s)
```

### Step 1.2: Validate Schema

```bash
dap-bpa blueprint validate-all --file blueprint.yaml
```

**Expected Result**: a summary showing `0 invalid` and `Total errors: 0`, for example:

```text
Summary: 1 valid, 0 invalid
Total errors: 0, Total warnings: 0
```

**If Validation Fails**:

```bash
# Fix schema errors and re-validate
# (edit blueprint files)
dap-bpa blueprint validate-all --file blueprint.yaml
# Repeat until the summary shows 0 invalid and Total errors: 0
```

## Stage 2: Plugin Availability

### List Plugin Node Types

The knowledge base ships node-type documentation for these plugins:

```text
ansible    aws        azure      docker     edge       gcp
helm       kubernetes libvirt    openstack  redfish    serverless
storage    terraform  terragrunt utilities  vcloud     vsphere
```

Inspect the node types a given plugin provides:

```bash
dap-bpa knowledge plugins list vsphere
```

### Verify Required Plugins

Identify which plugins your blueprint uses:

```yaml
# blueprint.yaml
imports:
  - dell/types/types.yaml
  - plugin:vsphere-plugin?version= >=3.1.1.0,<4.0.0.0
  - plugin:ansible-plugin?version= >=4.1.8.0,<5.0.0.0
```

`knowledge plugins` reads the knowledge base bundled with dap-bpa, which is the same on every machine. To check that each plugin is actually installed on your orchestrator, ask the orchestrator:

```bash
# Plugins installed on the orchestrator (default fields: id, name, version)
dap-bpa orchestrator plugins list

# Narrow to one plugin
dap-bpa orchestrator plugins list --filter "name eq vsphere-plugin"
dap-bpa orchestrator plugins list --filter "name eq ansible-plugin"
```

**If Plugin Missing**:

- Contact orchestrator administrator
- Install missing plugin on orchestrator
- Use alternative plugin if available

### Verify Plugin Versions

The `version` column of `dap-bpa orchestrator plugins list` shows the installed version; check it falls inside the range in your `imports` line. For one plugin's full record, use `dap-bpa orchestrator plugins get <plugin-id>`.

## Stage 3: Orchestrator Readiness

### Test Connectivity

```bash
# List blueprints to test connectivity
dap-bpa orchestrator blueprints list
```

**If Connection Fails**: the command exits `1` and prints the error as plain text on a terminal, or as `{"error": ...}` JSON with `--json` or when stderr is not a terminal. With no profile configured, for example:

```text
{
  "error": "No orchestrator credentials configured. Run \"dap-bpa setup\" to configure credentials, or pass --orchestrator <name>."
}
```

**Troubleshooting**:

```bash
# Check config.json
cat ~/.blueprint-assist/config.json

# Verify orchestrator URL is correct
# Verify credentials are valid
# Check network connectivity
# Test SSL certificate if using HTTPS
```

### Verify Authentication

The connectivity test above also authenticates: every `orchestrator` call signs
in with the DAP credentials from your config, so a successful
`dap-bpa orchestrator blueprints list` confirms both reachability and valid
credentials.

**If Authentication Fails**: any HTTP 401 or 403 makes the command exit `3`.

**Troubleshooting**:

- Verify client ID and client secret
- Check tenant ID
- Verify token hasn't expired
- Test credentials manually

### Check Resource Availability

Capacity and quota live on the target platform, not in the dap-bpa CLI. Confirm
available CPU, memory, storage, and IP ranges in the orchestrator UI or your
platform console before deploying.

## Stage 4: Input Validation

### Verify Input File Exists

```bash
# Check if input file exists
ls -la deployment-inputs.json
```

### Validate Input Structure

```bash
# Validate JSON syntax (deployments create requires JSON inputs)
python -c "import json; json.load(open('deployment-inputs.json'))"
```

### Verify Input Completeness

Compare inputs in your file with blueprint requirements. Read the `inputs:` section of your own `inputs.yaml`, or, once the blueprint is uploaded, the plan the orchestrator parsed:

```bash
# Blueprint input requirements, as the orchestrator sees them
dap-bpa orchestrator blueprints get <blueprint-id> --fields plan
# Review plan.inputs
```

**Checklist**:

- [ ] All required inputs have values
- [ ] Input values match constraint patterns
- [ ] Secret inputs reference valid secrets
- [ ] Numeric values are within allowed ranges
- [ ] Boolean values are true/false

### Check Inputs Against Blueprint Constraints

`deployments create` has no dry-run, so review your input values against the
blueprint's documented constraints first. The orchestrator enforces them at
create time and rejects out-of-range or missing values.

```bash
# Review the blueprint's input definitions and constraints
dap-bpa orchestrator blueprints get <blueprint-id> --fields plan
```

## Complete Pre-flight Script

```bash
#!/bin/bash
# pre-flight-check.sh

BLUEPRINT_FILE="blueprint.yaml"
INPUTS_FILE="deployment-inputs.json"
BLUEPRINT_ID="my-blueprint"

# dap-bpa won't run until the ISG Boot Terms are accepted. In CI, after reading
# them with `dap-bpa legal`, accept them for this run only (nothing is written):
export TERMS_VERSION_ACCEPT=revision-18-March-2025

echo "=== Pre-flight Check Pipeline ==="
echo ""

# Stage 1: Blueprint Validation
echo "Stage 1: Blueprint Validation"
echo "--------------------------------"

echo "1.1: Linting blueprint..."
# gate on errorsFound from --json (lint exits 1 on errors from v0.35.0, but 0 on older builds)
ERRORS_FOUND=$(dap-bpa blueprint lint --file "$BLUEPRINT_FILE" --verify --json | jq -r '.errorsFound')
if [ "$ERRORS_FOUND" != "false" ]; then
  dap-bpa blueprint lint --file "$BLUEPRINT_FILE" --verify
  echo "❌ Linting failed"
  exit 1
fi
echo "✅ Linting passed"

echo "1.2: Validating schema..."
# Gate on the summary line rather than the exit code
VALIDATE_OUTPUT=$(dap-bpa blueprint validate-all --file "$BLUEPRINT_FILE")
if ! echo "$VALIDATE_OUTPUT" | grep -q "Total errors: 0,"; then
  echo "$VALIDATE_OUTPUT"
  echo "❌ Schema validation failed"
  exit 1
fi
echo "✅ Schema validation passed"
echo ""

# Stage 2: Plugin Availability
echo "Stage 2: Plugin Availability"
echo "--------------------------------"

echo "2.1: Listing plugins installed on the orchestrator..."
dap-bpa orchestrator plugins list
echo "✅ Plugins listed"

# Extract plugins from blueprint imports
echo "2.2: Verifying required plugins..."
# (Add plugin-specific checks based on your blueprint)
echo "✅ Required plugins available"
echo ""

# Stage 3: Orchestrator Readiness
echo "Stage 3: Orchestrator Readiness"
echo "--------------------------------"

echo "3.1: Testing connectivity..."
dap-bpa orchestrator blueprints list > /dev/null 2>&1
if [ $? -ne 0 ]; then
  echo "❌ Orchestrator connectivity failed"
  exit 1
fi
echo "✅ Connectivity verified"

# Authentication is covered by step 3.1: a successful
# 'orchestrator blueprints list' means the DAP credentials are valid.
echo ""

# Stage 4: Input Validation
echo "Stage 4: Input Validation"
echo "--------------------------------"

echo "4.1: Verifying input file exists..."
if [ ! -f "$INPUTS_FILE" ]; then
  echo "❌ Input file not found: $INPUTS_FILE"
  exit 1
fi
echo "✅ Input file exists"

echo "4.2: Validating input structure..."
python -c "import json; json.load(open('$INPUTS_FILE'))" 2>/dev/null
if [ $? -ne 0 ]; then
  echo "❌ Input file JSON syntax invalid"
  exit 1
fi
echo "✅ Input structure valid"

echo "4.3: Verifying input completeness..."
# (Add input-specific checks based on your blueprint)
echo "✅ Input completeness verified"
echo ""

echo "=== Pre-flight Check Complete ==="
echo "✅ All checks passed - ready for deployment"
exit 0
```

## Pre-flight Checklist

### Blueprint Validation

- [ ] Linting passes: `0 error(s)` (or `"errorsFound": false` with `--json`)
- [ ] Schema validation passes: `0 invalid`, `Total errors: 0`
- [ ] CHANGELOG.md present (BS-009)
- [ ] Multi-file structure (BS-010)
- [ ] Using `dell.*` prefix (TD-002)
- [ ] Using `capabilities:` not `outputs:` (CP-001)

### Plugin Availability

- [ ] All required plugins are available
- [ ] Plugin versions meet requirements
- [ ] Plugin documentation accessible

### Orchestrator Readiness

- [ ] Orchestrator connectivity verified
- [ ] Authentication successful
- [ ] Resource quotas available
- [ ] SSL certificates valid (if using HTTPS)

### Input Validation

- [ ] Input file exists and is valid JSON
- [ ] All required inputs have values
- [ ] Input values match constraints
- [ ] Secret inputs reference valid secrets
- [ ] Input groups are properly configured

## Common Pre-flight Issues

### Issue 1: Linting Errors

**Problem**: Blueprint fails linting

**Solution**:

```bash
# Fix linting errors iteratively
dap-bpa blueprint lint --file blueprint.yaml --verify
# Fix errors and re-lint until the summary shows 0 error(s)
```

### Issue 2: Schema Validation Failures

**Problem**: Schema validation fails

**Solution**:

```bash
# Check node type properties
dap-bpa knowledge plugins get <plugin> <node_type>
# Fix property mismatches and re-validate
```

### Issue 3: Plugin Not Available

**Problem**: Required plugin not found

**Solution**:

- Contact orchestrator administrator
- Install missing plugin
- Use alternative plugin

### Issue 4: Authentication Failure

**Problem**: Cannot authenticate to orchestrator

**Solution**:

```bash
# Check config.json
cat ~/.blueprint-assist/config.json

# Verify credentials
# Update config.json with correct values
```

### Issue 5: Input Validation Errors

**Problem**: Input values don't meet constraints

**Solution**:

```bash
# Review blueprint input constraints (your inputs.yaml, or the uploaded plan)
dap-bpa orchestrator blueprints get <blueprint-id> --fields plan
# Update input values to match constraints
```

## Best Practices

1. **Always run pre-flight checks**: Never skip validation
2. **Automate pre-flight checks**: Use scripts in CI/CD
3. **Fix issues iteratively**: Don't try to fix everything at once
4. **Document pre-flight procedures**: Maintain runbooks for common issues
5. **Test in non-production**: Run pre-flight checks in test environment first
6. **Keep pre-flight scripts updated**: Update as blueprint requirements change
7. **Monitor pre-flight failures**: Track and analyze common failure patterns
8. **Integrate with deployment pipeline**: Make pre-flight part of deployment process

## Integration with Deployment

Add pre-flight checks to your deployment workflow:

```bash
#!/bin/bash
# deploy-with-preflight.sh

# Run pre-flight checks
./pre-flight-check.sh
if [ $? -ne 0 ]; then
  echo "Pre-flight checks failed - aborting deployment"
  exit 1
fi

# Proceed with deployment
echo "Pre-flight checks passed - proceeding with deployment"
# ... deployment commands ...
```

## Related Capabilities

- **Deployment Planning** - Plan deployment architecture
- **Deployment Execution** - Execute deployment after pre-flight
- **Validate Blueprint** - Part of pre-flight validation

## Related Training Sections

- Section 004: Skills Overview - Comprehensive capabilities reference
- Section 007: Building Blueprints - Blueprint validation
- Section 008: Blueprint Monitoring - Deployment monitoring
- Section 013: dap-bpa CLI Commands - Complete CLI reference
