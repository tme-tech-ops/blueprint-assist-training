# Section 002: Installation and Setup

> **Note**: The `installation-prerequisites.md` reference in this section covers environment setup (CA certificates, WSL, DNS) for those starting from scratch. This section focuses on the dap-bpa installation process, configuration, and IDE integration steps that apply once your environment is ready.

## Prerequisites and Requirements

### System Requirements

- **Operating System**: Windows 10/11, macOS 10.15+, or Linux (Ubuntu 20.04+)
- **Memory**: Minimum 8GB RAM (16GB recommended)
- **Storage**: 10GB free disk space
- **Network**: Internet connection for initial setup and skill queries

### Account Requirements

- Access to the Blueprint Assist distribution package (dap-bpa itself runs locally; no service account is required for authoring and validation)
- Appropriate permissions for target deployment platforms (on-premise data center, etc.)
- Access to your blueprint source repositories (if applicable)
- For the Monitor Diagnostician feature (`dap-bpa monitor` auto-repair, optional): one of four adapters configured via `dap-bpa setup` - **AWS Bedrock**, **OpenAI**, **Claude Code** (uses the `claude` CLI on your machine), or **Devin** (uses the `devin` CLI). Bedrock and OpenAI require provider credentials; the CLI adapters use the agent already installed on your workstation.

### Software Dependencies

- Git client for repository operations
- PowerShell (Windows) or Bash/Linux shell
- Python 3.8+ (for certain skill operations)
- Docker (optional, for container-based deployments)

### IDE and Agent Support

dap-bpa is **agent-agnostic**: it ships the skills and the `dap-bpa` command, and you bring whatever IDE/agent your team prefers. As of build v0.34.0, `dap-bpa setup-ide` installs the dap-bpa skills and rules into any of these targets: **Devin**, **Claude Code**, **Cursor**, **JetBrains IDEs** (Claude Code extension), **VS Code** (Claude Code extension), **Antigravity**, **Cline**, and **Codex**. Two of these targets cover more than one agent:

- **`antigravity`** also covers **Gemini CLI** and **Goose** - they load from the same directory.
- **Devin** and **Codex** install to `.agents/skills/` + `.agents/rules/`.

> **v0.31.0 breaking change**: The `windsurf` IDE target is replaced by `devin`. The `bpa` command alias is removed - only `dap-bpa` ships.

