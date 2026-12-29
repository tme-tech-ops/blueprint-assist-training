# Capability Examples

This directory contains focused blueprint examples organized by Blueprint Assist
capability area. Each example demonstrates a specific capability with a README,
inline sample blueprint files, and step-by-step guidance. For complete
infrastructure examples, browse the bundled library with
`dap-bpa knowledge blueprints list`.

## Available Examples

### 01-authoring/

Creating, validating, and generating inputs and outputs for blueprints.

- `create-new-blueprint/` - End-to-end blueprint creation workflow
- `validate-blueprint/` - Two-stage validation (lint, then schema)
- `generate-inputs-outputs/` - Input constraints and capability-based outputs

### 02-review/

Linting and rule compliance.

- `linting-best-practices/` - Walkthrough of blueprint-rules compliance, the plugin rules added in v0.34.0, and `--autofix`

### 04-deployment/

Pre-flight validation and deployment execution.

- `pre-flight-checks/` - Pre-deployment validation pipeline
- `deployment-execution/` - Blueprint upload and deployment with monitoring

### 05-maintenance/

Day-2 operations.

- `drift-detection/` - Configuration drift detection and correction, including the per-node drift report added in v0.34.0

## Usage

Each example directory contains a single `README.md` with an overview and
step-by-step instructions. The blueprint files and scripts are shown inline in
the README; copy them into a working folder to run them.
