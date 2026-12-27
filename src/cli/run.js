import { readFile } from 'node:fs/promises';
import { openSessionPage } from '../browser/open.js';
import { runProxyCommand } from '../proxy/service.js';
import { runAllSessions } from '../sessions/all.js';
import { CommandError } from '../shared/command-error.js';
import { ERROR_CODE, EXIT_CODE } from '../shared/constants.js';
import { runAssetCommand } from './assets.js';
import { HELP } from './commands.js';
import { runConnectorRequest } from './connectors.js';
import { runFeedbackCommand } from './feedback.js';
import { runLibraryCommand } from './library.js';
import { runMetadataCommand } from './metadata.js';
import { operationResult } from './operation.js';
import { parseCommand } from './parse.js';
import { runSessionCommand } from './sessions.js';
import { runTemplateCommand } from './templates.js';

/** @param {{ command: import('../../types/cli.js').ManagerCommand; open: boolean }} request */
async function runManagerCommand(request) {
  let { startManager, statusManager, stopManager, restartManager } = await import('../manager/lifecycle.js');
  let operations = {
    start: () => startManager(request.open),
    status: statusManager,
    stop: stopManager,
    restart: () => restartManager(request.open),
  };
  return {
    ok: true,
    ...await operations[request.command](),
  };
}

/** @param {{ command: import('../../types/cli.js').AllSessionsCommand; open?: boolean }} request */
async function runAllCommand(request) {
  let result = await runAllSessions(request.command);
  if (request.command === 'start all' && request.open) {
    result.sessions = await Promise.all(result.sessions.map(async (session) => session.ok
      ? { ...session, ...await openSessionPage(session) }
      : session));
  }
  return result;
}

/** @param {import('../../types/proxy.js').ProxyCliRequest} request */
async function runProxyRequest(request) {
  return {
    ok: true,
    ...await runProxyCommand(request),
  };
}

/** @param {import('../../types/operations.js').OperationInput<'rename_session'>} request */
function runRenameCommand({ sessionId, destinationSessionId }) {
  return operationResult('rename_session', {
    sessionId,
    destinationSessionId,
  });
}

let handlers = {
  command: runSessionCommand,
  all: runAllCommand,
  library: runLibraryCommand,
  metadata: runMetadataCommand,
  feedback: runFeedbackCommand,
  assets: runAssetCommand,
  template: runTemplateCommand,
  connector: runConnectorRequest,
  manager: runManagerCommand,
  proxy: runProxyRequest,
  rename: runRenameCommand,
};

/** @param {Pick<import('../../types/cli.js').CliOutcome<{}>, 'ok' | 'error'>} result */
function printResult(result) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  return result.ok ? EXIT_CODE.SUCCESS : EXIT_CODE.RUNTIME_ERROR;
}

async function serveMcp() {
  try {
    let { startMcpServer } = await import('../mcp/server.js');
    await startMcpServer();
    return EXIT_CODE.SUCCESS;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return EXIT_CODE.RUNTIME_ERROR;
  }
}

/**
 * @param {string[]} args
 * @returns {Promise<import('../../types/cli.js').ExitCode>}
 */
export async function run(args) {
  try {
    let request = parseCommand(args);
    if (request.kind === 'mcp') { return await serveMcp(); }
    if (request.kind === 'help') {
      process.stdout.write(`${HELP}\n`);
      return EXIT_CODE.SUCCESS;
    }
    if (request.kind === 'version') {
      let metadata = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
      process.stdout.write(`${metadata.version}\n`);
      return EXIT_CODE.SUCCESS;
    }
    let handler = /** @type {(request: import('../../types/cli.js').CliRequest) => Promise<{ ok: boolean }>} */ (handlers[request.kind]);
    return printResult(await handler(request));
  } catch (error) {
    let failure = error instanceof CommandError
      ? error
      : new CommandError('Unexpected CLI failure.', ERROR_CODE.INTERNAL_ERROR, EXIT_CODE.RUNTIME_ERROR);
    if (failure !== error) { console.error(error); }
    printResult({
      ok: false,
      error: {
        code: failure.code,
        message: failure.message,
      },
    });
    return failure.exitCode;
  }
}
