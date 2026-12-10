# Section 026: MCP Token Management

> **Audience: DevOps engineers, platform architects, and infrastructure automation
> teams.** This section covers minting, managing, and validating tokens for secure
> MCP Gateway communication. New in v0.31.0+.

---

## Overview

MCP Token Management provides secure, short-lived token generation for Blueprint
Assist integrations. `dap-bpa mint-token` mints a customer token for the
Blueprint Assist MCP Gateway (`scope=internal:exchangeable` plus the MCP server's
audience). MCP clients send it to the gateway as the `x-dap-customer-token`
header. It is not an orchestrator REST API token: to act on the orchestrator
from a script or pipeline, use `dap-bpa install` and the `dap-bpa orchestrator`
commands with `DAP_*` credentials.

### Key Capabilities

- **Token Minting** - Generate tokens with correct
  `scope=internal:exchangeable` and `--audience` values
- **Gateway Validation** - Test tokens against the MCP Gateway in real-time
- **Multiple Output Formats** - JSON, plaintext, file output, clipboard export,
  or (v0.34.0+) ready-to-use gateway headers for an MCP client header helper
- **Credential Helpers** (v0.34.0+) - fetch the client secret from an external
  program (`credentialProcess`) or the OS keychain instead of `config.json`
- **Audit Logging** - Automatic token generation audit trail
- **Short TTL** - Tokens expire quickly (default 1 hour) to minimize exposure

---

## Quick Start: Mint Your First Token

### Find the Audience

`--audience` is required, and it is not a free-form name: it must be the target
MCP server's predefined client id. The portal only delegates tokens minted for
that audience; a token minted for any other value is rejected by the gateway
(`AUTH_CLIENT_CREDENTIALS_FAILED`). Read it from the `token_audience` field of the
MCP gateway's `GET /docs` response (no auth needed), or ask the server's
administrator. The examples below write it as `<token_audience>`.

### Generate a Token

```bash
# Basic token minting
dap-bpa mint-token --audience <token_audience>

# stderr: Minting token at <portal token URL> (scope=internal:exchangeable, audience=<token_audience>) ...
# stdout: the token
```

The CLI automatically:

1. Sets `scope: internal:exchangeable`
2. Adds your `--audience` value
3. Requests the token from the portal with your configured client credentials
4. Prints the token on stdout

### Verify the Token Against the Gateway

```bash
dap-bpa mint-token --audience <token_audience> --verify
```

`--verify` mints the token as usual, then POSTs an authenticated `tools/list`
request to the MCP gateway (URL derived from the portal domain, or `--mcp-url`).
It needs an orchestrator domain for the `x-dap-orchestrator-domain` header
(`--orchestrator-domain`, `orchestratorDomain` in `config.json`, or
`DAP_ORCHESTRATOR_DOMAIN`). It reports on stderr, as text:

```text
Verifying token delegation against https://<mcp-gateway>/mcp ...
Delegation OK (gateway answered HTTP 200).
```

If the gateway refuses the token, it prints
`Gateway rejected the token during token delegation (HTTP 401)` (or `403`) with
the gateway's answer, then `Delegation verification failed.`, and exits non-zero.

### Export Token to Clipboard

```bash
# Copy token directly to clipboard
dap-bpa mint-token --audience <token_audience> --copy

# Paste directly: Ctrl+V or Cmd+V
```

---

## Token Minting Workflow

### Step 1: Configure Credentials

Before minting tokens, ensure your MCP credentials are configured:

```bash
# Interactive setup
dap-bpa setup
```

`dap-bpa setup` stores the portal domain, org ID, client ID, and client secret in an orchestrator profile in `~/.blueprint-assist/config.json` (`portalDomain`, `orgId`, `clientId`, `clientSecret`).

In CI, or anywhere you don't want a config file on disk, set environment variables instead. They take precedence over `config.json`:

