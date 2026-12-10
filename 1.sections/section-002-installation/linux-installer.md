# Linux Installer Guide

## Overview

Blueprint Assist is installed on Linux as a standalone binary via an install script from the distribution package. This applies equally to native Linux and to WSL (Windows Subsystem for Linux) - see [`installation-prerequisites.md`](installation-prerequisites.md) for WSL setup if you're running Linux under Windows.

> **Note**: Obtain the `dap-bpa` Linux distribution package from [Dell Automation Studio](https://automation.dell.com/catalog). The package is a zip archive named for the platform and version (e.g. `bpa-linux-x64-vX.X.X.zip`).

## Fresh Install

```bash
# 1. Download the package for your platform from the release
# 2. Extract the zip (use the actual package filename from the release)

unzip <bpa-linux-package>.zip
cd <bpa-linux-package>

# 3. Run the installer
./install.sh

# 4. Follow prompts - installer copies binary to:
#    - /usr/local/bin/dap-bpa (if sudo available)
#    - ~/.local/bin/dap-bpa (if sudo not available)

# 5. Run setup

dap-bpa setup
dap-bpa setup-ide devin
```

> **Reinstalling and release notes** (v0.33.0+): `./install.sh --force` reinstalls even when the same version is already installed. Every install and upgrade copies the release notes for that version to `~/.blueprint-assist/RELEASE_NOTES.md`; run `dap-bpa release-notes` to read them (works offline). `install.sh` now checks the exit status of its IDE skill sync, so a failed sync is no longer reported as "Setup complete!".

### What Gets Installed

- **Binary**: `/usr/local/bin/dap-bpa` (system-wide, if sudo available) or `~/.local/bin/dap-bpa` (user-specific, if not)
- **Knowledge base, skill sources, and script library**: staged under `~/.blueprint-assist/` (`knowledge/`, `skills/`, `library/`)
- **Terms** (v0.34.0+): the package's `TERMS.txt` (the ISG Boot Terms) is copied to `~/.blueprint-assist/TERMS.txt`. Read them with `dap-bpa legal`; dap-bpa asks you to accept them on first interactive use (see [Step 4 in Section 2](content.md#step-4-accept-the-isg-boot-terms-v0340))
- **Configuration**: `~/.blueprint-assist/config.json` (created when you run `dap-bpa setup`)
- **Skills**: `dap-bpa setup-ide <ide>` installs these into the directory your IDE's agent loads skills from (see Section 2 for the per-IDE locations)

## Verification

```bash
cd /path/to/bpa-linux-x64-vX.X.X
./verify-install.sh
```

Expected output:

```text
━━━ 1. Locating dap-bpa CLI ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✓ Found ./bin/dap-bpa (dist package binary)
  ✓ dap-bpa version: Blueprint Assist CLI v0.34.0+20261201XXXXXX

━━━ 2. Checking configuration ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ⚠ Config directory not found: /home/<user>/.blueprint-assist
  ℹ Run 'dap-bpa setup' to initialize configuration
  ⚠ Config file not found: /home/<user>/.blueprint-assist/config.json
  ℹ Run 'dap-bpa setup' to configure DAP credentials

━━━ 3. Checking skills ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ⚠ No IDE skills installed
  ℹ Run 'dap-bpa setup-ide windsurf' or 'dap-bpa setup-ide vscode-copilot' to install

━━━ Summary ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  PASS: 2   FAIL: 0   WARN: 3

  ⚠ Installation check completed with warnings
  dap-bpa is installed but not fully configured.
```

This is the output on a machine where `dap-bpa setup` and `setup-ide` haven't run yet (a banner comes first). The warnings are expected at this point. Any `✗` line, or `Installation check FAILED`, means the binary is missing or doesn't run. After `dap-bpa setup`, re-running the script shows the config checks as `✓`. The script only looks for skills in the Windsurf, Cursor, and Claude Code personal folders, so project installs (Devin, Codex, `.agents/`) still show the skills warning. Its hint to run `setup-ide windsurf` or `vscode-copilot` is out of date: use `dap-bpa setup-ide <ide>` with a target from Section 2.

Confirm the binary is on your PATH:

```bash
which dap-bpa
dap-bpa --version
```

> **v0.31.0 breaking change**: The `bpa` command alias is removed - only `dap-bpa` ships. Update any scripts or PATH aliases that reference `bpa` to use `dap-bpa` instead.

## Configuration

```bash
# Grant permission and view JSON config

sudo chown $USER ~/.blueprint-assist/config.json
sudo cat ~/.blueprint-assist/config.json

# Test connection to orchestrator and get blueprints list

# (--trust-all, available from v0.26.0, accepts self-signed certificates
# in development environments; on older versions use
# NODE_TLS_REJECT_UNAUTHORIZED=0 instead)

dap-bpa orchestrator blueprints list --trust-all
```

## IDE Integration (Optional)

To integrate dap-bpa with your IDE (Claude Code, VS Code, Devin, Cursor, etc.):

```bash
dap-bpa setup-ide devin
# or
dap-bpa setup-ide claude-code
# or
dap-bpa setup-ide vscode
# or
dap-bpa setup-ide cursor
# or
dap-bpa setup-ide jetbrains
# or
dap-bpa setup-ide antigravity
# or
dap-bpa setup-ide cline
# or
dap-bpa setup-ide codex
```

Run it from your project folder. It installs the dap-bpa skills and rules into the project, in the directory each agent loads from:

- **Devin, Cursor, Codex, Antigravity**: `.agents/skills/` and `.agents/rules/`
- **Claude Code, VS Code, JetBrains IDEs**: `.claude/skills/` and `.claude/rules/` (VS Code and JetBrains through the Claude Code extension)
- **Cline**: `.cline/skills/` and `.cline/rules/`

> **Note**: The `windsurf` IDE target is replaced by `devin` in v0.31.0. Existing Windsurf installs are still synced by `upgrade` and scanned by `verify-skills`.

## Extensibility Options

For enhanced agentic AI code assistance, you can install the Devin CLI on Linux (including WSL).

### Devin CLI Setup

```bash
# Install Devin
curl -fsSL https://cli.devin.ai/install.sh | bash

# Restart your shell or source your profile so the PATH update takes effect
source ~/.bashrc

# Confirm devin is installed
~/.local/bin/devin --version
```

After installing, configure Devin to work with dap-bpa for error-fixing assistance:

```bash
dap-bpa setup
```

When prompted during the Diagnostician step, select Devin as your diagnostician option.

## Linux-Specific Notes

- dap-bpa runs as a native Linux executable
- Uses Unix-style paths (forward slashes)
- Configuration files are stored in `~/.blueprint-assist/` and use JSON format
- No special Linux dependencies beyond the binary itself
- On WSL, dap-bpa operations should be run from the Linux side of the mount point for best performance and compatibility - see [`installation-prerequisites.md`](installation-prerequisites.md) for details on connecting your IDE to WSL

## Troubleshooting

### Permission Issues

If `./install.sh` fails with a permission error:

```bash
chmod +x install.sh
./install.sh
```

If sudo is unavailable, the installer falls back to `~/.local/bin/dap-bpa` - make sure `~/.local/bin` is on your PATH:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### PATH Issues

If `dap-bpa` is not recognized after installation:

```bash
# Confirm where the binary was installed
which dap-bpa

# Add the appropriate directory to your PATH if needed
echo 'export PATH="/usr/local/bin:$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### Config File Permission Issues

If `dap-bpa setup` was run with sudo (or the config file is otherwise owned by root), reclaim ownership:

```bash
sudo chown $USER ~/.blueprint-assist/config.json
```

### CA Certificate Issues

If dap-bpa cannot reach your orchestrator due to certificate errors, ensure CA certificates are installed - see the [CA Certificates Setup](installation-prerequisites.md#1-ca-certificates-setup) section of `installation-prerequisites.md`.

## Uninstallation

```bash
# Remove the binary
sudo rm /usr/local/bin/dap-bpa
# or, if installed without sudo:
rm ~/.local/bin/dap-bpa

# Optionally remove the configuration and staged knowledge base
rm -rf ~/.blueprint-assist
```

## Next Steps

After successful installation:

1. Run `dap-bpa setup` to configure orchestrator credentials
2. Run `dap-bpa setup-ide <ide>` to install IDE skills
3. Run `dap-bpa status` to verify connection
4. See [Section 3: Orchestration Service Authentication](../section-003-orchestration-service-auth/content.md) for authentication details
