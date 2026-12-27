import { readFile } from 'node:fs/promises';
import { McpServer, fromJsonSchema } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { withProject } from '../config/project.js';
import { OPERATIONS } from '../operations/catalog.js';
import { OPERATION_RISK } from '../operations/constants.js';
import { runOperation } from '../operations/run.js';
import { CommandError } from '../shared/command-error.js';
import { ERROR_CODE } from '../shared/constants.js';
import { errorMessage } from '../shared/system-error.js';
import { MCP_TOOLS } from './catalog.js';
import { INSTRUCTIONS } from './instructions.js';

const ANNOTATIONS = Object.freeze({
  [OPERATION_RISK.READ]: {
    readOnlyHint: true,
    openWorldHint: false,
  },
  [OPERATION_RISK.CHANGE]: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: false,
  },
  [OPERATION_RISK.PAGE_DEFINED]: {
    readOnlyHint: false,
    openWorldHint: true,
  },
  [OPERATION_RISK.PUBLIC]: {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  },
  [OPERATION_RISK.DESTRUCTIVE]: {
    readOnlyHint: false,
    destructiveHint: true,
    openWorldHint: false,
  },
});

let project = {
  type: 'string',
  description: 'Absolute path of the project directory the user works in. Pass the same one in every call.',
};

/**
 * @param {keyof typeof MCP_TOOLS} name
 * @param {any} input
 * @param {AbortSignal} signal Aborted when the client cancels the call.
 * @returns {Promise<import('@modelcontextprotocol/server').CallToolResult>}
 */
async function callOperation(name, { project, ...input }, signal) {
  try {
    let {
      result,
      error,
    } = await withProject(project, () => runOperation(name, input, signal));
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
      structuredContent: result,
      isError: !!error,
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: {
              code: error instanceof CommandError ? error.code : ERROR_CODE.TOOL_FAILED,
              message: errorMessage(error),
            },
          }),
        },
      ],
      isError: true,
    };
  }
}

/** @param {{ name: string; version: string }} metadata */
function createServer(metadata) {
  let server = new McpServer({
    name: metadata.name,
    version: metadata.version,
  }, {
    instructions: INSTRUCTIONS,
  });
  for (let [key, { description }] of Object.entries(MCP_TOOLS)) {
    let name = /** @type {keyof typeof MCP_TOOLS} */ (key);
    let { inputSchema, risk } = OPERATIONS[name];
    server.registerTool(name, {
      description,
      inputSchema: fromJsonSchema(/** @type {import('@modelcontextprotocol/server').JsonSchemaType} */ ({
        ...inputSchema,
        properties: {
          ...inputSchema.properties,
          project,
        },
      })),
      annotations: ANNOTATIONS[risk],
    }, (input, context) => callOperation(name, input, context.mcpReq.signal));
  }
  return server;
}

export async function startMcpServer() {
  let metadata = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  return serveStdio(() => createServer(metadata), {
    onerror: (error) => console.error(error.message),
  });
}
