# Operations

Each operation is one action on a session, its library entry, or a template. The CLI and the MCP server both run it through `runOperation`, so its behavior is defined once.

- `inputSchema` describes plain JSON input. MCP checks requests against it. The CLI checks its own arguments and reads files or standard input before it runs an operation.
- `risk` states the most an operation can do: `read`, `change`, `page-defined`, `public`, or `destructive`. Split an operation when an option would raise its risk.
- `run` calls the session, library, asset, feedback, or template functions. Keep storage and transport rules there.
- `problem` describes a completed operation whose result still means failure, such as an inactive tunnel. Other failures are thrown as `CommandError`.

An operation is not available over MCP until [the MCP catalog](../mcp/catalog.js) names it and explains it to agents.

Manager lifecycle, storage settings, commands for all sessions, proxy policy, and connectors are CLI commands that call their services directly.
