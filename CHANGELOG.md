# Changelog

Notable changes to the Blueprint Assist training content, by release.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Versions such as `dap-bpa v0.32.0` refer to the Blueprint Assist CLI release
the training content was checked against.

## v1.1.3 - 2026-12-29

Checked against `dap-bpa v0.35.0`.

### Added

- Running dap-bpa from the prebuilt CLI Docker image that ships with the release
  (`docker load`), and how it differs from an image you build yourself
- MCP troubleshooting for the new portal, token and organization `401` errors

### Changed

- `blueprint lint` exits `1` when it reports errors: the workshop, CLI reference,
  container, CI/CD and example scripts now say so and still print findings in CI
- MCP clients send the token as `Authorization: Bearer <token>`, and
  `dap-bpa mint-token` no longer needs `--audience`
- The MCP tool lists include the drift and diagnostics tools; the agent server's
  license check is gone
- Version references and the feedback form now list v0.35.0

## v1.1.2 - 2026-12-23

### Added

- Link to the Dell Automation Platform video demo playlist at the top of the README and the site home page

## v1.0.69 to v1.1.1 - 2026-12-10

Checked against `dap-bpa v0.34.0`: every command and flag against its
`--help`, example blueprints against `lint` and `validate-all`.

### Added

- Plugin documentation (`5.plugins/`) for 9 Dell Automation Platform plugins:
  Ansible, Fabric, Utilities, Kubernetes, vSphere, Helm, Terraform, Entrust
  Certificate, and Infoblox DDI. Each has inputs, operations and outputs
  pages, use cases with diagrams, and troubleshooting, checked against the
  plugin's release tag
- A Plugins SDK (Python 3.13) guide
- Plugin Documentation links in the site sidebar, the home page and the README

### Removed

- Sections 028 (skill benchmark program) and 029 (analytics dashboard): the
  commands and outputs they described are not in the CLI

### Changed

- Section 024 is now GCP blueprint authoring with the real `gcp-plugin` types,
  025 is running dap-bpa in a container you build, and 027 covers only
  `questions ask` and `questions update`
- Windsurf is no longer a setup target; skill names, `setup-ide` targets and
  the setup wizard steps match the CLI
- The workshop, examples and demos use real commands, flags, statuses and
  output (`secrets create --value-from-stdin`, `deployment-updates initiate`,
  `deployments delete`, `uninstall`, `executions wait`)
- CI examples check `errorsFound` instead of the lint exit code, which is 0
  even when lint reports errors
- Secret types in the catalog specs are the real ones (`k8s`, `aws`, `azure`)

## v1.0.67 to v1.0.68 - 2026-12-02

Checked against `dap-bpa v0.34.0`.

### Added

- ISG Boot Terms: how to read and accept them (`dap-bpa legal`,
  `legal --accept`, `TERMS_VERSION_ACCEPT` for CI), in installation, the CLI
  reference, and the skills sections
- Deployment drift: `orchestrator deployments drift` and `remediate-drift`
  in the CLI reference, monitoring, and the drift-detection example
- Plugin catalog commands: `knowledge sync`, `knowledge plugins
  add-from-orchestrator`, and `diagnostics plugin-sync`
- Credential helper (`credentialProcess`), client secrets in the OS keychain,
  and `dap-bpa logout`
- `mint-token --headers` and Claude Code `headersHelper`, so an MCP client
  fetches fresh gateway headers itself
- The `X-Terms-Version-Accept` header in every MCP example, config file, and
  smoke test
- The on-prem MCP bundle commands (`dap-bpa mcp init|upgrade|rotate|reset|diagnostics`)
- Plugin lint rules (`BP-RULE-PLUGIN-RM002` to `RM007`, `RM010`, and
  `BP-RULE-SEC-HARDCODED-SECRET`) and `lint --autofix`, with real output in
  the linting example
- Links to the public repository and the documentation site from the README
  and the site home page
- A GitHub Star button on the site home page

### Changed

- Bundled agent skills refreshed to `dap-bpa v0.34.0`
- Knowledge base folders renamed: `knowledge/plugins/` is now
  `knowledge/plugin-reference/`, and `knowledge/docs/` is now
  `knowledge/guides/`
