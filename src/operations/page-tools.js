import { requestTools, isToolError } from '../tools/client.js';
import { ERROR_CODE } from '../shared/constants.js';
import { OPERATION_RISK } from './constants.js';
import { sessionSchema } from './schema.js';

let pageId = {
  type: 'string',
  minLength: 1,
  description: 'Connection ID returned by list_pages or list_tools.',
};

/** @satisfies {Record<string, import('../../types/operations.js').Operation<any, import('../../types/tools.js').SessionToolResponse>>} */
export let PAGE_TOOL_OPERATIONS = {
  list_pages: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => requestTools(sessionId, {
      action: 'pages',
    }),
  },
  list_tools: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema({
      pageId,
    }, []),
    /** @param {import('../../types/operations.js').SessionInput & { pageId?: string }} input */
    run: ({ sessionId, pageId }) => requestTools(sessionId, {
      action: 'tools',
      pageId,
    }),
  },
  call_tool: {
    risk: OPERATION_RISK.PAGE_DEFINED,
    inputSchema: sessionSchema({
      pageId,
      discoveryId: {
        type: 'string',
        minLength: 1,
      },
      name: {
        type: 'string',
        minLength: 1,
        description: 'The exact discovered Symbiote tool name.',
      },
      input: {
        type: 'object',
        description: 'Arguments matching the discovered inputSchema.',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & Omit<Extract<import('../../types/tools.js').ToolRequest, { action: 'call' }>, 'action'>} input */
    run: ({ sessionId, ...call }) => requestTools(sessionId, {
      ...call,
      action: 'call',
    }),
    problem: (response) => response.action === 'call' && isToolError(response.result) ? {
      code: ERROR_CODE.TOOL_FAILED,
      message: 'The page tool reported an error. See result for details.',
    } : undefined,
  },
};
