# Sessions

## Session IDs

Choose a session ID matching `[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}`. Reuse it for the same interface. Private-cache IDs are case-sensitive and shared across working directories for the current OS user; team-library IDs are scoped to their folder and must differ beyond letter case for portability.

To change an existing ID, use `npx symbiote-agui rename <SESSION_ID> <NEW_SESSION_ID>` in its verified storage scope, or Rename in the manager. The session must be stopped; preserve/export drafts and agree on any stop before renaming a live AGUI. Rename retains the definition, description, committed data, and private metadata and leaves the new ID stopped. It rejects collisions and case-only changes, does not rewrite embedded references or the Markdown display title, and grants no new external access. Inspect partial results through Transfers before retrying. Starting the new ID creates a fresh worker and URL; reestablish feedback with this conversation using the new instance.

Use tool results or CLI events when they answer the task; avoid repeated status checks, DOM inspection, screenshots, or unrelated commands. After replacement or catalog changes, rediscover tools. After reload, reconnection, or worker restart, select the current page again. Do not retry an invocation automatically when its outcome is unknown.

## Session behavior

Over MCP, `stop_session` and `clear_session` act on one session. Commands for all sessions stay on the CLI. Before stopping, read waiting [submissions](./feedback.md#wait-over-mcp), because stopping discards them.

Use `npx symbiote-agui status all` to find all recorded and saved sessions in the current storage root. Results mark running sessions with `active: true` and inactive sessions with `active: false` and `state: "stopped"`. Only running sessions have a verified `pid`, local `url`, and current public user/viewer links. The command returns `command`, `total`, and per-session `sessions` results; unreachable workers report individual failures with `active: null` (unknown), `ok: false`, and exit code 1. Inspect those failures while retaining successful results. `all` is reserved for bulk operations in `start all`, `status all`, and `stop all`.

`start` opens a regular page in the OS default browser. Its readable `url` contains the session ID, for example `http://127.0.0.1:PORT/demo/`; the port can change on restart. With `--no-open`, open the returned `url` manually. A failed opener returns `opened: false`, a warning, and the readable URLs. Pages connect directly by WebSocket without cookies, tokens, or a browser authorization step.

Browser tab titles use the session ID, and a stable colored emoji favicon is assigned from a fixed palette. This applies to local, shared user, and viewer pages. Choose descriptive session IDs; headings in generated content do not set the tab title.

Session commands return one JSON object on stdout. Check `ok`; errors include `error.code` and `error.message`. Exit codes are 0 for success, 1 for runtime failure, and 2 for invalid input. Help and version return plain text. A running session is `waiting` without pages and `ready` with connected pages; results include `url` and `clients`. Startup returns before a page connects. Insertions return `delivery: "applied"` after page acknowledgements or `"queued"` without pages. Queued success cannot verify browser rendering or module execution.

`start` restores accepted HTML, inline modules, and committed provider data, rebuilding styles even after the original input file is deleted. Other state uses source defaults; unsaved edits, timers, closures, and ordinary `update` commands are not persisted. `npx symbiote-agui stop demo` retains the interface and committed data, ends the session, and leaves tabs open with `Session ended.` Use `npx symbiote-agui clear demo` when the user intends to discard the interface and saved data. It clears live content/tools too, keeps a running session available, and also works when stopped.

When the user wants to reopen every saved session, use `npx symbiote-agui start all`, or add `--no-open` to return links without opening tabs. It starts saved and recorded sessions in the current storage root and reuses running workers without resetting their interfaces. Read each result in `sessions`; failures do not stop the other sessions. Newly restarted sessions need `share` again for public links.

For cleanup explicitly covering every session in the current storage root, use `npx symbiote-agui stop all` (or `stop-all`) to stop workers while retaining saved interfaces, or `npx symbiote-agui clear-all` to discard every saved definition and clear live content/tools while leaving workers available. These commands take no session ID and can affect interfaces from other tasks sharing that storage. Use named commands for cleanup limited to one interface. Bulk commands return `command`, `total`, and per-session `sessions` results; process each reported failure. A partial failure sets `ok: false` and exits with code 1 while other sessions are still processed. New IDs created after discovery are outside the batch.