- Pattern MCP tools are documented as local-only; the hosted server no longer
  offers them
- Version strings, installer file names, and the feedback form's version list
  updated to v0.34.0

### Fixed

- Section 013 (BPA CLI Commands): removed commands that don't exist
  (`knowledge patterns status`, `blueprint generate`, `gcp ...`,
  `dashboard ...`, `lint --repair`, and others) and rewrote the practical
  workflows with real commands; corrected `patterns feedback`,
  `questions update`, and `list-node-types` syntax
- Section 023 and demo script 010 no longer use `knowledge patterns status`
- Installation: the expected `verify-install.sh` output matches the shipped
  script; binary names `bpa` corrected to `dap-bpa`
- The linting example's CI install step named the binary `bpa`
- Removed the retired `blueprint-risk-fix` skill and the pages that pointed
  to it; fixing risk findings now uses each finding's remediation steps, your
  agent, and `lint --autofix`

## v1.0.63 to v1.0.66 - 2026-11-30

### Added

- Sample demo script 011 and sample spec `003-ddpc-nginx-demo-spec`: go from a
  written spec to a deployed, verified, and cleanly removed Nginx service,
  with expected outputs for each step
- Sample demo script 012: a multi-node Kubernetes HA cluster on vSphere
  (kubeadm, Ansible), plus an index of the demo scripts
- Blueprint Assist agent skills in `.agents/skills/`

### Changed

- Section 013 (BPA CLI Commands): the `dap-bpa wiki` commands match v0.33.1,
  including `wiki read <path>` and the maintainer-only `wiki synthesize`
  options, which always write
- The blueprint constitution template names the project-level `.agents/rules/`
  folder
- Removed internal references from the public README and section pages

## v1.0.62 - 2026-11-11

### Changed

- Section 016 (Tunnel Connections): the browser flow is now Flow 1, first in
  the chart and the list; the dap-bpa CLI flows follow as Flows 2 to 7

## v1.0.61 - 2026-11-10

### Changed

- Section 016 (Tunnel Connections): reaching the portal through the hosts
  file now forwards local port 443, which the portal sign-in redirect needs,
  with the PowerShell command to add the entry and a setup for two or more
  labs at once

## v1.0.60 - 2026-11-10

### Added

- Section 016 (Tunnel Connections): architecture diagrams for every tunnel
  flow, with a chart for choosing the right one

### Changed

- Mermaid diagrams on the site no longer cut off label text
- Sample demo script: the non-consolidated spec is offered as an option for
  building the blueprint

## v1.0.59 - 2026-11-09

### Changed

- Section 016 (Tunnel Connections): browser access through the jump host now
  uses the SSH key and a separate Edge or Chrome profile, with a check that
  the tunnel is listening and a fix for lab names that do not resolve

## v1.0.58 - 2026-11-09

### Changed

- Section 016 (Tunnel Connections): key-based sign-in for Windows jump hosts,
  how to reach a portal that is only available through the jump host, a
  two-lab walkthrough, and more troubleshooting
- Corrected the `insecure` profile setting in Section 016 and `SECURITY.md`:
  dap-bpa treats it the same as `--trust-all`
- Replaced lab-specific names in the WindowsVM sample spec with placeholders

### Added

- `4.examples/tunnel-portal-proxy/`: a small local proxy for portal sign-in
  through a jump host when you cannot edit the hosts file

## v1.0.57 - 2026-11-09

### Changed

- Content refreshed for dap-bpa v0.33.0 and v0.33.1: native SSH tunnels to
  lab orchestrators, corporate proxy support, environment-variable credentials,
  safer bulk operations, new deployment, execution, plugin, and secret options,
  new exit codes, renamed MCP tools, batch Day-2 scans, the blueprint
  operations REST API and SDKs, CI/CD lifecycle automation, `--strict-naming`
  for pattern validation, skill lineage in `verify-skills`, and the TLS fixes
  for self-signed portals
- Section 016 (Tunnel Connections) now leads with the built-in
  `dap-bpa orchestrator tunnel` commands
- Section 020 (Dell Automation Studio Catalog) matches the current catalog:
  43 offers, including 19 Studio offers, with new AI, private cloud, and edge
  offers added and retired ones removed

### Fixed

