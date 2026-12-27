/** Operations that agents can use over MCP, with the text that explains them. */
export let MCP_TOOLS = Object.freeze({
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
