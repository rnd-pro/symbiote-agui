import { INSERT_TIMEOUT_MS } from '../markup/constants.js';
import { requestSession } from './client.js';
import { requireRunningSession } from './store.js';

/** @param {string} sessionId */
export function requireInputSession(sessionId) {
  return requireRunningSession(sessionId, `Session ${sessionId} is stopped. Start it before inserting markup.`);
}

/**
 * @param {string} sessionId
 * @param {string} html
 */
export async function insertMarkup(sessionId, html) {
  return requestSession(await requireInputSession(sessionId), 'insert', INSERT_TIMEOUT_MS, html);
}

/**
 * @param {string} sessionId
 * @param {unknown} update Validated by the worker.
 */
export async function updateState(sessionId, update) {
  return requestSession(await requireInputSession(sessionId), 'update', INSERT_TIMEOUT_MS, JSON.stringify(update));
}