```bash
export DAP_PORTAL_DOMAIN="<portal-domain>"
export DAP_ORG_ID="<org-id>"
export DAP_CLIENT_ID="<client-id>"
export DAP_CLIENT_SECRET="<client-secret>"   # from your secrets manager
```

### Credential Helper and OS Keychain (v0.34.0+)

From v0.34.0 a profile does not have to store the client secret in `config.json`:

- **Credential helper (`credentialProcess`)**: set `credentialProcess` to a command
  string in `~/.blueprint-assist/config.json` (top level or in an
  `orchestrators.<name>` profile), or set `DAP_CREDENTIAL_PROCESS`. `dap-bpa` runs
  the command and reads a JSON object from its stdout:

  ```json
  { "version": 1, "clientId": "<client-id>", "clientSecret": "<client-secret>", "expiresAt": "2026-12-02T18:00:00Z" }
  ```

  `version` must be `1`, and the output must contain `clientSecret` or `token`;
  `clientId` and `expiresAt` are optional. The result is cached until shortly
  before `expiresAt`, and the command times out after 60 seconds. A
  `credentialProcess` in a project config is ignored with a warning - keep it in
  your home config or use `DAP_CREDENTIAL_PROCESS`.
- **OS keychain**: DAP client secrets can be stored in the OS keychain rather than
  `config.json`. `dap-bpa logout` removes the stored secret for the default profile
  (`--orchestrator <name>` for a named profile, `--client-id <id>` for a client id).

Every `dap-bpa` command, including `mint-token`, picks the secret up the same way:
`DAP_*` environment variables, a credential helper, or the config file.

> **Credentials are never accepted on the command line** (v0.33.0+). Passing a secret as a flag (for example `--client-secret` or `--token`) fails with exit code 2 and the message "Credential values are not accepted as command-line arguments". This applies to `mint-token` too, even though its `--help` still lists `--client-secret`. Non-secret overrides such as `--portal-domain`, `--org-id`, `--client-id`, and `--orchestrator-domain` are still accepted.

### Step 2: Mint a Token for the MCP Server's Audience

```bash
dap-bpa mint-token --audience <token_audience>
```

Use the `token_audience` of the MCP server you are connecting to. A different
MCP server (for example a local or on-prem one) has its own predefined client id.

### Step 3: Test the Token Against the Gateway

```bash
# Network call: POSTs tools/list to the MCP gateway
dap-bpa mint-token --audience <token_audience> --verify
```

On success, stderr ends with `Delegation OK (gateway answered HTTP <n>).` There is
no JSON, validity field, or TTL in the `--verify` output; use `--json` for
`expires_in`.

### Step 4: Export Token

Choose output format based on your use case:

```bash
# JSON output (for parsing)
dap-bpa mint-token --audience <token_audience> --json

# Output:
# {
#   "token": "<customer-token>",
#   "expires_in": <seconds, as returned by the portal>,
#   "scope": "internal:exchangeable",
#   "audience": "<token_audience>"
# }

# Plain text (for scripts)
dap-bpa mint-token --audience <token_audience>

# "export CUSTOMER_TOKEN=..." line for a shell
dap-bpa mint-token --audience <token_audience> --export

# Save to a 0600 file (for CI/CD)
dap-bpa mint-token --audience <token_audience> --out ~/.blueprint-assist/tokens/mcp-token.jwt

# Copy to clipboard (for manual use)
dap-bpa mint-token --audience <token_audience> --copy

# Gateway headers as JSON, for an MCP client header helper (v0.34.0+)
dap-bpa mint-token --audience <token_audience> --headers
```

`--json`, `--headers`, and `--export` are mutually exclusive; `--out` and `--copy`
compose with any of them.

### Step 5: Let the MCP Client Fetch Headers (v0.34.0+)

`dap-bpa mint-token --audience <token_audience> --headers` prints the gateway
headers as a JSON object: `x-dap-customer-token`, `x-dap-org-id`, and
`x-dap-orchestrator-domain`, plus `X-Terms-Version-Accept` once you have accepted
the terms.

