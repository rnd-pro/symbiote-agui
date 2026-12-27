import { openSessionPage } from '../browser/open.js';
import { readMarkup } from '../markup/read-input.js';
import { requireInputSession } from '../sessions/insert.js';
import { assertSaved } from '../sessions/cache.js';
import { CommandError } from '../shared/command-error.js';
import { ERROR_CODE, EXIT_CODE } from '../shared/constants.js';
import { errorMessage } from '../shared/system-error.js';
import { parseJson } from './input.js';
import { operationResult } from './operation.js';
import { callTool } from './tools.js';

/** @param {import('../../types/cli.js').SessionCliRequest} request */
async function start({ sessionId, tunnel, open }) {
  let status = await operationResult('start_session', {
    sessionId,
  });
  if (tunnel) {
    try {
      status = {
        ...status,
        ...await operationResult('share_session', {
          sessionId,
        }),
      };
    } catch (error) {
      throw new CommandError(`${errorMessage(error)} The local session remains running. Use status, share, or stop for ${sessionId}.`, ERROR_CODE.TUNNEL_FAILED, EXIT_CODE.RUNTIME_ERROR);
    }
  }
  return open ? {
    ...status,
    ...await openSessionPage(status),
  } : status;
}

/**
 * Reports a stopped session at once instead of waiting for piped input.
 * @param {import('../../types/cli.js').SessionCliRequest} request
 */
async function readSessionInput({ sessionId, file }) {
  await requireInputSession(sessionId);
  return readMarkup(file);
}

/** @param {import('../../types/cli.js').SessionCliRequest} request */
async function describe({ sessionId, file }) {
  if (file === undefined) {
    return operationResult('describe_session', {
      sessionId,
    });
  }
  await assertSaved(sessionId);
  return operationResult('set_description', {
    sessionId,
    description: await readMarkup(file),
  });
}

/** @param {import('../../types/cli.js').SessionCliRequest} request */
export async function runSessionCommand(request) {
  let {
    sessionId,
    file,
    pageId,
  } = request;
  let target = {
    sessionId,
  };
  let handlers = {
    save: async () => operationResult('save_session', {
      sessionId,
      html: file === undefined ? undefined : await readMarkup(file),
    }),
    describe: () => describe(request),
    sync: () => operationResult(request.resetData ? 'reset_session_data' : 'sync_session', target),
    start: () => start(request),
    status: () => operationResult('get_status', target),
    stop: () => operationResult('stop_session', target),
    clear: () => operationResult('clear_session', target),
    share: () => operationResult('share_session', target),
    'tunnel renew': () => operationResult('renew_tunnel', target),
    'tunnel check': () => operationResult('check_tunnel', target),
    insert: async () => operationResult('insert_markup', {
      sessionId,
      html: await readSessionInput(request),
    }),
    update: async () => operationResult('update_state', {
      sessionId,
      update: parseJson(await readSessionInput(request), 'Command input must be valid JSON.'),
    }),
    events: () => operationResult('read_events', target),
    pages: () => operationResult('list_pages', target),
    tools: () => operationResult('list_tools', {
      sessionId,
      pageId,
    }),
    call: () => callTool(sessionId, file),
  };
  return handlers[request.command]();
}
