import { startSession } from '../sessions/start.js';
import { statusSession, stopSession, readEvents, readEventsAfter } from '../sessions/lifecycle.js';
import { openSession, showInterface } from '../sessions/open.js';
import { sessionOverview } from '../sessions/all.js';
import { insertMarkup, updateState } from '../sessions/insert.js';
import { clearSession } from '../sessions/clear.js';
import { renameSession } from '../sessions/rename.js';
import { shareSession } from '../sessions/share.js';
import { checkSessionTunnel, renewSessionTunnel, tunnelProblem } from '../sessions/tunnel.js';
import { ERROR_CODE } from '../shared/constants.js';
import { OPERATION_RISK } from './constants.js';
import { CURSOR_SCHEMA, SESSION_ID_SCHEMA, inputSchema, sessionSchema } from './schema.js';

/** @satisfies {Record<string, import('../../types/operations.js').Operation<import('../../types/operations.js').SessionInput, any>>} */
export let SESSION_OPERATIONS = {
  start_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => startSession(sessionId),
  },
  open_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      openPage: {
        type: 'boolean',
        description: 'Open the page in the default browser unless one is connected. Default: true.',
      },
    }, []),
    /** @param {import('../../types/operations.js').SessionInput & { openPage?: boolean }} input */
    run: ({ sessionId, openPage }) => openSession(sessionId, openPage),
  },
  show: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      html: {
        type: 'string',
        description: 'HTML fragment, up to 1 MiB. An empty string clears the interface. If you write this call in JavaScript, a template literal evaluates ${ and the call fails: write a price as &#36;{{price}}, or pass file.',
      },
      file: {
        type: 'string',
        description: 'Absolute path of an .html file, instead of html.',
      },
    }, []),
    /** @param {import('../../types/operations.js').SessionInput & { html?: string; file?: string }} input */
    run: ({ sessionId, ...source }) => showInterface(sessionId, source),
    problem: ({ warnings }) => warnings ? {
      code: ERROR_CODE.INVALID_INPUT,
      message: warnings.join(' '),
    } : undefined,
  },
  get_status: {
    risk: OPERATION_RISK.READ,
    inputSchema: inputSchema({
      sessionId: {
        ...SESSION_ID_SCHEMA,
        description: 'Session to check. Omit it to list every session of the project.',
      },
    }, []),
    /** @param {Partial<import('../../types/operations.js').SessionInput>} input */
    run: async ({ sessionId }) => sessionId === undefined ? sessionOverview() : statusSession(sessionId),
  },
  stop_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => stopSession(sessionId),
  },
  clear_session: {
    risk: OPERATION_RISK.DESTRUCTIVE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => clearSession(sessionId),
  },
  rename_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      destinationSessionId: SESSION_ID_SCHEMA,
    }),
    /** @param {import('../../types/operations.js').SessionInput & { destinationSessionId: string }} input */
    run: ({ sessionId, destinationSessionId }) => renameSession(sessionId, destinationSessionId),
    problem: (result) => result.ok ? undefined : result.error,
  },
  share_session: {
    risk: OPERATION_RISK.PUBLIC,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => shareSession(sessionId),
  },
  renew_tunnel: {
    risk: OPERATION_RISK.PUBLIC,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => renewSessionTunnel(sessionId),
    problem: tunnelProblem,
  },
  check_tunnel: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => checkSessionTunnel(sessionId),
    problem: tunnelProblem,
  },
  insert_markup: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      html: {
        type: 'string',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { html: string }} input */
    run: ({ sessionId, html }) => insertMarkup(sessionId, html),
  },
  update_state: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      selector: {
        type: 'string',
        minLength: 1,
        description: 'CSS selector of the component.',
      },
      values: {
        type: 'object',
        description: 'New values by state key.',
      },
      method: {
        enum: [
          'set$',
          'add$',
        ],
        description: 'set$ changes existing keys and is the default. add$ also creates new ones.',
      },
      rewrite: {
        type: 'boolean',
        description: 'Let add$ overwrite existing keys.',
      },
    }, [
      'selector',
      'values',
    ]),
    /** @param {import('../../types/operations.js').SessionInput & Partial<import('../../types/transport.js').StateUpdate>} input */
    run: ({ sessionId, ...update }) => updateState(sessionId, update),
  },
  /** Returns each event once to readers that keep no cursor. */
  take_events: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => readEvents(sessionId),
  },
  read_events: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema({
      cursor: CURSOR_SCHEMA,
    }, []),
    /** @param {import('../../types/operations.js').SessionInput & { cursor?: string }} input */
    run: ({ sessionId, cursor }) => readEventsAfter(sessionId, cursor),
  },
};
