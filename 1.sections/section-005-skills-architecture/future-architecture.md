# Skills Architecture: Service Integration (MCP Server)

> **Shipping today, except where marked "Roadmap".** The authoring architecture in
> [`content.md`](content.md) (your IDE/agent, the skills, the `dap-bpa` CLI, and the
> DAP orchestrator) has a service-level counterpart: the Blueprint Assist MCP server.
> It ships in dap-bpa 0.34.0 in four forms. Only the AIOps callers below are still
> planned. [Section 19: Blueprint Assist MCP Server](../section-019-mcp-server/content.md)
> covers setup, authentication and every tool.

## Why this exists

An engineer authors blueprints interactively in their IDE. The MCP server gives
*programmatic* callers - MCP clients such as IDEs and the MCP Inspector, custom
tooling, a CI/CD pipeline - the same knowledge and DAP operations without an
interactive session: they list and call tools over the
[Model Context Protocol](https://modelcontextprotocol.io) instead of writing
integration code.

## The four forms of the MCP server

| Form | How you run it | Where it runs |
| ---- | -------------- | ------------- |
| Local (stdio) | `dap-bpa mcp-server` (uses `~/.blueprint-assist/config.json`, or `--config <path>`) | Your workstation, started by your IDE or MCP client |
| Gateway (multi-tenant HTTP) | `dap-bpa mcp-server --gateway [--port N]` (default port 3001; run `dap-bpa setup` first) | Any host you choose |
| Hosted | Dell's production endpoint, `https://ai-bp-mcp-server.sp.dell.com/mcp` (connection details at `GET /docs`; listed in the `mcp-dapo-setup` skill) | Dell-hosted service |
| On-premises bundle | `dap-bpa mcp init`, then `mcp upgrade`, `mcp rotate`, `mcp reset`, `mcp diagnostics` (as root on the DAP VM) | Two containers on the DAP VM, loaded from the OVA, for air-gapped installations |

Next to the DAP tools server, a separate **agent MCP server** offers a
natural-language `generate_blueprint` tool (named `ask_bpa_agent` before v0.33.0): the hosted equivalent of the IDE agent, carrying
the same skills and running the same refinement loop as the authoring architecture,
with an AWS Bedrock model.

## The architecture

```text
========================================================================
      BLUEPRINT ASSIST (BPA) -- SERVICE INTEGRATION
========================================================================

  MCP clients (IDEs, MCP Inspector, CI/CD, custom tooling)
  AIOps / ITSM platforms (Roadmap)
   |
   v
  +---------------------------------------+   +-----------------------+
  | MCP Server (DAP tools)                |   | Agent MCP Server      |
  |  local stdio | gateway | hosted |     |   |  - generate_blueprint |
  |  on-prem bundle                       |   |  - Agent / Skills     |
  |  - knowledge tools (no auth)          |   |  - LLM (Bedrock) loop |
  |  - DAP read / write tools (auth)      |   |                       |
  +---------------------------------------+   +-----------------------+
                       |
                       | REST / API (x-dap-* headers, delegated token)
                       v
  +---------------------------------------+
  | DAP Orchestrator                      |
  +---------------------------------------+

========================================================================
LEGEND
  +-------------+   Box   = service / component
  | Component   |   |     = data / control flow
  +-------------+   loop  = refinement (dap-bpa tools -> LLM)
  AIOps (Roadmap) = external automation platform calling in (planned)
========================================================================
```

## MCP Server

- Exposes **knowledge tools** that need no credentials (for example
  `list_node_types`, `get_node_type`, `search_docs`, `find_blueprint_examples`,
  `lint_blueprint`) and **DAP tools** that do (for example `list_blueprints`,
  `list_deployments`, `create_blueprint`, `create_deployment`, `start_execution`,
  `create_secret`). Deploying is `create_deployment` followed by `start_execution`.
- Translates DAP tool calls into DAP REST API requests; it is the bridge between
  AI agents or external systems and the DAP orchestrator. Destructive tools
  (`delete_*`, a forced `cancel_execution`) ask a human to confirm.
- Authenticated calls carry `Authorization: Bearer <token>` (v0.35.0+; the
  legacy `x-dap-customer-token` header is still accepted), `x-dap-org-id`,
  `x-dap-orchestrator-domain` and `X-Terms-Version-Accept` (see Section 3 and
  Section 19; `dap-bpa mint-token` mints the token).

## Hosted service

- The hosted MCP gateway and `agent-mcp-server` run on Kubernetes; the agent
  service scales automatically with load.
- The agent server requires its Bedrock model ID to be configured at startup; it
  has no built-in default.
- It turns blueprint generation into a callable service rather than an
  interactive IDE session.

## On-premises bundle

- For air-gapped DAP installations: `dap-bpa mcp init` loads the bundled images
  from the OVA and starts both containers; `mcp upgrade` is a rolling upgrade that
  restores a container that fails; `mcp rotate` rotates the container tokens;
  `mcp reset` recovers both containers (keeping saved MCP config unless `--purge`);
  `mcp diagnostics` writes the MCP section of the DAP diagnostic bundle.
- Credentials are bound locally, so on-premises credentials never leave the host.
  The Portal's admin UI shows the bundle's health.

## Integration points

- **MCP clients to MCP Server** (shipping): IDEs, the MCP Inspector, CI/CD
  pipelines and custom tooling call the server's tools.
- **MCP Server to DAP Orchestrator** (shipping): the server translates DAP tool
  calls into DAP REST API requests.
- **AIOps / external systems to MCP Server** (Roadmap): an AIOps platform, ITSM
  tooling or monitoring system calling the MCP server to trigger DAP operations
  programmatically.
