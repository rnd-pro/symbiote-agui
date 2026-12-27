# AGUI MCP

This stdio server lets an agent create, change, and operate AGUIs without a shell. It runs the same [operations](../operations/README.md) as the CLI.

The [setup guide](../../docs/setup.md) adds it to an agent. The stdio connection carries MCP messages; diagnostics go to stderr. Use the same `AGUI_STATE_DIR` as your CLI when overriding storage.

The repository root is also a plugin for Claude Code (`.claude-plugin/`) and Codex (`plugin.json`, `mcp.json`, `.agents/plugins/`). Both take the skill from the repository and start the npm package at exactly the same version, so tools and guidance match. `npm version` updates the manifests through [one script](../../scripts/sync-plugin-version.js). Publish the package before the new version reaches `main`, because plugin users install from there.

- `guide` returns the [agent skill](../../skills/agui/SKILL.md), or one of its [topics](../../skills/agui/topics/). The tool, the skill, and people read the same files; a new topic file becomes a tool option by itself. Describe it in the skill's topic list.
- `open_session` starts, restores, or reuses a session and opens its page unless one is connected. `show` publishes an interface, `update_state` changes component values, and `get_status` checks one session or lists all of them.
- `list_tools` and `call_tool` run the actions of one page. A single interactive page is selected automatically, ignoring shared-session viewers. With several local pages, choose a `pageId` from `list_pages`.
- `wait_for_feedback` waits for explicit submissions, `complete_feedback` removes a finished one, and `read_events` reads ordinary events. See [how waiting works](../feedback/README.md#waiting-agents).
- Library, template, and asset tools work with saved interfaces. `share_session`, `stop_session`, and `clear_session` are separate, so that a client can ask for approval of each. [Annotations](./server.js) follow the risk of the operation.
- Every tool accepts `project`, the absolute directory the user works in. It selects the storage that the CLI would use there, because the working directory of the server depends on the harness. Without it, the server's own directory applies. `AGUI_LIBRARY_DIR` overrides both.
- [Server instructions](./instructions.js) give agents the order of work and the trust rules. Keep the first paragraph within 512 characters and the whole text within 4,096, because some clients cut the rest.

Calls target one page and execute Symbiote's public tool API over the authenticated worker and browser WebSocket. Rediscover after tool changes; reload or reconnection requires a new page ID. Native browser WebMCP and Chrome MCP are optional. If a call times out or disconnects, its outcome may be unknown; do not retry automatically.
