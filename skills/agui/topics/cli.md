# Command line

## Setup

Use a shell with Node.js 24 or newer. Run `npx symbiote-agui --help` once and accept npm's installation prompt if shown. The CLI operates tools through the existing WebSocket in ordinary browsers. Native WebMCP, remote debugging, and MCP server configuration are optional. Avoid ad hoc browser scripts or browser API emulation.

For routine use, prepare HTML and JSON files with workspace file tools, then run one simple command beginning with `npx symbiote-agui`, using the command's `--file` or `--config` option. Avoid heredocs, pipes, shell wrappers, and inline environment assignments in these invocations: they can prevent approval reuse. Follow the [command approval rules](#command-approvals).

## Session workflow with commands

1. Run `npx symbiote-agui start demo`. Check `ok` and `restored`. If `SESSION_EXISTS` is returned, use `npx symbiote-agui status demo` once and reuse a session belonging to this task, or choose another ID.
2. Complete the [feedback preflight](./feedback.md#check-before-editing) before changing the interface or application state. Reuse an owned running session, a materialized starter, or a `restored: true` interface without regenerating or reinserting it. When a new custom shell is necessary, use `npx symbiote-agui insert demo --file /absolute/path/view.html` using a prepared file. Use `update` for small state changes and the existing asset/sync workflow for reviewed feature chunks.
3. Run `npx symbiote-agui tools demo`. It selects a single interactive page automatically, ignoring viewers. With several interactive local-only pages, run `npx symbiote-agui pages demo`, then `npx symbiote-agui tools demo --page <PAGE_ID>`. Keep the returned `pageId`, `discoveryId`, tool names, and schemas.
4. Prepare a JSON file containing `{ "pageId": "...", "discoveryId": "...", "name": "...", "input": {} }`, then run `npx symbiote-agui call demo --file /absolute/path/call.json`. Use the exact discovered name and schema-compatible arguments. Check `ok` and use `result` as confirmation. Native tool errors preserve `result` and return `ok: false` with exit code 1. Reuse the selected page and discovery IDs for further calls while they remain current.
5. Verified feedback delivers explicit submissions to this conversation without another chat prompt. If the user explicitly accepts working without automatic delivery, use `npx symbiote-agui events demo` when interaction is expected; it returns immediately and clears the queue. An empty batch means no new input, not completion. Avoid tight polling. Keep the session available while the user interacts; stop it when the user is finished or requests cleanup.

## Command approvals

- A direct request to create, change, or operate an AGUI authorizes the routine CLI work needed for that task: starting/opening its page, discovery, reads, inserting/updating reviewed markup and state, invoking discovered UI tools, collecting events, and maintaining its description and metadata. Command payloads and effects must stay within the established task.
- Do not add conversational confirmation requests before each `npx symbiote-agui` invocation, prepared input file, or UI tool call. Carry the existing authorization forward for the same conversation, verified project/storage scope, and AGUI session. Reconnects, tool rediscovery, and resuming the same task do not require another grant. If routine scope is genuinely unclear, ask one consolidated question for that session's workflow and reuse the answer.
- Reuse the host's existing command-prefix approval. If execution is blocked and the host supports reusable approvals, request approval for the exact `npx symbiote-agui` prefix as part of the first required execution approval, without an additional chat confirmation. In hosts with prefix arrays, use `["npx", "symbiote-agui"]`; never request approval for unrestricted `npx` or a shell interpreter. A host may still enforce prompts or limit approval duration; a skill cannot override that policy. Do not change security settings or disguise commands to bypass a refusal.
- Prefix approval permits execution, not arbitrary effects. Ask only for a concrete action whose authority is missing: a new public audience or data destination, unapproved external writes or credentials, a new host command or feedback route, discarding drafts/saved data, or operations on unrelated/bulk sessions. An explicit request already covering that action is sufficient; do not ask again. Check the discovered action and payload even when its CLI prefix is approved.

## MCP server

The MCP tools are the default route for agents. To add them, configure command `npx` with arguments `["symbiote-agui", "mcp"]` and reconnect the harness. It exposes `guide` for this reference, and `open_session`, `show`, `update_state`, `get_status`, `list_pages`, `list_tools`, and `call_tool` with the same sessions, page selection, discovery IDs, schema validation, and results as the CLI. Pass the user's project directory as `project` in every call; it selects the library that the CLI would use there. `open_session` also returns running sessions, so check that an existing interface belongs to this task before `show` replaces it. `wait_for_feedback`, `complete_feedback`, and `read_events` deliver [feedback](./feedback.md#wait-over-mcp) without a registered command. Use the same `AGUI_STATE_DIR` and library folder settings for CLI and MCP. Missing MCP tools do not block CLI operations.

## Optional Chrome MCP

For native browser WebMCP or browser inspection, follow the [Chrome MCP setup](https://github.com/rnd-pro/symbiote-agui/blob/main/docs/reference.md#optional-chrome-devtools-mcp). Its `list_pages` selects a Chrome page by the CLI's readable URL; `list_webmcp_tools` and `execute_webmcp_tool` discover and invoke native tools. Chrome setup and permission requirements apply only to this route. Keep the chosen control route and do not repeat an uncertain action through another route.
