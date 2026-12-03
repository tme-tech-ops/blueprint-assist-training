# Section 005: Skills-Based Architecture

## New Skills Architecture Overview

### Architecture Philosophy

The Blueprint Assist skills-based architecture represents a paradigm shift from monolithic blueprint templates to modular, composable skills. This approach enables greater flexibility, reusability, and maintainability of infrastructure deployments.

### Core Principles

1. **Modularity**: Each skill encapsulates a specific area of expertise
2. **Composability**: Several skills can inform a single piece of work
3. **Reusability**: The same skills serve every blueprint you build
4. **Currency**: Skills ship with each dap-bpa release, so guidance and platform capabilities stay in step
5. **Discoverability**: Skills are easily discoverable and self-documenting

## Installed Skills

When you run `dap-bpa setup-ide <ide>`, the tool installs a complete skill set into your agent. The following nine skills ship by default (current as of v0.34.0):

| Skill | Purpose |
| ----- | -------- |
| `blueprint-agent-setup` | Orientation guide for getting started with Blueprint Assist and understanding the agent's capabilities |
| `dap` | Core authoring and monitoring hub - write, review, lint, debug blueprint YAML; manage deployments and secrets. v0.34.0+: stops and asks the user when the terms are not accepted (never accepts them itself), and binds plugin-declared sensitive properties to `get_secret` |
| `deployment-update` | Day-2 operations - blueprint version bumps, input changes, skip_install/uninstall/reinstall control, drift detection |
| `mcp-dapo-setup` | Configure and troubleshoot connections to the Blueprint Assist MCP server endpoint |
| `my-dap-patterns` | Learn, review, validate, and apply your organization's blueprint conventions (naming, IP ranges, VLANs, policy bindings, module structure) |
| `script-plugin` | Write and debug Python scripts for DAP blueprints using the `dell` context API |
| `service-composition` | Compose services using ServiceComponent sub-deployments, SharedResource, and blueprint chaining |
| `verify-skills` | Verify the integrity and signatures of installed skills |
| `visualize-blueprint` | Generate interactive HTML topology diagrams showing nodes, relationships, inputs, and plugins |

### Optional Skills

**`isv-blueprints`** is excluded by default. ISV partners and guided onboarding workflows install it with:

```bash
dap-bpa setup-ide <ide> --isv
```

This skill provides step-by-step guidance for converting existing assets, configuring authentication, uploading to DAP, deploying, and verifying end-to-end.

### Discovering Installed Skills

To see exactly which skills are installed on your machine, use:

```bash
dap-bpa verify-skills
```

It lists every installed skill in each skill directory, with its signature status and (v0.33.0+) its lineage: `stale-dell` for an old copy of a skill that still ships, `orphaned-dell` for a retired Dell skill, and `custom` for your own content. This is more durable than any hardcoded list, since it reflects what your release actually installed.

Useful flags: `--report` prints a JSON compliance report instead of the table, `--ide <ide>` restricts the scan to one IDE's skill directories, and `--skill <name>` checks a single skill (exit code 1 if it is not installed). Every scan is also audit-logged to `~/.blueprint-assist/skill-verify.log`. Run `dap-bpa verify-skills --help` for the full list.

A skill shows as `customer-modified` when a file in its folder differs from, or is missing from, its signed manifest (`.content-manifest.json` and `.content-manifest.sig`). The manifest records the release that produced it (for example `"version": "0.34.0"`).

### First Run: Terms Acceptance (v0.34.0+)

From v0.34.0, `dap-bpa` does not run until the user has accepted the ISG Boot Terms. Read them with `dap-bpa legal`; accept by answering the first-run prompt in your own terminal or with `dap-bpa legal --accept`. Run this once before an agent or IDE tool starts `dap-bpa` for you, because those runs have no terminal to prompt in. For CI and read-only containers, `TERMS_VERSION_ACCEPT=<version>` accepts the terms for one run and writes nothing.

The `dap` skill treats acceptance as the user's decision: when a command fails because the terms are not accepted, the agent stops, shows the user how to read and accept the terms, and never runs `dap-bpa legal --accept`, answers the prompt, or sets `TERMS_VERSION_ACCEPT` itself unless the user has said in that conversation that they accept.

## Rules Files

Alongside skills, `setup-ide` installs three agent rules files that define authoring standards and compliance checks:

| Rules File | Purpose |
| ---------- | -------- |
| `blueprint-rules.md` | Core blueprint authoring standards - naming conventions, structure, and best practices |
| `dap-rules.md` | DAP-specific compliance rules for blueprint validation and linting |
| `dap-monitor-check.md` | Proactive checks run at the start of monitoring workflows to validate deployment readiness |

These rules are installed separately from the skills directory into your agent's rules configuration. They work alongside the skills to enforce consistency and catch issues early. The linter (`dap-bpa blueprint lint`) enforces these rules during authoring.

## Upgrading and Deprecated Skills

When you upgrade `dap-bpa` and re-run `setup-ide`, the tool deliberately removes approximately 50 old skill names from your skill directories:

- **Legacy prefix**: `blueprint-assist-*` (e.g., `blueprint-assist-scripts`, `blueprint-assist-deployment-update`)
- **Plugin-specific prefix**: `dap-plugin-*` (e.g., `dap-plugin-aws`, `dap-plugin-kubernetes`)

**This is expected behavior.** Stale skills carry outdated instructions that can mislead the agent. Removing them ensures the agent only consults current, release-aligned guidance. The new skill names (e.g., `dap`, `script-plugin`, `deployment-update`) replace the old ones with updated content.

If you have custom skills in your skill directories, they are preserved during upgrade.

### Architecture Components

#### Skill Definition

Each skill is a markdown knowledge package:

- **SKILL.md**: when the skill applies (its trigger description) and how the agent should work
- **Reference files**: deep-dive material the agent consults on demand - CLI commands, blueprint rules, troubleshooting guides, worked examples
- **Rules**: authoring standards installed alongside the skills into your agent

#### Knowledge Base

Local reference store that:

- Holds per-plugin node types, properties, and documentation
- Holds the blueprint example library
- Is queried by the agent - and by you - through `dap-bpa knowledge` commands
- Updates with each dap-bpa release, and can be extended with `dap-bpa knowledge plugins add`
- (v0.34.0+) Lives in renamed folders: `~/.blueprint-assist/knowledge/plugin-reference/` (was `knowledge/plugins/`) and `~/.blueprint-assist/knowledge/guides/` (was `knowledge/docs/`). The skills reference the new paths; the `dap-bpa knowledge ...` commands are unchanged
- (v0.34.0+) Can add plugins from the connected orchestrator to a local plugin catalog with `dap-bpa knowledge sync` or `dap-bpa knowledge plugins add-from-orchestrator <plugin-name>`

#### The Refinement Loop

The "engine" of the architecture is a loop between the agent's LLM and the `dap-bpa` CLI:

- The LLM reads the skills to understand how to work
- It calls the `dap-bpa` CLI for knowledge lookup, linting, and validation
- It refines the blueprint until the checks pass
- Only then is the blueprint description ready for the orchestrator

## System Architecture

When you author a blueprint with BPA, four parts work together: your IDE/agent with its skills, the LLM behind the agent, the `bpa` CLI, and the DAP orchestrator.

```text
========================================================================
      BLUEPRINT ASSIST (BPA) -- AUTHORING ARCHITECTURE
========================================================================

  User
   |
   v
  +----------------------------------+
  | IDE / Agent                      |
  |  +----------------------------+  |
  |  | Skills                     |  |
  |  +----------------------------+  |
  +----------------------------------+
                    |
                    | invokes
                    v
             +-------------+
  +--------- |    LLM      | <---------+
  |          +-------------+           |
  | calls                      refine  |
  v                                    |
  +-----------------------------+
  | dap-bpa CLI                     |  (refines back to LLM)
  |  - knowledge blueprints     |
  |  - knowledge plugins        |
  |  - blueprint examples       |
  |  - blueprint lint           |
  |  - blueprint validate       |
  +-----------------------------+
                    |
                    | satisfied
                    v
  +-----------------------------+
  | Blueprint Description       |
  +-----------------------------+
                    |
                    | REST API
                    v
            +---------------------+
            |  DAP Orchestrator   |
            |  (On-Prem/Cloud)    |
            +---------------------+

========================================================================
LEGEND
  +-------------+   Box   = service / component
  | Component   |   |     = data / control flow
  +-------------+   loop  = refinement (dap-bpa CLI -> LLM)
  User = the engineer authoring the blueprint
========================================================================
```

### Architecture Overview