See [IDE Integration (`dap-bpa setup-ide`)](#ide-integration-dap-bpa-setup-ide) below for the full support matrix, config paths, and flags.

Windsurf can be obtained from <https://windsurf.com/> or the company portal.
Devin can be obtained from <https://cli.devin.ai/docs>

**General steps:**

- When installing either Windsurf or Devin, it will prompt for an SSO key on first launch
- Install Windsurf before Devin
- SSO key: `dell`

> **Note:** For a detailed comparison between Devin and Windsurf Cascade, see [Section 17: Model and Architecture Decisions](../section-017-model-architecture-decisions/content.md).

### Installing Devin

#### Windows

#### Option 1: One-liner (quickest)

```powershell
irm https://static.devin.ai/cli/setup.ps1 | iex
```

#### Option 2: Two-step process

```powershell
# Set execution policy if needed
Set-ExecutionPolicy -ExecutionPolicy unrestricted

# Download the setup file
irm https://static.devin.ai/cli/setup.ps1 -outfile setup.ps1

# Run the setup file
.\setup.ps1
```

**Post-installation steps (both options):**

```powershell
# Confirm devin is installed
C:\Users\<YourUsername>\AppData\Local\devin\

# Set the path
setx PATH "%PATH%;%LOCALAPPDATA%\devin\cli\bin"

# Open a new PowerShell session and start using Devin

# Install the dap-bpa skills from your project folder (after installing dap-bpa, Step 2 below)
dap-bpa setup-ide devin
```

#### macOS/Linux/WSL-linux

```bash
# Install Devin
curl -fsSL https://cli.devin.ai/install.sh | bash

# Steps
# 1. Choose: Log in with Windsurf for Enterprise
# 2. Choose: Paste a Windsurf token manually
# 3. Copy the entire URL that appears and paste it into your browser
# 4. Copy the token below to your clipboard and paste into the WSL Devin window prompt
# 5. Restart your shell or run: source /home/<your-username>/.bashrc. Then run devin to get started.

# Confirm devin is installed
~/.local/bin/devin --version
```

## Installation Process

### Step 1: Obtain Blueprint Assist

1. Obtain the Blueprint Assist installer from [Dell Automation Studio](https://automation.dell.com/catalog)
2. Verify the checksum for security
3. Extract the installation package to a local directory

### Step 2: Install Blueprint Assist

#### Windows (Install)

> For detailed Windows installation instructions including the NSIS installer (recommended), see [`windows-installer.md`](windows-installer.md).

#### Option 1: NSIS Installer (Recommended)

```powershell
# Download bpa-win-x64-*-setup.exe from GitHub releases
# Run the installer
.\bpa-win-x64-*-setup.exe
```

#### Option 2: PowerShell Script

```powershell
# Run the installer
$zip = Get-ChildItem bpa-win-x64-v0.*-*.zip | Select-Object -First 1
Expand-Archive $zip.Name -DestinationPath bpa
cd bpa; .\install.ps1
```

> **Windows PowerShell 5.1** (v0.34.0+): `install.ps1` runs on Windows PowerShell 5.1 as well as PowerShell 7. Earlier builds failed to parse on 5.1, per the v0.34.0 release notes.

#### macOS/Linux

> For detailed Linux installation instructions, see [`linux-installer.md`](linux-installer.md). For detailed macOS installation instructions, see [`mac-installer.md`](mac-installer.md).

```bash
# Make installer executable
chmod +x install.sh

# Run installer
./install.sh
```

> **Reinstalling and release notes** (v0.33.0+): `./install.sh --force` reinstalls even when the same version is already installed. Every install and upgrade copies the release notes for that version to `~/.blueprint-assist/RELEASE_NOTES.md`; run `dap-bpa release-notes` to read them (works offline). `install.sh` now checks the exit status of its IDE skill sync, so a failed sync is no longer reported as "Setup complete!".

### Step 3: Verify Installation

```bash
# Check Blueprint Assist version
dap-bpa --version

# Verify installation
dap-bpa --help
```

### Step 4: Accept the ISG Boot Terms (v0.34.0+)

Every dap-bpa package ships the ISG Boot Terms as `TERMS.txt`, and the installer keeps a copy at `~/.blueprint-assist/TERMS.txt`. The same text is built into the binary, so you can read it offline:

```bash
# Print the terms (the last line shows the terms version)
dap-bpa legal

# The same as JSON: { text, version, date }
dap-bpa legal --json
```

The first time you run dap-bpa in an interactive terminal, it asks you to accept the terms, and it checks for your acceptance on every run after that. `dap-bpa --version` prints a reminder (`Terms: run 'dap-bpa legal' to read the ISG Boot Terms.`).

Where there is no terminal to answer the question, accept the terms before other commands:

- **CI, scripts, and tools that start dap-bpa for you** (for example an IDE agent or the MCP server): run `dap-bpa legal --accept` once. It records your acceptance in `~/.blueprint-assist/config.json` without a prompt.
- **Read-only containers and CI runners**: set `TERMS_VERSION_ACCEPT` to the terms version that `dap-bpa legal` prints (for example `TERMS_VERSION_ACCEPT=revision-18-March-2025`). It accepts the terms for that run only and writes nothing to disk.

> **Accepting is your decision.** The dap-bpa skills tell the agent to stop and ask you when the terms are not accepted. The agent does not run `dap-bpa legal --accept` or set `TERMS_VERSION_ACCEPT` unless you tell it that you accept the terms.

When the terms change in a later release, `dap-bpa upgrade` refreshes `~/.blueprint-assist/TERMS.txt`.

## Configuration and Authentication

### Initial Configuration

Run `dap-bpa setup`. The wizard works through these sections:

1. **Running Diagnostics** - checks the installation
2. **User Configuration** - portal and orchestrator domains, org ID, client ID and secret, an optional CA certificate, and the profile name
3. **Knowledge Base Configuration** - the knowledge base and blueprint examples path
4. **Diagnostician (Auto-fix)** - the optional `dap-bpa monitor` adapter (see [LLM Setup](#llm-setup-optional-for-monitor-diagnostician))
5. **Usage Level Summary** and **Available Commands** - what you can do with the configuration you entered

IDE skills are not part of `setup`; install them with `dap-bpa setup-ide <target>`.

### Configuration Directories

dap-bpa uses two separate configuration locations:

- **`~/.blueprint-assist/`** - BPA's own home: `config.json` (orchestrator profiles and settings, written by `dap-bpa setup`), `TERMS.txt`, `RELEASE_NOTES.md`, plus the staged knowledge base, skill sources, and script library laid down by the installer. See Section 3 for the config file format and profile examples.

> **Knowledge base layout** (v0.34.0+): `knowledge/plugins/` is renamed `knowledge/plugin-reference/` (generated node type reference) and `knowledge/docs/` is renamed `knowledge/guides/` (written usage advice). On a machine upgraded from an earlier release, the old folders can stay next to the new ones; the new package only ships `plugin-reference/` and `guides/`. The tools still read the old layout and print a one-time deprecation warning. Update any scripts or `KNOWLEDGE_BASE_PATH` setups that point at the old folder names.
- **Your agent's own directory** - whichever IDE or agent you use keeps its own configuration in its own location (for example `~/.claude/` for Claude Code, `~/.devin/` for Devin). `dap-bpa setup-ide` installs the dap-bpa skills and rules into your project instead: `.claude/` for Claude Code, JetBrains and VS Code, `.agents/` for Devin, Cursor, Codex and Antigravity, `.cline/` for Cline (see the [table below](#ide-integration-dap-bpa-setup-ide)).

This split reflects a key design point: **dap-bpa is agent-agnostic**. It provides the skills and the `dap-bpa` command; you bring whatever IDE/TUI and LLM your team prefers. Within Dell, training is typically delivered with Devin, but nothing mandates it - the same skills work in any supported agent.

```bash
# dap-bpa config (orchestrator profiles)
~/.blueprint-assist/config.json

# Agent config - examples, depending on your chosen agent
~/.claude/      # Claude Code
~/.devin/       # Devin
```

**Devin users migrating from versions before v0.22.0** (the Devin CLI renamed its config directory from `.cognition/` to `.devin/`):

```bash
mv ~/.cognition ~/.devin
mv .cognition .devin   # in project directories (if present)
```

### IDE Integration (`dap-bpa setup-ide`)

Install dap-bpa skills into a supported IDE so agents can call them natively:

```bash
# Install skills for Devin
dap-bpa setup-ide devin

# Install skills for Claude Code
dap-bpa setup-ide claude-code
```

**Supported targets (as of build v0.34.0+20261201173431):**

`setup-ide` writes the dap-bpa skills and rules into the directory each agent loads from - it does not modify the agent itself. The agent then discovers the skills automatically.

| `setup-ide <target>` | Agent(s) it serves | Skills path | Rules path | Notes |
| -------------------- | ------------------ | ----------- | ---------- | ----- |
| `devin` | Devin | `.agents/skills/` | `.agents/rules/` | Project scope; replaced `windsurf` in v0.31.0 |
| `claude-code` | Claude Code | `.claude/skills/` | `.claude/rules/` | `--scope project\|personal\|both` is deprecated; use `--to` / `--rules-to` |
| `cursor` | Cursor | `.agents/skills/` | `.agents/rules/` | Project scope |
| `jetbrains` | JetBrains IDEs | `.claude/skills/` | `.claude/rules/` | Via the Claude Code extension; project scope |
| `vscode` | VS Code | `.claude/skills/` | `.claude/rules/` | Via the Claude Code extension; project scope |
| `codex` | Codex | `.agents/skills/` | `.agents/rules/` | Project scope |
| `antigravity` | Antigravity, Gemini CLI, Goose | `.agents/skills/` | `.agents/rules/` | One target, three agents; project scope |
| `cline` | Cline | `.cline/skills/` | `.cline/rules/` | Project scope; added v0.28.1 |

**Useful flags:**

- `--scope project|personal|both` - for `claude-code`, choose whether skills install into the project (`.claude/`), your personal home (`~/.claude/`), or both. Defaults to project. Deprecated; use `--to` / `--rules-to` instead.
- `--dry-run` - preview exactly what `setup-ide` would write, without changing anything.
- `--to <dir>` / `--rules-to <dir>` - install skills to `<dir>/skills/` and rules to `<dir>/rules/` (or a separate rules directory), skipping the wizard.
- `--isv` - include the `isv-blueprints` skill, which is excluded by default. As of v0.33.0, once it is installed it is kept in sync on later runs without `--isv`.

As of v0.33.0, an unknown target (for example the retired `windsurf`) exits with code 2 instead of printing usage and exiting 0. `setup-ide` also reports skill directories that are no longer shipped; on an interactive terminal it offers to remove retired Dell skills (never under `--yes`), and it leaves unrecognized directories alone because they may be your own content.

> **Keep skills current:** skills are bundled with the dap-bpa binary and update when it does. After a `dap-bpa upgrade`, re-run `dap-bpa setup-ide <target>` to push the refreshed skills into your agent (see [Section 4: Skills Overview](../section-004-skills-overview/content.md)).

For the authoritative, per-release target list and every `setup-ide` flag, see [Section 13: dap-bpa CLI Command Reference](../section-013-bpa-cli-commands/content.md).

### LLM Setup (Optional, for Monitor Diagnostician)

The `dap-bpa monitor` command can auto-repair failing blueprints using an LLM. Configure the adapter once:

```bash
# Interactive wizard - choose Bedrock (AWS), OpenAI, Claude Code, or Devin
dap-bpa setup
```

The adapter choice (and any provider credentials) is stored in the `diagnostician` block of `~/.blueprint-assist/config.json`, where the monitor daemon reads it during monitor runs. The Claude Code and Devin adapters need no credentials of their own - they drive the respective CLI already installed on your machine.

#### Recommended Models

dap-bpa interacts with AI models in two distinct ways. Choose the right model for each context:

**1. Monitor Diagnostician** - configured via `dap-bpa setup`, used only for `dap-bpa monitor` auto-repair. The tables below apply to the **Bedrock** and **OpenAI** adapters; the **Claude Code** and **Devin** adapters use whatever model the respective CLI is configured with:

> **Note**: Model availability evolves with each dap-bpa release and with your LLM provider. The `dap-bpa setup` wizard shows the options supported by your installed version.

| Provider | Default the wizard offers | Notes |
| -------- | ------------------------- | ----- |
| **AWS Bedrock** | `eu.anthropic.claude-sonnet-4-5-20250929-v1:0` | Suggested at the "Bedrock model ID" prompt; any Bedrock model ID your account can use is accepted. Without a model in `config.json`, `BEDROCK_MODEL_NAME` is used |
| **OpenAI** | `gpt-4o` | Used when neither `config.json` nor `OPENAI_MODEL` names a model |

**2. IDE AI Agent** - configured within your IDE, drives blueprint authoring, reasoning, and analysis. dap-bpa does not choose this model; the agent uses whatever model your IDE is configured with:

| IDE | Skills installed with | Notes |
| --- | --------------------- | ----- |
| **Claude Code** | `dap-bpa setup-ide claude-code` | Also serves JetBrains and VS Code through the Claude Code extension |
| **Devin** | `dap-bpa setup-ide devin` | Project scope (`.agents/`) |

Windsurf is not a `setup-ide` target.

### Authentication Setup

**Orchestrator Authentication:**

```bash
# Configure the on-premises DAP / Dell Distributed Private Cloud orchestrator connection
# (interactive wizard: orchestrator URL, tenant, credentials)
dap-bpa setup

# Verify the connection
dap-bpa status
```

See Section 3: Orchestration Service Authentication for configuration-file details, multiple orchestrator profiles, and CI/CD options.

### Repository Access Configuration

- Configure Git credentials for blueprint repositories
- Set up SSH keys or personal access tokens
- Add repository URLs to Blueprint Assist configuration

## Verification Steps

### Test Basic Functionality

```bash
# Check Blueprint Assist version
dap-bpa --version

# Review the help options
dap-bpa --help

# Query the local knowledge base (works offline, no orchestrator needed)
dap-bpa knowledge blueprints find vm

# List supported secret types from the knowledge base
dap-bpa knowledge secret-type list
```

### Validate Environment

```bash
# Check setup status and orchestrator connectivity (if configured)
dap-bpa status
```

### Sample Blueprint Test

Lint a blueprint to verify the validation toolchain end to end. Download any blueprint from [automation.dell.com/catalog](https://automation.dell.com/catalog), then run:

```bash
dap-bpa blueprint lint --file path/to/your/blueprint.yaml
```

A text report (one `⚠️  Line N: [rule-id] message` line per finding, then an `N error(s), M warning(s)` total) confirms the binary, knowledge base, and lint rules are all installed and working. Add `--json` for a machine-readable report. The report may include findings against the blueprint; reading them is a useful first look at what the linter checks.

## Troubleshooting Common Issues

### Installation Failures

- **Issue**: Permission denied during installation
  - **Solution**: Run installer with elevated/admin privileges
- **Issue**: Dependency conflicts
  - **Solution**: Check system requirements and update conflicting packages
- **Issue**: Commands stop with a message about the ISG Boot Terms (v0.34.0+), for example in CI or when an IDE agent runs dap-bpa
  - **Solution**: Read the terms with `dap-bpa legal`, then run `dap-bpa legal --accept` once, or set `TERMS_VERSION_ACCEPT` to the printed terms version for read-only runners (see [Step 4](#step-4-accept-the-isg-boot-terms-v0340))

### Authentication Issues

- **Issue**: Invalid orchestrator credentials
  - **Solution**: Re-run `dap-bpa setup` to update credentials, then verify with `dap-bpa status`
- **Issue**: Token expiration
  - **Solution**: Re-run `dap-bpa setup`; tokens are refreshed when credentials are reconfigured

### Network Issues

- **Issue**: Cannot reach DAP orchestrator
  - **Solution**: Verify orchestrator URL and credentials via `dap-bpa setup`, then confirm connectivity with `dap-bpa status`. Note: dap-bpa skills run locally - no remote dap-bpa service connection is required for authoring and validation
- **Issue**: Repository access denied
  - **Solution**: Verify repository permissions and authentication tokens

## Reference

- Training repo prerequisite guide: `installation-prerequisites.md` (in this section)
- Windows installer guide: `windows-installer.md` (in this section)
- Linux installer guide: `linux-installer.md` (in this section)
- macOS installer guide: `mac-installer.md` (in this section)
- SSH passthrough setup: `ssh-passthrough-setup.md` (in this section)

## Next Steps

With dap-bpa installed and configured, proceed to the following sections to get productive:

1. **Section 3: Orchestration Service Authentication** - configure DAP/Dell Distributed Private Cloud profiles for your environments
2. **Section 4: Skills Overview** - understand the skills-based architecture
3. **Section 7: Building Blueprints** - start creating blueprints with AI assistance
4. **Section 13: dap-bpa CLI Command Reference** - bookmark for day-to-day command usage
