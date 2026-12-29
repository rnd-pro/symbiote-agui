# Set up AGUI for your agent

AGUI needs Node.js 24 or newer. The plugin contains the MCP server and the [AGUI skill](../skills/agui/SKILL.md). Other MCP clients need only the server, which gives agents the same guidance through its `guide` tool. An agent with a shell but no MCP support uses the skill and the CLI.

All of them use the same sessions and saved interfaces, so you can switch agents or use several.

## If you installed the skill before

Remove that copy before you install the plugin. Otherwise the agent can pick the older skill and use the CLI instead of the MCP tools:

```sh
npx skills remove agui --global
```

Omit `--global` if you installed it in one project.

## Claude Code

```sh
claude plugin marketplace add rnd-pro/symbiote-agui
claude plugin install agui@rnd-pro
```

Restart Claude Code. To update later, run `claude plugin marketplace update rnd-pro`, then `claude plugin update agui@rnd-pro`, and restart.

To add the server without the plugin:

```sh
claude mcp add --scope user agui -- npx -y symbiote-agui@latest mcp
```

## Codex

```sh
codex plugin marketplace add rnd-pro/symbiote-agui
codex plugin add agui@rnd-pro
```

Start a new Codex session. To update later, run `codex plugin marketplace upgrade rnd-pro` and start a new session.

To add the server without the plugin:

```sh
codex mcp add agui -- npx -y symbiote-agui@latest mcp
```

## Other MCP clients

Add a stdio server in the format of your client. Many clients accept this one:

```json
{
  "mcpServers": {
    "agui": {
      "command": "npx",
      "args": ["-y", "symbiote-agui@latest", "mcp"]
    }
  }
}
```

Reconnect the client after changing its configuration.

## Agents without MCP

Install the skill with the [skills CLI](https://skills.sh/). The agent then runs `npx symbiote-agui` commands:

```sh
npx skills add rnd-pro/symbiote-agui --skill agui --global
```

Omit `--global` to install only in the current project. Keep the same scope when you update the skill. For manual setup, copy the [skill folder](../skills/agui/).

## Approvals

Clients can ask you to approve tool calls. Reading tools are marked read-only. Creating a public link, deleting an asset, and clearing a session are separate tools, so you can allow routine work and still confirm these. See the [tool list](./reference.md#agui-mcp-server).

## Problems

- The server does not start the first time: npm downloads the package on the first start, and some clients stop waiting after about 10 seconds. Run `npx -y symbiote-agui@latest --version` once in a terminal, then restart the client. In Codex, you can also raise `startup_timeout_sec` for a server added without the plugin.
- The page opens but stays empty or unfinished: small models can end their turn right after opening the session, which we saw in Codex. Ask the agent to continue, or choose a stronger model.
- The agent does not see an interface from your team folder: ask it to pass your project directory as `project`. The working directory of the server depends on the client.
- The CLI and the agent show different sessions: give both the same `AGUI_STATE_DIR` and `AGUI_LIBRARY_DIR`, or set neither.
