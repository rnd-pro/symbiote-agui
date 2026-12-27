import { startSession } from '../sessions/start.js';
import { statusSession, stopSession, readEvents } from '../sessions/lifecycle.js';
import { insertMarkup, updateState } from '../sessions/insert.js';
import { clearSession } from '../sessions/clear.js';
import { renameSession } from '../sessions/rename.js';
import { shareSession } from '../sessions/share.js';
import { checkSessionTunnel, renewSessionTunnel, tunnelProblem } from '../sessions/tunnel.js';
import { OPERATION_RISK } from './constants.js';
import { sessionSchema } from './schema.js';

/** @satisfies {Record<string, import('../../types/operations.js').Operation<import('../../types/operations.js').SessionInput, any>>} */
export let SESSION_OPERATIONS = {
  start_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => startSession(sessionId),
  },
  get_status: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => statusSession(sessionId),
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
      destinationSessionId: sessionSchema().properties.sessionId,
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
      update: {
        type: 'object',
        description: 'Component state as { selector, values, method?: "set$" | "add$", rewrite?: boolean }.',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { update: unknown }} input */
    run: ({ sessionId, update }) => updateState(sessionId, update),
  },
  /** Reading removes the returned events from the buffer. */
  read_events: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => readEvents(sessionId),
  },
};
