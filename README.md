# Blueprint Assist Training

Training materials and documentation for Blueprint Assist (BPA), an AI-powered infrastructure and dev-ops deployment tool.

**Documentation site:** [tme-tech-ops.github.io/blueprint-assist-training](https://tme-tech-ops.github.io/blueprint-assist-training/)

>**New here? Start with the [Quick Start - Zero to Hero](1.sections/section-000-quick-start/content.md)** - install BPA, connect your AI IDE, and author your first blueprint in under 15 minutes.
> **Important**: Please review the [Disclaimer](DISCLAIMER.md) before using this training material or any blueprints.

Blueprint AI Assistant is designed to function within enterprise development toolchains rather than as a standalone authoring interface. Operating within an IDE of your choosing, it can integrate with version control systems, branching strategies, and platform pipelines already in use by DevOps teams. Blueprints that are authored with Blueprint AI Assistant remain portable, version‑controlled artifacts that can be promoted, tested, and deployed consistently across environments.

Critically, Blueprint AI Assistant does not generate opaque automation logic. All generated content is explicit and editable, enabling teams to inspect, refine, and extend blueprints as requirements evolve. This model ensures that AI assistance enhances velocity and consistency while preserving transparency, determinism, and governance, which are key requirements for enterprise infrastructure automation. Additional Blueprint AI Assistant user content will be available in a future release.

## Overview

This repository contains training materials and documentation for Blueprint Assist (BPA), an AI-powered infrastructure deployment tool.

## Who should use this training?

This training is designed for engineers, architects, and DevOps professionals who want to learn how to use Blueprint Assist to accelerate infrastructure deployment and management. Whether you're new to dap-bpa or looking to deepen your expertise, this training will help you get up to speed quickly.

## What is Blueprint Assist?

Blueprint Assist (BPA) is an AI-powered infrastructure deployment tool that simplifies the creation and management of blueprints for cloud and on-premises environments. It leverages advanced AI capabilities to help engineers design, deploy, and validate infrastructure configurations with greater efficiency and accuracy. Plugins are the capability packs that connect blueprints to target platforms such as vSphere, AWS, Azure, Kubernetes, Ansible, Terraform, and Dell infrastructure services.

### Key Value Propositions

- **Accelerated Development**: Reduce blueprint creation time by leveraging AI-assisted design patterns
- **Consistency**: Ensure infrastructure deployments follow best practices and organizational standards
- **Knowledge Transfer**: Enable teams to learn from existing blueprints through reasoning and analysis
- **Flexibility**: Support both signed (validated) blueprints and custom organizational blueprints
- **Multi-Platform**: Deploy across various platforms including on-premise data center, bare-metal, and Kubernetes environments
- **DAP Orchestrator Integration**: Connect directly to the DAP orchestrator to upload and update blueprints, create and configure deployments, execute install/uninstall workflows, stream live events, and monitor real-time execution status
- **Automated Lifecycle Testing** (v0.24.0+): `dap-bpa monitor` runs the full upload ? deploy ? validate ? cleanup loop, with an LLM-powered diagnostician that auto-repairs failing blueprints
- **Enhanced Plugin Management** (v0.26.0+): `dap-bpa knowledge plugins fetch` and `add` commands for managing plugin documentation and custom plugins
- **Deployment Update Workflow** (v0.26.0+): `dap-bpa orchestrator deployment-updates` command group for full blueprint and topology updates
- **Orchestrator Profile Selection** (v0.26.0+): Use `--orchestrator <name>` or `-o <name>` to switch between multiple orchestrator profiles
- **SSL Certificate Handling** (v0.26.0+): `--trust-all` flag for self-signed certificates in development environments
- **Enhanced Orchestrator Features** (v0.26.0+): New capabilities for advanced orchestrator management and deployment workflows
- **Blueprint Summarization** (v0.27.0+): `describe_blueprint` MCP tool and `POST /api/v1/blueprints/summarize` REST endpoint generate AI descriptions from a blueprint ZIP - node types, relationships, inputs, plugins, and workflows extracted and summarized by an LLM agent
- **Local MCP Server** (v0.27.0+): `dap-bpa mcp-server` runs the Blueprint Assist MCP server locally from the CLI for development and local integrations
- **Docker Distribution** (v0.27.0+): BPA CLI available as a Docker image for containerized and CI/CD workflows; Docker image builds/publishes were restored in v0.29.3
- **Self-Updating CLI** (v0.28.0+): `dap-bpa upgrade` auto-discovers a downloaded release zip and installs it, `dap-bpa upgrade --check` gates CI on new versions (exit `10` = update available), and `dap-bpa upgrade --rollback` atomically restores the previous binary from its `.bak` backup; v0.29.3 sweeps any stale `.bpa-upgrade-<ts>`, `.bpa-daemon-upgrade-<ts>`, and `.bpa-rollback-<ts>` staging files at startup so interrupted upgrades/rollbacks don't leak files
- **Blueprint Visualizer Skill** (v0.28.0+): a new agent skill generates interactive HTML topology diagrams of a blueprint on demand ("visualize this blueprint")
- **Single-Binary Daemon** (v0.28.0+): the background monitor daemon runs as a mode of `dap-bpa` itself, eliminating CLI↔daemon version skew; manage it with `dap-bpa monitor --daemon-status` / `--daemon-stop`
- **Human-in-the-Loop Patch Approval** (v0.28.0+): AI-generated blueprint fixes now require explicit confirmation before they are applied to disk or the orchestrator, and remote-URL execution vectors are flagged during patch validation
- **Self-Documenting MCP Endpoint** (v0.28.0+): both MCP servers expose an unauthenticated `GET /docs` endpoint with connection instructions, and auth errors point to it via `hint`/`docs` fields
- **Visualizer Risk Analysis** (v0.28.2+): the blueprint visualizer now runs a static risk engine (~25 rules across security, reliability, lifecycle, and operability) and renders findings in a dedicated Risk Analysis panel with severity, category, rule reference, and remediation - plus `.riskignore` suppression, component-mode analysis for composer blueprints, and per-rule docs in `docs/RISK_RULES.md`
- **Self-Contained React Visualizer** (v0.28.2+): `dap-bpa blueprint visualize` now generates a React-based diagram (install-flow steps, platform detection, plugins panel, ServiceComponent sub-flow, parallel-step indicators) with React inlined and no CDN requests at runtime
- **Wiki Knowledge Base Browser**: `dap-bpa wiki` lets you browse the local knowledge base from the terminal with `toc`, `search`, `read`, `status`, `lint`, and `synthesize` commands
- **Customer Pattern Learning**: the `my-dap-patterns` skill and `dap-bpa knowledge patterns` commands learn, review, validate, and apply your own blueprint conventions (naming, IP ranges, VLANs, policy bindings, module structure, variable names)
- **In-IDE Visualizer Preview**: `dap-bpa blueprint visualize --serve` launches a local HTTP server for in-IDE preview (Windsurf/VS Code Simple Browser) and adds `--diff`, `--export`, and `--execution-status-url` options
- **Question Engine & Prompt Coaching** (v0.30.1+): `dap-bpa questions ask --intent` and `dap-bpa questions update --answers` for interactive prompt refinement and coaching workflows
- **Decision Trace** (v0.30.1+): Decision-record schema, trace composer with persistence, IDE trace display, and MCP access to decision traces for full reasoning transparency
- **GCP Platform Support** (v0.30.1+): GCP natural-language patterns, example blueprints, and schema/credential validation in the linter for Google Cloud deployments
- **Enhanced Pattern Learning** (v0.30.1+): Pattern MCP tools, pattern-learning agent, pattern feedback command (`dap-bpa knowledge patterns feedback`), and structured attribution metadata
- **Analytics Dashboard** (v0.30.1+): Full dashboard UI with export API and Dell Identity authentication for deployment analytics and insights
- **Wiki Synthesis** (v0.30.1+): maintainer-only `dap-bpa wiki synthesize plugin|patterns|troubleshooting` commands and scheduled synthesis workflows for knowledge base maintenance
- **macOS Binary Signing** (v0.30.1+): Binaries now signed with Dell Developer ID certificate for enhanced security and distribution
- **Local Plugin Schema Validation** (v0.30.1+): Validate plugin schemas locally without orchestrator connection for faster development iteration
- **GCP Agent Generation** (v0.31.0+): Complete GCP platform support with natural-language resource extraction (`gcp_extract_resources`), deterministic blueprint YAML generation, bounded lint-and-repair loop (max 5 cycles), multi-turn refinement (`gcp_refine_blueprint`), secret masking for PEM/service-account JSON, and offline fallback with `degraded_accuracy: true`
- **Skill Signature Verification** (v0.31.0+): `dap-bpa verify-skills` scans installed skills and classifies each as dell-provided, customer-modified, unsigned, or invalid-signature (exit 1 on invalid); `setup-ide` surfaces verification status during install; audit logging to `~/.blueprint-assist/skill-verify.log`
- **MCP Token Minting** (v0.31.0+): `dap-bpa mint-token` mints MCP gateway tokens with correct recipe (scope=internal:exchangeable + --audience), with `--verify` flag for gateway validation and `--export`/`--json`/`--out`/`--copy` output modes
- **Decision Trace CLI** (v0.31.0+): `dap-bpa trace record/compose/show` commands for file-backed decision recording; decision trace now wired end-to-end across REST, MCP, and CLI/IDE paths
- **Origin Indicator Stamping** (v0.31.0+): `dap-bpa blueprint stamp --file <path> [--check]` stamps blueprints at generation time (not just upload); deterministic stamp-if-absent behavior
- **Directory Upload Support** (v0.31.0+): `orchestrator blueprints upload/install --file` now accepts a directory (auto-tars with YAML entrypoint detection)
- **Post-Generation Follow-Ups** (v0.31.0+): AI-generated follow-up suggestions across default-applied, assumption, and low-confidence categories surfaced in REST `/invoke`, `generate_blueprint` (formerly `ask_bpa_agent`), and IDE extension
- **Analytics Dashboard Completion** (v0.31.0+): Full dashboard with OIDC sign-in (Dell Identity PKCE flow), frontend RBAC, rate limiting, real KPIs/cohort/retention charts, and advanced visualizations; analytics enabled for staging/production MCP servers
- **Docker Sandbox Images** (v0.31.0+): `dap-bpa-sandbox-claude` / `dap-bpa-sandbox-codex` containers for testing at any release tag or commit without touching host install
- **Skill Benchmark Program** (v0.31.0+): Deterministic + LLM-judged benchmark cases for skills with `bpa-benchmark-data/history.json` result store and weekly skill-analysis-tool that opens improvement issues
- **CLI Parity with DAP UI** (v0.32.0+): Full output format control (`--output json|yaml|table|wide`, `--no-headers`), `executions cancel/resume/wait/watch`, `logs --follow`, `secrets update/delete`, `blueprints upload --validate`, `blueprints update`, `blueprints download`, and command-level `--help` with examples
- **Destructive-Skill Confirmation Gate** (v0.32.0+): Destructive operations (`delete_blueprint`, `delete_deployment`, `cancel_execution`, `start_execution`, `create_secret`) now require explicit approve/deny round-trip via REST 202 confirmation tokens or MCP `server.elicitInput()`; echo-token fallback removed for headless clients
- **Enhanced Secret Management** (v0.32.0+): `secrets create <name>` uses positional argument, `--value-from-file` or `--value-from-stdin` only (no `--value` flag for security), `--type <t>` validates against platform schema, `--trim` drops trailing newlines
- **Improved Timeout and Polling** (v0.32.0+): `executions wait/watch`, `logs --follow`, and `deployments logs --follow` use growing wait intervals (2s-30s with jitter), `--timeout 0` for unlimited wait, exit 124 on timeout
- **x64 Binary Compatibility** (v0.32.0+): Binaries now run on CPUs without AVX2 (Proxmox default VMs, older ESXi EVC baselines, pre-2013 Xeons) via Bun `-baseline` compilation
- **Benchmark Support Matrix** (v0.32.0+): Published benchmark results for Claude Sonnet, Claude Haiku, and Devin agents across half-suite (11 prompts) and tme-tech-ops-full-suite (19 prompts) in `docs/support-matrix-*.{json,md}`
- **Standalone Agent MCP Server** (v0.32.0+): Download `agent-mcp-server` binary from Dell Automation Studio to run the full Agent MCP Server locally for development, testing, or air-gapped environments
- **Native SSH Tunneling** (v0.33.0+): `dap-bpa orchestrator tunnel start|stop|status|list` runs and supervises your own OpenSSH client to reach a lab orchestrator behind a jump host; when a profile defines a tunnel, orchestrator commands route through it automatically (`--no-tunnel` to bypass). Your `~/.ssh/config` (ProxyJump, identity files) is used as is, Blueprint Assist never reads private keys, and tunnels to production profiles are refused
- **Corporate Proxy Support** (v0.33.0+): `HTTP_PROXY`, `HTTPS_PROXY`, and `NO_PROXY` are detected automatically, or set `proxy.url` / `proxy.noProxy` per profile; proxy passwords are redacted from logs
- **More CLI Parity with the DAP UI** (v0.33.0+): `deployments add-label` / `remove-label` (and `set-labels --replace`, which confirms before dropping labels), `executions start --queue` / `--scheduled-time`, `deployments delete --wait`, `plugins upload --validate-dependencies`, `secrets create --update-if-exists`, and `orchestrator uninstall --force`
- **Safer Bulk Operations** (v0.33.0+): bulk delete, cancel, and resume need a narrowing `--filter`, show the matches, and ask you to type the count; they are capped at 20 items (`DAP_BULK_MAX_ITEMS`), stop at the first failure unless `--continue-on-error`, and support `--dry-run --plan-out` then `--plan` for approval in CI. Bulk secret delete is removed. New exit codes: 3 (authentication or authorization failed) and 4 (aborted by policy)
- **Environment-First Credentials** (v0.33.0+): `DAP_CLIENT_ID`, `DAP_CLIENT_SECRET`, `DAP_ORG_ID`, and `DAP_TOKEN` override `config.json`, and the CLI can run from environment variables alone, so CI runners store no secrets on disk. Credential flags on the command line are rejected
- **Blueprint Operations REST API and SDKs** (v0.33.0+): generate, validate, and lint blueprints over REST (sync or async jobs, idempotent retries), with Python, Go, and JavaScript/TypeScript SDKs
- **CI/CD Blueprint Lifecycle** (v0.33.0+): a GitHub container action for upload, validate, deploy, and status, reference workflows for GitHub Actions, GitLab CI, and Azure DevOps, and environment promotion that deploys the same artifact from dev to staging to production with lineage recorded as deployment labels
- **Batch Day-2 Scans** (v0.33.0+): scan up to 500 deployments in one request, on demand or on a schedule
- **Release Notes on Install** (v0.33.0+): every install and upgrade copies the release notes to `~/.blueprint-assist/RELEASE_NOTES.md`; `dap-bpa release-notes` prints them
- **Skill Lineage** (v0.33.0+): `dap-bpa verify-skills` separates stale or retired Dell skills from your own unsigned skills, and `setup-ide` offers to remove retired Dell skills
- **Renamed MCP Tools** (v0.33.0+): `ask_bpa_agent` is now `generate_blueprint` (the old name still works as a deprecated alias) and `complete_code` is now `complete_blueprint_code`
- **Faster Lint** (v0.33.0+): large blueprints lint in under a second (a 200 KB blueprint went from about 30 s to about 0.6 s)
- **TLS Fixes for Self-Signed Portals** (v0.33.1+): `trustAll` / `--trust-all` now really bypasses certificate verification in the shipped binary, and dap-bpa warns when `trustAll` makes a configured `caCert` or client certificate ineffective. Prefer `dap-bpa setup --ca-cert` to trust a private CA
- **ISG Boot Terms** (v0.34.0+): every build ships `TERMS.txt`, and dap-bpa asks you to accept the terms on first use. `dap-bpa legal` prints them, `dap-bpa legal --accept` records acceptance, and `TERMS_VERSION_ACCEPT=<version>` accepts them for one run without writing anything (for CI and read-only containers). Agents must never accept the terms for you
- **Deployment Drift Detection** (v0.34.0+): `dap-bpa orchestrator deployments drift <id>` shows what drifted per node, and `remediate-drift <id>` restores what the blueprint declares after you confirm, then follows the execution and verifies it
- **Plugin Catalog and Knowledge Sync** (v0.34.0+): `dap-bpa knowledge sync` refreshes the local plugin catalog from the orchestrator and plugin releases, `knowledge plugins add-from-orchestrator <plugin>` registers a plugin already uploaded to the orchestrator, and `dap-bpa diagnostics plugin-sync` reports the catalog and the last sync (offline)
- **Sensitive Plugin Properties** (v0.34.0+): `get-node-type` marks the properties a plugin declares sensitive, the `dap` skill binds them with `get_secret` when it writes a blueprint, and lint reports a literal value for one as `BP-RULE-SEC-HARDCODED-SECRET`
- **Plugin Lint Rules** (v0.34.0+): seven resource-management rules (`BP-RULE-PLUGIN-RM002` to `RM007`, and `RM010`) check node types that declare `manage_lifecycle`. RM002 catches the legacy `use_if_exists` / `create_if_missing` flags, and `dap-bpa blueprint lint --file <path> --autofix` replaces them with `use_external_resource`. The plugin must be available locally for these rules to run
- **Credential Helper and OS Keychain** (v0.34.0+): a profile can fetch its credentials from an external program (`credentialProcess`) or keep the client secret in the OS keychain instead of `config.json`; `dap-bpa logout` removes the stored secret
- **MCP Header Helper** (v0.34.0+): `dap-bpa mint-token --audience <id> --headers` prints the gateway headers as JSON, so an MCP client such as Claude Code can fetch fresh headers itself (`headersHelper`) instead of a pasted token. MCP requests now also need the `X-Terms-Version-Accept` header
- **On-Prem MCP Bundle** (v0.34.0+): `dap-bpa mcp init|upgrade|rotate|reset|diagnostics` runs and upgrades the bundled MCP containers on the DAP VM (as root), for air-gapped installations
- **Knowledge Base Layout** (v0.34.0+): `~/.blueprint-assist/knowledge/plugins/` is now `knowledge/plugin-reference/`, and `knowledge/docs/` is now `knowledge/guides/`

## Blueprint Assist Docs

Markdown documentation is delivered as part of each build. Unzip the dap-bpa folder from the build artifacts to find the documentation in the `docs/` folder. Updated with every release.

Location: `/bpa/docs/`

- BENCHMARKING.md
- BINARY_DISTRIBUTION.md
- BUILD_TROUBLESHOOTING.md
- CUSTOMER_DISTRIBUTION.md
- DEMO_SCRIPT.md
- PLUGIN_CONTRIBUTION_GUIDE.md
- PLUGIN_DOCS_FORMAT.md
- PLUGIN_NODE_TYPE_FORMAT.md
- PLUGIN_SKILL_FORMAT.md
- QUICK_BINARY_BUILD.md
- RELEASE_VALIDATION_CHECKLIST.md
- SETUP_GUIDE.md
- WINDOWS_BUILD.md

## Repository Structure

```text
blueprint-assist-training/
+-- 1.sections/              # Training course sections (0-29)
¦   +-- section-000-quick-start/
¦   +-- section-001-introduction/
¦   +-- section-002-installation/
¦   +-- section-003-orchestration-service-auth/
¦   +-- section-004-skills-overview/
¦   +-- section-005-skills-architecture/
¦   +-- section-006-supported-blueprints/
¦   +-- section-007-building-blueprints/
¦   +-- section-008-blueprint-monitoring/
¦   +-- section-009-blueprint-reasoning/
¦   +-- section-010-blueprint-anatomy/
¦   +-- section-011-skill-anatomy/
¦   +-- section-012-hands-on-workshop/
¦   +-- section-013-bpa-cli-commands/
¦   +-- section-014-diagrams/
¦   +-- section-015-studio-offer-details/
¦   +-- section-016-tunnel-connections/
¦   +-- section-017-model-architecture-decisions/
¦   +-- section-018-spec-considerations/
¦   +-- section-019-mcp-server/
¦   +-- section-020-dell-automation-studio-catalog/
¦   +-- section-021-blueprint-visualizer/
¦   +-- section-022-licensing-model/
¦   +-- section-023-customer-patterns/
¦   +-- section-024-gcp-agent-generation/
¦   +-- section-025-docker-sandbox-images/
¦   +-- section-026-mcp-token-management/
¦   +-- section-027-question-engine/
¦   +-- section-028-skill-benchmark-program/
¦   +-- section-029-analytics-dashboard/
+-- 2.presentations/         # Presentation decks for instructor-led training
¦   +-- 1.BPA-intro.pptx
¦   +-- 2.TOSCA_DAS_Fundementals.pptx
¦   +-- 3.devin_spec_kit.pptx
¦   +-- 4.spec-kit-for-dap-blueprints.pptx
+-- 3.resources/             # Resources and reference materials
¦   +-- spec-kit/            # Specification kit for blueprint development
¦   +-- blueprint-config/    # Starter .yamllint and .riskignore for blueprint projects
+-- 4.examples/              # Example blueprints and specifications
¦   +-- capability-examples/  # Capability-focused blueprint examples organized by capability area
¦   ¦   +-- 01-authoring/     # Blueprint authoring examples
¦   ¦   +-- 02-review/        # Blueprint review examples
¦   ¦   +-- 03-testing/       # Blueprint testing examples
¦   ¦   +-- 04-deployment/    # Blueprint deployment examples
¦   ¦   +-- 05-maintenance/   # Blueprint maintenance examples
¦   +-- sample-demo-scripts/ # Step-by-step demo scripts for live walkthroughs
¦   +-- sample-specs/         # Sample specification documents and templates
¦   +-- sample-prompt-specs/ # Example prompt specifications for blueprint generation
¦   +-- tunnel-portal-proxy/ # Local proxy for dap-bpa portal sign-in through a jump host
¦   +-- sample-icons/        # Sample icons for blueprints
¦   +-- target-build-folder/ # Build output directory for generated blueprints
+-- docs/                    # Project documentation
¦   +-- TRAINING-AGENDA.md       # Two-day instructor-led training agenda
¦   +-- LEARNER-ASSESSMENT.md # Learner self-assessment template (capability confidence + section progress)
¦   +-- project-metadata.yaml # Versioning and project metadata
¦   +-- validation-setup.md  # Linting and validation tool setup
+-- CHANGELOG.md             # Release history
+-- README.md                # This file
```

## Important Links

- [Dell Automation Platform Blueprint Quick Start Guide](https://www.dell.com/support/manuals/en-us/dell-automation-platform-components/dap_p_blueprint_qsg)
- [Dell Automation Platform Blueprint AI Assistant User Guide](https://www.dell.com/support/manuals/en-us/dell-automation-platform-components/dap_das_blueprint_ai_assistant_ug/Blueprint-AI-Assistant?guid=guid-b2d89ed1-0a83-4735-ba33-5450de9df02b&lang=en-us)
- [Dell Automation Studio Solution Guide](https://www.dell.com/support/manuals/en-us/dell-automation-platform-components/dap_das_solution_wp/Dell-Automation-Studio?guid=guid-53cce737-a4c4-4b29-9f85-37964af756e2&lang=en-us)
- [Blueprint Developer's Guide](https://dl.dell.com/content/manual39624970-dell-automation-platform-blueprint-developer-s-guide.pdf?language=en-us)
- [Dell Automation Platform Ordering and Licensing Guide](https://www.delltechnologies.com/asset/en-us/solutions/infrastructure-solutions/legal-pricing/dell-automation-platform-ordering-licensing-guide.pdf)
- [Dell Software License Agreements (EULA)](https://www.dell.com/en-us/lp/legal/art-software-license-agreements)
- **Blueprint Assist Installer**: Available via [Dell Automation Studio](https://automation.dell.com/catalog) (Dell Automation Studio subscription required)
- **Changelog**: [CHANGELOG.md](CHANGELOG.md) - what changed in each release
- **Learner Self-Assessment**: [docs/LEARNER-ASSESSMENT.md](docs/LEARNER-ASSESSMENT.md) - track your capability confidence and section progress locally
- **Share Feedback**: [Open a Learner Feedback issue](https://github.com/tme-tech-ops/blueprint-assist-training/issues/new?template=learner-feedback.yml) - report bugs, gaps, or suggestions

- [Knowlege center - Dell Automation Studio](https://www.delltechnologies.com/resources/en-us/auth/solutions/infrastructure-solutions/dell-automation-platform/automation-platform.htm)

## Training Sections

This training is organized into 30 sections, starting with a Quick Start for new users:

0. [**Quick Start - Zero to Hero**](1.sections/section-000-quick-start/content.md) - Install BPA, connect your AI IDE, and author your first blueprint in under 15 minutes
1. [**Introduction to Blueprint Assist**](1.sections/section-001-introduction/content.md) - Overview, value propositions, and use cases
2. [**Installation**](1.sections/section-002-installation/content.md) - Setup and installation instructions
3. [**Orchestration Service Authentication**](1.sections/section-003-orchestration-service-auth/content.md) - Connecting to DAP orchestrators, configuration files, credential management, and SSL setup
4. [**Skills Overview**](1.sections/section-004-skills-overview/content.md) - Introduction to the skills-based architecture and comprehensive capabilities reference covering blueprint authoring, review, testing, deployment, and maintenance
5. [**Skills Architecture**](1.sections/section-005-skills-architecture/content.md) - Deep dive into the skills framework
6. [**Supported Blueprints**](1.sections/section-006-supported-blueprints/content.md) - Reference and custom blueprints; find what's already available in the Dell Automation Studio Catalog before building your own
7. [**Building Blueprints**](1.sections/section-007-building-blueprints/content.md) - Guide to creating new blueprints with AI assistance
8. [**Blueprint Monitoring**](1.sections/section-008-blueprint-monitoring/content.md) - Automated lifecycle testing with `dap-bpa monitor`, the Blueprint Diagnostician, and auto-repair (requires DAP connection)
9. [**Blueprint Reasoning**](1.sections/section-009-blueprint-reasoning/content.md) - AI-powered analysis, explanation, understanding of blueprints, and decision trace transparency (no DAP connection required)
10. [**Blueprint Anatomy**](1.sections/section-010-blueprint-anatomy/content.md) - Detailed breakdown of blueprint structure
11. [**Skill Anatomy**](1.sections/section-011-skill-anatomy/content.md) - Detailed breakdown of skill structure
12. [**Hands-on Workshop**](1.sections/section-012-hands-on-workshop/content.md) - Practical exercises and workshops
13. [**dap-bpa CLI Command Reference**](1.sections/section-013-bpa-cli-commands/content.md) - Complete CLI command reference organized by workflow
14. [**Architecture Diagrams**](1.sections/section-014-diagrams/content.md) - Visual reference for system architecture, workflows, and component relationships
15. [**Dell Automation Studio Offer Details**](1.sections/section-015-studio-offer-details/content.md) - Offer and packaging details for the paid subscription tier (licensing mechanics in Section 22)
16. [**Tunnel Connections**](1.sections/section-016-tunnel-connections/content.md) - SSH tunnel setup for accessing remote orchestrators through Windows jump hosts
17. [**Model and Architecture Decisions**](1.sections/section-017-model-architecture-decisions/content.md) - Comparison of AI models and tools (Windsurf vs Devin), architecture patterns, and tool selection guidance
18. [**Specification Considerations**](1.sections/section-018-spec-considerations/content.md) - Spec-driven development methodology, specification workflow, constitution compliance, and AI-powered specification optimization including token analysis tools
19. [**Blueprint Assist MCP Server**](1.sections/section-019-mcp-server/content.md) - Model Context Protocol (MCP) server for programmatic blueprint operations, Question Engine, Decision Trace API, and Analytics Dashboard
20. [**Dell Automation Studio Catalog**](1.sections/section-020-dell-automation-studio-catalog/content.md) - Curated catalog of 46 production-ready blueprints across 8 technology categories; browse at [automation.dell.com/catalog](https://automation.dell.com/catalog)
21. [**Blueprint Visualizer**](1.sections/section-021-blueprint-visualizer/content.md) - Self-contained React HTML artifact for exploring a blueprint's install-flow execution surface, risk analysis, inputs, plugins, and source - shareable with no server or DAP access required
22. [**Licensing Model**](1.sections/section-022-licensing-model/content.md) - Commercial reference for sellers/account teams: MRUs, deployment credits, differentiators, and licensing scenarios
23. [**Customer Pattern Learning**](1.sections/section-023-customer-patterns/content.md) - Extract, curate, and enforce organizational blueprint conventions (naming, IP ranges, VLANs, policies) with the pattern learning engine
24. [**GCP Agent Generation**](1.sections/section-024-gcp-agent-generation/content.md) - Natural-language Google Cloud resource extraction, deterministic blueprint YAML generation, and multi-turn refinement for GCP deployments (v0.31.0+)
25. [**Docker Sandbox Images & Testing**](1.sections/section-025-docker-sandbox-images/content.md) - Containerized testing at any release version without host modification; CI/CD integration examples for GitHub Actions, GitLab, and Jenkins (v0.31.0+)
26. [**MCP Token Management**](1.sections/section-026-mcp-token-management/content.md) - Secure token minting, validation, and API integration; OAuth workflows and REST API examples for orchestrator authentication (v0.31.0+)
27. [**Question Engine & Prompt Coaching**](1.sections/section-027-question-engine/content.md) - Interactive multi-turn Q&A for guided blueprint authoring; assumption tracking and iterative refinement for complex infrastructure (v0.30.1+)
28. [**Skill Benchmark Program**](1.sections/section-028-skill-benchmark-program/content.md) - Deterministic skill testing with LLM-judged evaluation; result tracking, trend analysis, and automated quality improvement workflows (v0.31.0+)
29. [**Analytics Dashboard Deep Dive**](1.sections/section-029-analytics-dashboard/content.md) - Deployment insights, KPI dashboards, cost analysis, team-based metrics, and governance for infrastructure automation (v0.30.1+)

## Use Cases

### Primary Use Cases

1. **Infrastructure Deployment**: Deploy complete infrastructure stacks for applications
2. **Blueprint Analysis**: Understand and audit existing blueprints
3. **Blueprint Creation**: Build new blueprints from scratch using AI assistance
4. **Template Reuse**: Leverage existing signed blueprints as starting points
5. **Custom Development**: Create organization-specific blueprints for unique requirements

### Target Scenarios

- **Greenfield Deployments**: New infrastructure projects starting from scratch
- **Brownfield Migrations**: Existing infrastructure being modernized or migrated
- **Standardization Projects**: Establishing consistent infrastructure patterns across teams
- **Learning and Onboarding**: New engineers learning infrastructure patterns
- **Audit and Compliance**: Reviewing existing deployments for best practices

## Architecture Overview

Blueprint Assist operates on a skills-based architecture where individual capabilities are encapsulated as modular skills that can be composed to create complex blueprints.

### Core Components

- **Skills Engine**: AI-powered engine that processes natural language and technical requirements
- **Blueprint Repository**: Storage for signed and custom blueprints
- **Validation Layer**: Ensures blueprints meet security and compliance requirements
- **Deployment Pipeline**: Executes blueprints across target environments

## Getting Started

1. Start with **Section 0: Quick Start** to get up and running in under 15 minutes
2. Continue to **Section 1: Introduction** to understand the fundamentals
3. Proceed to **Section 2: Installation** to set up your environment
4. Continue to **Section 3: Orchestration Service Authentication** to configure your orchestrator connections
5. Continue through the remaining sections sequentially to build comprehensive knowledge
6. Complete the **Hands-on Workshop** (Section 12) to apply your skills
7. Reference **Section 13: dap-bpa CLI Command Reference** for day-to-day command usage
8. Explore **Section 14: Architecture Diagrams** for visual reference
9. Review **Section 15: Dell Automation Studio Offer Details** for commercial offering information

## Sample Blueprints

All sample blueprints are available in the [Dell Automation Studio Catalog](https://automation.dell.com/catalog).

## Resources

- Spec Kit constitution and spec, tasks, and test-results templates in `3.resources/spec-kit/`
- Starter `.yamllint` and `.riskignore` files in `3.resources/blueprint-config/`
- Presentation materials in `2.presentations/`
- Sample blueprints at [automation.dell.com/catalog](https://automation.dell.com/catalog)
- Capability examples in `4.examples/capability-examples/` organized by Blueprint Assist capability area
- Sample specifications in `4.examples/sample-specs/` for blueprint development guidance
- Sample prompt specifications in `4.examples/sample-prompt-specs/` for blueprint generation guidance

## Contributing

Contributions to this training repository are welcome. Please see [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines on how to submit changes.

For contributions to the Blueprint Assist tool itself, please refer to the main Blueprint Assist project repository.

## License

© 2026 Dell Inc. or its subsidiaries. The training and documentation content in this repository is licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/); see [`LICENSE`](LICENSE). You may share and adapt it, including commercially, as long as you give appropriate credit, link to the license, and indicate if changes were made.

This license does not cover the software it describes: Blueprint Assist and the Dell Automation Platform software are governed by the applicable Dell End User License Agreement (EULA). See [Dell Software License Agreements](https://www.dell.com/en-us/lp/legal/art-software-license-agreements).

For ordering and licensing specifics, see the [Dell Automation Platform Ordering and Licensing Guide](https://www.delltechnologies.com/asset/en-us/solutions/infrastructure-solutions/legal-pricing/dell-automation-platform-ordering-licensing-guide.pdf) and [Section 022: Licensing Model](1.sections/section-022-licensing-model/content.md). For additional licensing information, refer to the main Blueprint Assist project.

This training repository's content is provided "as is"; see the [Disclaimer](DISCLAIMER.md).

## Constitution Compliance

This project follows the Dell Automation Platform Blueprint Core Standards as defined in the constitution document:

- **Constitution Version**: 2.5.0
- **Compliance Status**: Compliant with applicable principles
- **Constitution Location**: `3.resources/spec-kit/.specify/memory/constitution-template-blueprint.md`

This repository contains training content and specification examples, not deployable blueprints. Principles that govern blueprint artifacts apply to the blueprints learners build, not to this repository: §1.1, §1.2, §2, §3, §5.1, and §5.3 to §5.7.

### Compliance Summary

- **Spec-Driven Development (§1.3)**: Sample specifications in `4.examples/sample-specs/` follow the SDD workflow and reference the constitution
- **Security (§4)**: No real credentials in the repository; example values are placeholders, and blueprint snippets presented as correct resolve secrets with the nested `{ get_secret: { get_input: ... } }` form (lint: SC-001)
- **Linting & Validation (§5.2)**: `.yamllint` and `.markdownlint.jsonc` configurations are present; `dap-bpa` validation commands are documented in Section 013
- **Documentation**: Comprehensive documentation in the `docs/` folder
