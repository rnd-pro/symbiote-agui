/** Operations that agents can use over MCP, with the text that explains them. */
export let MCP_TOOLS = Object.freeze({
  guide: {
    description: 'Read the AGUI workflow and trust rules, or one topic of the component and feature reference as Markdown. Read a topic before you use what it covers. A link such as ./layout.md#components names the topic layout.',
  },
  open_session: {
    description: 'Start, restore, or reuse a named session and open its page in the user\'s browser. A running session is reused as it is. saved: true means that it already holds an interface.',
  },
  show: {
    description: 'Publish an HTML fragment as the interface of a session, starting the session when needed. Replaces the whole interface and its state, and saves it. For small changes use update_state. delivery: "queued" means that no page is open yet.',
  },
  update_state: {
    description: 'Change state values of one Symbiote component on the open pages without replacing the interface. The values are not saved.',
  },
  get_status: {
    description: 'Check one session, or list all sessions of the project with their links and connected pages.',
  },
  list_pages: {
    description: 'List connected pages for an AGUI session, including user/viewer roles when shared. Use page IDs to select an interactive tab.',
  },
  list_tools: {
    description: 'Discover current Symbiote tools and input schemas on one AGUI page. If pageId is omitted, exactly one interactive page must be connected; shared-session viewers are ignored. Reuse the returned pageId and discoveryId for calls.',
  },
  call_tool: {
    description: 'Invoke one discovered Symbiote tool on one page. Validate input against its discovered schema. Rediscover after catalog changes. A timeout or disconnection may leave the outcome unknown; do not retry automatically.',
  },
});
