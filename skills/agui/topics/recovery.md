# Recovery

## When a capability is unavailable

If any setup step fails or a requested capability remains unavailable, report the affected capability and concrete error. Do not silently skip it, declare setup complete, or replace the intended workflow with local-only behavior. Investigate a supported workaround within the authorized scope: check existing tools, installed harness capabilities, configuration, and previously verified routes before concluding that the capability is unsupported. One failed CLI route does not rule out the harness's other native interfaces. Reuse established solutions and permissions; request missing access or configuration only when needed. Verify the workaround in the current environment. If still blocked, explain what works, what remains incomplete, and the next action needed; preserve usable UI and saved data.

## Reconnection and recovery

Pages reconnect automatically. A local interactive reconnect preserves its DOM, drafts, modules, and receipt references when the known worker and accepted render match. Reload, changed renders, unknown workers, and public user reconnects restore accepted markup and committed provider values, rerunning marked modules; other properties use source defaults. State commands are not replayed. Viewers return to the current mirrored view. Multiple tabs receive the same insertions and state commands; their unsaved edits remain independent. Shared sessions mirror the user's view to read-only viewers. Stopping discards unsaved live state and events while retaining the interface and committed data. An empty insertion saves a blank definition when it does not conflict with saved data; `clear` discards both.

- `SESSION_EXISTS`: check `status`; reuse a session belonging to this task or choose another ID. Do not stop an unrelated session to resolve a name collision.
- `SESSION_STOPPED`: start the intended session before inserting.
- `PAGE_UNAVAILABLE`: open the session URL directly and select its current page ID with `pages` and `tools`. Shared sessions need a user connection to operate tools; explicit viewers cannot execute them.
- `PAGE_AMBIGUOUS`: run `pages <SESSION_ID>` and pass the intended ID to `tools <SESSION_ID> --page <PAGE_ID>`.
- `TOOL_FAILED`: follow the reported error; rediscover stale tools. If the outcome is unknown, inspect the result before attempting another invocation.
- `INVALID_INPUT` or `INPUT_TOO_LARGE`: correct arguments, encoding, JSON, or input size before retrying.
- `INSERT_FAILED`: fix the reported JSON, template, stylesheet, or module error. Validation and stylesheet failures preserve prior content. Read `agui:error` events for failures while restoring queued markup. Modules may already have run or changed content; reload the session URL to restore the last accepted markup when needed.
- `UPDATE_FAILED`: check the selector and component fields. Commands and multi-tab delivery are not transactions; inspect affected pages before retrying after partial failure or timeout.
- `CACHE_ERROR`: resolve the reported storage problem. Failed insertions preserve the previous accepted cache, but browser delivery may already have changed a page. Reload to restore the last accepted interface. Startup cache failures retain the saved definition; discard it with `clear` only when intended.
- `DATA_CONFLICT`: reconcile changed persistence declarations with saved data. Keep a backup before explicitly discarding it with `sync <SESSION_ID> --reset-data`.
- `CLEAR_FAILED`: clearing could not finish on every page. Check the reported error before retrying; the saved definition is retained unless clearing succeeds.
- `START_FAILED`, `START_TIMEOUT`, or persistent `SESSION_UNREACHABLE`: inspect the message and private `worker.log`; report a persistent blocker rather than repeatedly retrying or killing a stored PID.

Runtime metadata and logs stay in private storage under `~/.symbiote-agui/sessions/` or `AGUI_STATE_DIR`, with separate library namespaces. Default-cache HTML and Markdown live in `.cache/`; a configured library holds readable `<ID>.html` and `<ID>.md` pairs instead. Use the same private root and library settings for CLI and MCP.
