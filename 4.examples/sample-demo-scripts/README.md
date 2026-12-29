# Blueprint Assist Demo Scripts

This directory contains demo scripts for showcasing Blueprint Assist capabilities. Each script is a self-contained walkthrough of a specific feature or workflow.

## Demo Index

| Demo | File | Audience | Topics | Key Skill |
|------|------|----------|--------|-----------|
| 1 | [001.sample-demo.md](001.sample-demo.md) | New BPA users, infrastructure engineers | `dap-bpa` CLI basics, skill discovery, orchestrator connections, help commands | Navigating Blueprint Assist before writing YAML |
| 2 | [002.sample-demo.md](002.sample-demo.md) | Blueprint authors, solution architects | Spec-driven development, AI-assisted authoring, constitution compliance, validation | Generating a validated blueprint from a natural language specification |
| 3 | [003.sample-demo.md](003.sample-demo.md) | DevOps engineers, infrastructure teams | Blueprint upload, deployment creation, install workflow, execution monitoring | Taking a validated blueprint from local to a live DAP orchestrator deployment |
| 4 | [004.sample-demo.md](004.sample-demo.md) | DevOps leads, infrastructure teams, orchestrator administrators | `dap-bpa setup`, profile configuration, `-o`/`--orchestrator` flag, SSL handling | Managing multiple orchestrator environments |
| 5 | [005.sample-demo.md](005.sample-demo.md) | Blueprint authors, architects, DevOps engineers | Blueprint analysis, TOSCA understanding, security & compliance review | Using AI to understand and improve blueprints |
| 6 | [006.sample-demo.md](006.sample-demo.md) | DevOps engineers, security teams, blueprint authors | Secret types, creation, `get_secret` function, best practices | Secure credential management in blueprints |
| 7 | [007.sample-demo.md](007.sample-demo.md) | DevOps engineers, infrastructure teams, automation engineers | Monitor Agent workflow, auto-repair, assertions, daemon management | Automated deployment lifecycle and diagnostics |
| 8 | [008.sample-demo.md](008.sample-demo.md) | Advanced users, blueprint developers, plugin contributors | Plugin discovery, documentation, fetching, importing custom plugins | Extending dap-bpa with custom capabilities |
| 9 | [009.sample-demo.md](009.sample-demo.md) | Blueprint authors, architects, trainers, reviewers | Blueprint visualization, install-flow execution surface, risk analysis, `.riskignore`, input exploration, composer sub-flows | Generating and using the interactive HTML visualizer for blueprint review, demos, and documentation |
| 10 | [010.sample-demo.md](010.sample-demo.md) | Blueprint authors, team leads, DevOps engineers, quality assurance | Customer pattern learning, convention extraction, interactive review, pattern validation, team sharing, CI integration | Extracting organizational conventions from existing blueprints and enforcing them on new blueprints |
| 11 | [011.sample-demo.md](011.sample-demo.md) | Customers, solution architects, infrastructure and automation teams | Spec-driven development, AI-assisted authoring, validated upload, deployment, verification, lifecycle, how the spec learns | Going from a written specification to a deployed, verified and cleanly removed service (end-to-end live demo) |
| 12 | [012.sample-demo.md](012.sample-demo.md) | Infrastructure engineers, platform teams, Kubernetes administrators | Multi-node cluster deployment, kubeadm bootstrapping, Ansible automation, vSphere integration | Building a production-ready Kubernetes HA cluster blueprint on vSphere infrastructure |
| 13 | [013.sample-demo.md](013.sample-demo.md) | Infrastructure engineers, platform teams, operations and Day-2 teams | Deployed blueprint drift detection, `check_drift`, `deployments drift`, `remediate-drift`, VMware hardware drift | Detecting and remediating VMware VM hardware drift on a live deployment (requires dap-bpa v0.34.0+) |

## Recommended Demo Sequences

### For New Users (Getting Started)
1. **Demo 1** - CLI basics and navigation
2. **Demo 4** - Setup and orchestrator configuration
3. **Demo 2** - Spec-driven blueprint authoring
4. **Demo 3** - Upload and deploy the blueprint

### For Blueprint Authors
1. **Demo 2** - Spec-driven authoring
2. **Demo 5** - Blueprint analysis and TOSCA understanding
3. **Demo 9** - Visualization and risk analysis
4. **Demo 10** - Customer pattern learning

### For DevOps Engineers
1. **Demo 4** - Orchestrator setup
2. **Demo 3** - Deployment lifecycle
3. **Demo 6** - Secret management
4. **Demo 7** - Monitor Agent and auto-repair

### For Advanced Users
1. **Demo 8** - Plugin development
2. **Demo 9** - Visualization and risk analysis
3. **Demo 10** - Pattern learning and CI integration
4. **Demo 11** - End-to-end spec-driven workflow
5. **Demo 12** - Complex multi-node cluster deployment

### For Live Presentations
- **Demo 11** - Complete end-to-end workflow with live deployment (30 minutes)
- **Demo 12** - Kubernetes cluster deployment (advanced use case)

## Session Setup Requirements

All demos require:
- **Session Type**: Fresh session
- **Bypass Mode**: Enabled

Additional prerequisites are noted in each demo script.

## Common Notes

- Use `--trust-all` for orchestrators with self-signed certificates (development only)
- Replace `<orchestrator>` in commands with a profile name from `dap-bpa status`
- Blueprint artifacts are typically located in `../target-build-folder/`
- Some demos build on previous ones (e.g., Demo 3 requires the blueprint from Demo 2)

## Contributing

When adding new demo scripts:
1. Use the next sequential number (e.g., 013, 014)
2. Follow the naming convention: `XXX.sample-demo.md`
3. Include audience, topics, and key skill in the header
4. Update this README with the new entry
5. Ensure the demo is unique and doesn't duplicate existing content