- **IDE / Agent**: your development environment with the dap-bpa skills installed
- **LLM**: the model behind your agent; reads the skills, processes natural language, and generates the blueprint
- **dap-bpa CLI**: command-line interface to the knowledge base, linting, and validation
- **Refinement loop**: the LLM calls the `dap-bpa` CLI for knowledge, linting, and validation, and refines the blueprint until the checks pass
- **DAP Orchestrator**: receives the finished blueprint over REST for deployment

### Key Integration Points

1. **User to IDE/Agent**: Direct interaction for blueprint development
2. **Agent to LLM**: Skills give the LLM its DAP context and working method
3. **LLM to dap-bpa CLI**: Refinement loop for blueprint generation
4. **dap-bpa to DAP Orchestrator**: REST API calls for blueprint upload, deployment creation, workflow execution, and event streaming

## Where Composition Lives

Skills are reference knowledge, not workflow steps - they don't execute or chain. Composition in dap-bpa happens at the **blueprint** level: node templates and their relationships express ordering and dependency, and ServiceComponents compose whole deployments from other blueprints (the `dap-service-composition` skill teaches the agent these patterns). Section 7 covers building composed blueprints and Section 10 covers the anatomy that makes it work.

## Engineering Best Practices

The skills exist to produce blueprints that follow sound engineering principles. These are the standards the skills teach - and the linter enforces:

### Single Responsibility

Each blueprint or service component should have one clear purpose:

- ✅ Good: "Deploy a hardened Ubuntu VM"
- ❌ Bad: "Create complete multi-tier application infrastructure in one blueprint" - compose it from service components instead

### Idempotency

Blueprints should converge rather than duplicate when re-run:

- Use declarative configurations via the appropriate plugin
- Implement `check_drift` and `update` operations for Day-2 changes (rule ND-009, Optional)
- Handle existing resources gracefully

### Fail Fast

Validate early, before anything reaches the orchestrator:

- The refinement loop lints and validates continuously during authoring
- Required inputs carry constraints so bad values are caught at deploy time, not mid-workflow
- Provide clear error messages in lifecycle scripts

### Self-Documenting

Blueprints document themselves through:

- A description on every input (rule IN-004)
- A maintained CHANGELOG.md (rule BS-009)
- Capability-based outputs that state what the deployment provides (rule CP-001)

### Skill Development

> **Note**: Custom skill development is an advanced topic intended for dap-bpa contributors and platform teams. End users building blueprints work with the existing skill catalog. Custom skill authoring guidance will be covered in a separate reference document.

For contributors, the shape of the work is:

1. **Define the skill's purpose** - the specific expertise it adds, its trigger phrases, and the use cases it serves
2. **Write the SKILL.md and reference files** - the trigger description, working method, and the deep-dive material the agent consults
3. **Verify the guidance** - confirm an agent following the skill produces valid, lintable blueprints (the skills folder ships with its own `TESTING.md` covering verification; from v0.34.0 the `dap` skill also ships a `tests/` folder with an end-to-end test script and test cases)

Skills are published as part of the dap-bpa release, not individually.

### Skill Versioning

Skills version with the dap-bpa release: updating the `dap-bpa` binary updates the skill content, and re-running `dap-bpa setup-ide <ide>` pushes the updated skills into your agent. There is no per-skill version to pin or resolve - the release version (e.g. v0.34.0) identifies the whole set, and each skill's signed `.content-manifest.json` records it. Blueprint versioning is a separate concern, handled with semantic versioning and CHANGELOG.md (Section 7).

## Integration Patterns

### How dap-bpa Integrates

dap-bpa integrates with the DAP orchestrator over its REST API: blueprint upload, deployment creation, workflow execution, event streaming, and secrets. This is how everything you author reaches the platform.

### How Blueprints Integrate

Blueprints reach external tooling through DAP plugins - Ansible, Terraform, Helm, Kubernetes, and the rest of the catalog in Section 4. The blueprint declares the integration declaratively; the orchestrator's plugins execute it. This is why plugin knowledge, not custom glue code, is the heart of what the skills teach.

## Reference

- Plugin node type reference: `dap-bpa knowledge plugins docs <plugin>`
- Planned service-integration architecture (MCP Server, AIOps integration, cloud deployment): [`future-architecture.md`](future-architecture.md) - forward-looking, not part of the current release

## Next Steps

1. **Section 7: Building Blueprints** - apply the skills architecture to author your first blueprint
2. **Section 11: Skill Anatomy** - detailed breakdown of how a skill file is structured
3. **Section 13: dap-bpa CLI Command Reference** - `dap-bpa knowledge` commands for exploring plugins and node types
