# Set up AGUI for your agent

AGUI needs Node.js 24 or newer and does not depend on an agent vendor. It has two parts:

- The [AGUI skill](../skills/agui/SKILL.md) teaches the agent to build and operate interfaces. It uses the MCP tools when the agent has them, and `npx symbiote-agui` commands otherwise.
- The MCP server gives the agent AGUI tools. Without the skill, the agent gets the same guidance through the server's `guide` tool.

Install both when your agent supports them. One of them is enough to start. All agents use the same sessions and saved interfaces, so you can switch agents or use several.

## Skill

Install the skill with the [skills CLI](https://skills.sh/):

```sh
npx skills add rnd-pro/symbiote-agui --skill agui --global
```

Omit `--global` to install it only in the current project. To update it later, run:

```sh
npx skills update agui --global
```

For a project installation, use `--project` instead of `--global`. For manual setup, copy the [skill folder](../skills/agui/).

## MCP server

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

## Plugins

Some agents can install the skill and the MCP server together as a plugin. If you installed the skill separately before, [remove that copy](#remove-a-separate-skill) first, so that the agent does not have two versions of it.

### Claude Code

```sh
claude plugin marketplace add rnd-pro/symbiote-agui
claude plugin install agui@rnd-pro
```

Restart Claude Code. To update later, run `claude plugin marketplace update rnd-pro`, then `claude plugin update agui@rnd-pro`, and restart.

To add only the server:

```sh
claude mcp add --scope user agui -- npx -y symbiote-agui@latest mcp
```

### Codex

```sh
codex plugin marketplace add rnd-pro/symbiote-agui
codex plugin add agui@rnd-pro
```

Start a new Codex session. To update later, run `codex plugin marketplace upgrade rnd-pro` and start a new session.

To add only the server:

```sh
codex mcp add agui -- npx -y symbiote-agui@latest mcp
```

### Remove a separate skill

```sh
npx skills remove agui --global
```

Omit `--global` if you installed it in one project.

## Approvals

Clients can ask you to approve tool calls. Reading tools are marked read-only. Creating a public link, deleting an asset, and clearing a session are separate tools, so you can allow routine work and still confirm these. See the [tool list](./reference.md#agui-mcp-server).

## Problems

- The server does not start the first time: npm downloads the package on the first start, and some clients stop waiting after about 10 seconds. Run `npx -y symbiote-agui@latest --version` once in a terminal, then restart the client. In Codex, you can also raise `startup_timeout_sec` for a server added without the plugin.
- The agent runs shell commands although the MCP server is connected: its copy of the skill can be older than the MCP tools. Update the skill or the plugin and start a new session.
- The page opens but stays empty or unfinished: small models can end their turn right after opening the session. Ask the agent to continue, or choose a stronger model.
- The agent does not see an interface from your team folder: ask it to pass your project directory as `project`. The working directory of the server depends on the client.
- The CLI and the agent show different sessions: give both the same `AGUI_STATE_DIR` and `AGUI_LIBRARY_DIR`, or set neither.
