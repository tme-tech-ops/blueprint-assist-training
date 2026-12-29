---
layout: default
title: Blueprint Assist Training
---

# Blueprint Assist Training

Training materials and documentation for Blueprint Assist (BPA), an AI-powered infrastructure and dev-ops deployment tool.

**Source repository:** [tme-tech-ops/blueprint-assist-training](https://github.com/tme-tech-ops/blueprint-assist-training)

**Video demos:** [Dell Automation Platform YouTube playlist](https://www.youtube.com/playlist?list=PL2nlzNk2-VMF0WU8XU5DqC600PiUkGiBm)

<a class="github-button"
   href="https://github.com/tme-tech-ops/blueprint-assist-training"
   data-icon="octicon-star"
   data-size="large"
   data-show-count="true"
   aria-label="Star tme-tech-ops/blueprint-assist-training on GitHub">Star</a>
<script async defer src="https://buttons.github.io/buttons.js"></script>

> **New here? Start with the [Quick Start - Zero to Hero](1.sections/section-000-quick-start/content)** - install BPA, connect your AI IDE, and author your first blueprint in under 15 minutes.
>
> **Important**: Please review the [Disclaimer](DISCLAIMER) before using this training material or any blueprints.

Blueprint AI Assistant is designed to function within enterprise development toolchains rather than as a standalone authoring interface. Operating within an IDE of your choosing, it can integrate with version control systems, branching strategies, and platform pipelines already in use by DevOps teams. Blueprints that are authored with Blueprint AI Assistant remain portable, version-controlled artifacts that can be promoted, tested, and deployed consistently across environments.

Critically, Blueprint AI Assistant does not generate opaque automation logic. All generated content is explicit and editable, enabling teams to inspect, refine, and extend blueprints as requirements evolve. This model ensures that AI assistance enhances velocity and consistency while preserving transparency, determinism, and governance - key requirements for enterprise infrastructure automation.

## Training Sections

| Section | Topic |
|---------|-------|
| [000 - Quick Start](1.sections/section-000-quick-start/content) | Zero to Hero: install BPA and author your first blueprint in 15 minutes |
| [001 - Introduction](1.sections/section-001-introduction/content) | What Blueprint Assist is and why it exists |
| [002 - Installation](1.sections/section-002-installation/content) | Installing the BPA CLI and configuring your environment |
| [003 - Orchestration & Auth](1.sections/section-003-orchestration-service-auth/content) | Connecting to the DAP orchestrator |
| [004 - Skills Overview](1.sections/section-004-skills-overview/content) | How AI skills work in your IDE |
| [005 - Skills Architecture](1.sections/section-005-skills-architecture/content) | Deep dive into skill architecture |
| [006 - Supported Blueprints](1.sections/section-006-supported-blueprints/content) | Blueprint types and use cases |
| [007 - Building Blueprints](1.sections/section-007-building-blueprints/content) | Authoring blueprints with BPA |
| [008 - Blueprint Monitoring](1.sections/section-008-blueprint-monitoring/content) | Monitoring deployment status |
| [009 - Blueprint Reasoning](1.sections/section-009-blueprint-reasoning/content) | LLM-powered diagnostics |
| [010 - Blueprint Anatomy](1.sections/section-010-blueprint-anatomy/content) | Structure of a DAP blueprint |
| [011 - Skill Anatomy](1.sections/section-011-skill-anatomy/content) | Structure of a BPA skill |
| [012 - Hands-On Workshop](1.sections/section-012-hands-on-workshop/content) | Practical exercises |
| [013 - BPA CLI Commands](1.sections/section-013-bpa-cli-commands/content) | Full CLI reference |
| [014 - Diagrams](1.sections/section-014-diagrams/content) | Architecture diagrams |
| [015 - Studio Offer Details](1.sections/section-015-studio-offer-details/content) | Dell Automation Studio offer and packaging |
| [016 - Tunnel Connections](1.sections/section-016-tunnel-connections/content) | Tunnel and connectivity setup |
| [017 - Model Architecture Decisions](1.sections/section-017-model-architecture-decisions/content) | Design decisions and rationale |
| [018 - Spec Considerations](1.sections/section-018-spec-considerations/content) | Blueprint specification guidance |
| [019 - MCP Server](1.sections/section-019-mcp-server/content) | MCP server setup and usage |
| [020 - Studio Catalog](1.sections/section-020-dell-automation-studio-catalog/content) | Dell Automation Studio catalog |
| [021 - Blueprint Visualizer](1.sections/section-021-blueprint-visualizer/content) | Interactive HTML visualization of blueprint topology, workflow, and inputs |
| [022 - Licensing Model](1.sections/section-022-licensing-model/content) | MRUs, deployment credits, and licensing scenarios (sellers/account teams) |
| [023 - Customer Patterns](1.sections/section-023-customer-patterns/content) | Learn, curate, and enforce your organization's blueprint conventions |
| [024 - GCP Blueprint Authoring](1.sections/section-024-gcp-agent-generation/content) | Authoring Google Cloud blueprints with the gcp plugin |
| [025 - Running dap-bpa in a Container](1.sections/section-025-docker-sandbox-images/content) | Building your own container image with dap-bpa for CI/CD |
| [026 - MCP Token Management](1.sections/section-026-mcp-token-management/content) | Minting and validating tokens for MCP and API access |
| [027 - Clarifying Questions](1.sections/section-027-question-engine/content) | `questions ask` and `questions update` from the CLI |

## Reference

- [Plugin Documentation](5.plugins/index.md): capabilities, limitations, inputs, outputs, use cases and troubleshooting for each Dell Automation Platform plugin
- [Training Agenda](docs/TRAINING-AGENDA)
- [Learner Assessment](docs/LEARNER-ASSESSMENT)
- [Dell Automation Studio Basic Test Plan](docs/Dell-Automation-Studio-Basic-Test-plan)
- [Changelog](CHANGELOG)
- [Dell Software License Agreements (EULA)](https://www.dell.com/en-us/lp/legal/art-software-license-agreements)
