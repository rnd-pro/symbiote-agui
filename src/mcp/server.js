import { readFile } from 'node:fs/promises';
import { McpServer, fromJsonSchema } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { OPERATIONS } from '../operations/catalog.js';
import { OPERATION_RISK } from '../operations/constants.js';
import { runOperation } from '../operations/run.js';
import { CommandError } from '../shared/command-error.js';
import { ERROR_CODE } from '../shared/constants.js';
import { errorMessage } from '../shared/system-error.js';
import { MCP_TOOLS } from './catalog.js';

/**
 * @param {keyof typeof MCP_TOOLS} name
 * @param {any} input
 * @returns {Promise<import('@modelcontextprotocol/server').CallToolResult>}
 */
async function callOperation(name, input) {
  try {
    let {
      result,
      error,
    } = await runOperation(name, input);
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
  let server = new McpServer({ name: metadata.name, version: metadata.version });
  for (let [key, { description }] of Object.entries(MCP_TOOLS)) {
    let name = /** @type {keyof typeof MCP_TOOLS} */ (key);
    let { inputSchema, risk } = OPERATIONS[name];
    let readOnly = risk === OPERATION_RISK.READ;
    server.registerTool(name, {
      description,
      inputSchema: fromJsonSchema(/** @type {import('@modelcontextprotocol/server').JsonSchemaType} */ (inputSchema)),
      annotations: {
        readOnlyHint: readOnly,
        openWorldHint: !readOnly,
      },
    }, (input) => callOperation(name, input));
  }
  return server;
}

export async function startMcpServer() {
  let metadata = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  return serveStdio(() => createServer(metadata), {
    onerror: (error) => console.error(error.message),
  });
}