```json
{
  "x-dap-customer-token": "<customer-token>",
  "x-dap-org-id": "<org-id>",
  "x-dap-orchestrator-domain": "<orchestrator-domain>",
  "X-Terms-Version-Accept": "<terms-version>"
}
```

**Claude Code `headersHelper`.** Claude Code runs a `headersHelper` command to get
the request headers when it connects and again after a `401`/`403`, so it always
has a fresh token and no token is written to `~/.claude.json` or `.mcp.json`:

```json
{
  "mcpServers": {
    "dap": {
      "type": "http",
      "url": "https://ai-bp-mcp-server.sp.dell.com/mcp",
      "headersHelper": "dap-bpa mint-token --audience <token_audience> --headers"
    }
  }
}
```

The orchestrator domain comes from your config or `--orchestrator-domain`. IDEs
without a header helper still need the token pasted into their MCP config and
re-pasted when it expires.

### The Terms Header (v0.34.0+)

From v0.34.0 the Blueprint Assist backend services require an
`X-Terms-Version-Accept` header on every route, set to the ISG Boot Terms version
you accepted (`dap-bpa legal` prints it as `Terms version: ...`). A missing or
different value returns `400 BPA_TERMS_NOT_ACCEPTED`, after authentication. A
valid token is not enough on its own: send the three `x-dap-*` headers and the
terms header together. `--headers` adds the terms header for you only after the
terms are accepted; accepting them (`dap-bpa legal --accept`, or answering the
first-run prompt) is your decision, not an agent's. See
[Section 019 - Terms Header](../section-019-mcp-server/content.md#terms-header-v0340).

---

## Token Scope & Audience Reference

| Flag | Value |
| --- | --- |
| `--scope` | Defaults to `internal:exchangeable`, the scope the MCP gateway exchanges. Change it only if the server's owner tells you to. |
| `--audience` | Required. The MCP server's predefined client id: `token_audience` in its `GET /docs`. There is no list of standard audience names. |

---

## Integration Examples

### Calling the MCP Gateway Directly

This is the same request `--verify` makes: a JSON-RPC `tools/list` with the
gateway headers.

```bash
HEADERS=$(dap-bpa mint-token --audience <token_audience> --headers)

curl -s -X POST https://ai-bp-mcp-server.sp.dell.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "x-dap-customer-token: $(echo "$HEADERS" | jq -r '."x-dap-customer-token"')" \
  -H "x-dap-org-id: $(echo "$HEADERS" | jq -r '."x-dap-org-id"')" \
  -H "x-dap-orchestrator-domain: $(echo "$HEADERS" | jq -r '."x-dap-orchestrator-domain"')" \
  -H "X-Terms-Version-Accept: $(echo "$HEADERS" | jq -r '."X-Terms-Version-Accept"')" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

### Using the Headers in a Python MCP Client

```python
import json
import subprocess

def gateway_headers(audience):
    """Mint a fresh token and return the MCP gateway headers"""
    result = subprocess.run(
        ["dap-bpa", "mint-token", "--audience", audience, "--headers"],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)

# Pass these headers to your MCP client's HTTP transport for
# https://ai-bp-mcp-server.sp.dell.com/mcp, and mint again when it gets a 401/403.
headers = gateway_headers("<token_audience>")
```

### Using the Orchestrator from CI

Pipelines that upload and deploy blueprints do not need a minted token. `dap-bpa`
authenticates to the orchestrator itself from the `DAP_*` variables.

**GitHub Actions:**

```yaml
name: Deploy Blueprint

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      # dap-bpa is distributed through Dell Automation Studio, not a public
      # package registry. Make the Linux package available to the runner
      # (for example from an internal artifact store), then run install.sh.
      - name: Install Blueprint Assist
        run: |
          unzip -q bpa-linux-x64-<version>.zip -d bpa
          cd bpa/<bpa-linux-package> && ./install.sh

      # Credentials come from repository secrets as DAP_* environment
      # variables. No config file is written, and nothing is passed on argv.
      # TERMS_VERSION_ACCEPT records your own acceptance of the ISG Boot Terms
      # for this run (read them first with `dap-bpa legal`).
      - name: Deploy blueprint
        env:
          DAP_ORCHESTRATOR_DOMAIN: ${{ secrets.DAP_ORCHESTRATOR_DOMAIN }}
          DAP_PORTAL_DOMAIN: ${{ secrets.DAP_PORTAL_DOMAIN }}
          DAP_ORG_ID: ${{ secrets.DAP_ORG_ID }}
          DAP_CLIENT_ID: ${{ secrets.DAP_CLIENT_ID }}
          DAP_CLIENT_SECRET: ${{ secrets.DAP_CLIENT_SECRET }}
          TERMS_VERSION_ACCEPT: revision-18-March-2025
        run: |
          dap-bpa install --file ./blueprint --blueprint-id my-blueprint \
            --deployment-id my-deployment --inputs @inputs.json --no-tail
```

**GitLab CI:**

```yaml
stages:
  - deploy

deploy_blueprint:
  stage: deploy
  image: ubuntu:24.04
  # Set DAP_ORCHESTRATOR_DOMAIN, DAP_PORTAL_DOMAIN, DAP_ORG_ID, DAP_CLIENT_ID,
  # and DAP_CLIENT_SECRET as masked CI/CD variables. dap-bpa reads them from
  # the environment, so no setup step or config file is needed.
  variables:
    TERMS_VERSION_ACCEPT: revision-18-March-2025   # your acceptance of the ISG Boot Terms
  before_script:
    # dap-bpa comes from Dell Automation Studio; make the Linux package
    # available to the job, then install it
    - apt-get update && apt-get install -y unzip curl
    - unzip -q bpa-linux-x64-<version>.zip -d bpa
    - cd bpa/<bpa-linux-package> && ./install.sh && cd -
  script:
    - dap-bpa install --file ./blueprint --blueprint-id my-blueprint --deployment-id my-deployment --inputs @inputs.json --no-tail
  only:
    - main
```

---

## Token Validation & Security

### Gateway Validation (Real-Time)

```bash
# Validate against the actual MCP Gateway
dap-bpa mint-token --audience <token_audience> --verify
```

`--verify` prints the token as usual and reports the check on stderr as plain
text (`Verifying token delegation against <url> ...`, then
`Delegation OK (gateway answered HTTP <n>).` or the gateway's rejection). It
exits non-zero when the gateway rejects the token or cannot be reached.

### Token Details

`mint-token` has no offline validation or inspect mode (`--offline` and `--inspect` are not options). Use `--json` to print the token with its metadata, or `--verify` to test it against the gateway.

```bash
dap-bpa mint-token --audience <token_audience> --json
```

---

## Best Practices

### 1. Always Set the Right Audience

```bash
# ✓ CORRECT - the MCP server's token_audience
dap-bpa mint-token --audience <token_audience>

# ✗ WRONG - fails: --audience is required
dap-bpa mint-token
```

### 2. Validate Tokens Before Using

```bash
# Mint and verify in one command; the token is still printed on stdout
TOKEN=$(dap-bpa mint-token --audience <token_audience> --verify) || exit 1
```

### 3. Store Tokens Securely

Never commit tokens to version control:

```bash
# ✓ CORRECT - mint when needed, or let a header helper fetch it
dap-bpa mint-token --audience <token_audience> --out ~/.blueprint-assist/tokens/mcp-token.jwt

# ✗ WRONG - hardcoded
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 4. Rotate Tokens Regularly

Tokens are short-lived; the portal sets the TTL (`expires_in` in `--json`). Mint
fresh tokens as needed, or use `--headers` with a header helper that mints a new
token on every connection and after a `401`/`403`:

```bash
# For long-running processes, refresh before expires_in runs out
while true; do
  dap-bpa mint-token --audience <token_audience> --out ~/.blueprint-assist/tokens/mcp-token.jwt
  sleep 50m  # pick an interval shorter than expires_in
done
```

### 5. Use `--copy` for Interactive Use

```bash
# Copy to clipboard to paste into an MCP client's config
dap-bpa mint-token --audience <token_audience> --copy

# Paste it as the x-dap-customer-token header value
```

---

## Troubleshooting

### Token Validation Fails

**Symptom**: `--verify` prints `Gateway rejected the token during token delegation (HTTP 401)` (or `403`)

**Cause**:

- Credentials not configured correctly
- Audience doesn't match the MCP server's predefined client id
- Client secret is incorrect
- (v0.34.0+) A credential helper failed: `dap-bpa` reports `credentialProcess: ...`
  with the reason (command exited non-zero, timed out, or printed invalid JSON)

**Solution**:

```bash
# Reconfigure credentials
dap-bpa setup

# Check which profile and credentials are in use
dap-bpa status

# Try with the correct audience
dap-bpa mint-token --audience <token_audience> --verify
```

### Gateway Unreachable

**Symptom**: `--verify` fails with `Could not reach <url>: ...`

**Cause**: Wrong gateway URL or a network issue. By default `--verify` derives the gateway URL from the portal domain.

**Solution**:

```bash
# Verify network connectivity
curl https://ai-bp-mcp-server.sp.dell.com/health

# Point --verify at a specific gateway
dap-bpa mint-token --audience <token_audience> --verify --mcp-url https://ai-bp-mcp-server.sp.dell.com/mcp
```

### `400 BPA_TERMS_NOT_ACCEPTED` with a Valid Token

**Symptom**: the token verifies, but MCP calls return `400 BPA_TERMS_NOT_ACCEPTED`
(v0.34.0+)

**Cause**: the `X-Terms-Version-Accept` header is missing or is not the current
terms version.

**Solution**: read the terms with `dap-bpa legal`, then send
`X-Terms-Version-Accept: <terms version>` on every request, or use
`mint-token --headers` with a header helper after you have accepted the terms.

### Token Expires Too Quickly

**Symptom**: Token valid for only a few minutes

**Cause**: Gateway issued shorter TTL than expected

**Solution**:

- Mint a fresh token as needed (TTL is configurable in gateway)
- For long-running operations, implement token refresh logic

### Audience Not Recognized

**Symptom**: the gateway rejects the token with `AUTH_CLIENT_CREDENTIALS_FAILED`

**Cause**: Invalid audience value. The audience must be the target MCP server's predefined client ID.

**Solution**: Read `token_audience` from the server's `GET /docs` response (on servers that serve `/docs`), then mint with that value:

```bash
dap-bpa mint-token --audience <token_audience from GET /docs>
```

---

## Token Lifecycle Reference

```text
┌─────────────────────────────────────────────────────────────┐
│ Token Lifecycle (Default: 1 Hour TTL)                       │
├─────────────────────────────────────────────────────────────┤
│ T+00:00  Token minted (scope=internal:exchangeable)        │
│ T+30:00  Token valid, ~30 min remaining                     │
│ T+55:00  ⚠️ Token approaching expiry - refresh recommended  │
│ T+59:59  Token valid for <1 minute                          │
│ T+60:00  ❌ Token expired - must mint new token             │
└─────────────────────────────────────────────────────────────┘
```

---

## Next Steps

1. **Mint your first token**: `dap-bpa mint-token --audience <token_audience>`
2. **Test against the gateway**: `dap-bpa mint-token --audience <token_audience> --verify`
3. **Integrate with your tool**: send the token to the MCP gateway from your MCP
   client, or (v0.34.0+) point a header helper such as Claude Code
   `headersHelper` at `mint-token --headers`
4. **Set up automation**: Use `dap-bpa install` and `dap-bpa orchestrator`
   commands with `DAP_*` variables in your CI/CD pipeline
5. **Review MCP Server section**: See
   [Section 019: MCP Server](../section-019-mcp-server/content.md) for
   additional context