- Removed commands and flags that do not exist in dap-bpa from Sections 004,
  005, 013, 016, and 026
- Corrected binary paths and IDE targets in the installation guides

## v1.0.56 - 2026-11-06

### Added

- Spec 101 starter (`4.examples/sample-specs/001-spec-plan-blueprint/`): a
  README and a `spec.md` template for first-time spec authors

### Changed

- The WindowsVM vSphere worked example moved to
  `4.examples/sample-specs/002-spec-plan-blueprint/`
- The WindowsVM example spec now records two issues found when uploading to an
  orchestrator: script-backed helper nodes need a custom node type, and input
  constraints must use the nested list form

## v1.0.53 to v1.0.55 - 2026-10-29

### Added

- Spec Kit templates for DAP blueprints (`3.resources/spec-kit/`): spec, tasks,
  and test-results templates with acceptance scenarios and a test plan
- Starter `.yamllint` and `.riskignore` files (`3.resources/blueprint-config/`)
- Test plans and acceptance scenarios for the sample spec and all catalog
  template specs

### Changed

- Constitution template 2.5.0: new Testing & Acceptance section; every
  requirement maps to an acceptance criterion and a recorded test
- Spec Kit deck: new testing slides
- Specs build each blueprint in a named folder under `target-build-folder` and
  finish by generating the Blueprint Visualizer

## v1.0.50 to v1.0.52 - 2026-10-26 to 2026-10-27

### Changed

- Constitution template 2.0.0 through 2.4.0: aligned with dap-bpa lint rules
  and visualizer risk findings; added target environment selection,
  composition, object types, custom workflows, and transport security guidance
- Training content aligned with `blueprint-rules.md` v1.4: corrected rule IDs
  and descriptions

### Fixed

- Lint and `validate-all` examples now show real dap-bpa output
- CI examples check reported findings instead of exit codes
- Blueprint changelog file name corrected to `CHANGELOG.md`
- Secret examples use `{ get_secret: { get_input: ... } }`

## v1.0.49 - 2026-10-22

### Added

- Podman installation steps (Windows, Linux, and WSL) and a PowerShell smoke
  test for the local agent MCP server

### Changed

- Training content licensed under CC BY 4.0 (see [`LICENSE`](LICENSE))

### Fixed

- Broken links in the published site

## v1.0.48 - 2026-10-14

### Added

- MCP demo configuration, presentation, and example

### Changed

- Content refreshed for dap-bpa v0.32.0: CLI parity commands, destructive
  operation confirmation, secret handling, and the standalone agent MCP server

## v1.0.43 to v1.0.47 - 2026-09-03 to 2026-09-17

### Added

- Sections 024-029: GCP agent generation, Docker sandbox images, MCP token
  management, Question Engine, Skill Benchmark Program, and Analytics Dashboard

### Changed

- Content refreshed for dap-bpa v0.30.1 and v0.31.0
- Learner feedback form improvements

## v1.0.34 to v1.0.42 - 2026-08-15 to 2026-08-25

### Added

- Section 023: Customer Pattern Learning

### Changed

- Content refreshed for dap-bpa v0.29.3
- Learner feedback form improvements
- Sample demo and spec file names zero-padded to three digits

## v1.0.26 to v1.0.33 - 2026-07-25 to 2026-08-12

### Added

- Section 022: Licensing Model
- Dell Automation Studio Basic Test Plan
- Catalog links and Blueprint Visualizer environment variables

### Changed

- NativeEdge references renamed to Dell Distributed Private Cloud
- CLI security flag and IDE support details updated

## v1.0.19 to v1.0.25 - 2026-07-15 to 2026-07-20

### Changed

- Content refreshed for dap-bpa v0.28.0, v0.28.1, and v0.28.2, including the
  React-based Blueprint Visualizer and its Risk Analysis panel
- Sample demo scripts updated

### Fixed

- Skill catalog and MCP server documentation corrections

## v1.0.1 to v1.0.18 - 2026-07-08 to 2026-07-14

### Added

- GitHub Pages site with sidebar navigation
- Section 021: Blueprint Visualizer
- Sample demo scripts

### Changed

- README, disclaimer, and learner assessment updates

## v1.0.0 - 2026-07-08

- First public release of the Blueprint Assist training content
