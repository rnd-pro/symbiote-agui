import { requestSession } from './client.js';
import { requireRunningSession } from './store.js';
import { TUNNEL_REQUEST_TIMEOUT_MS } from '../tunnel/constants.js';

/** @param {string} sessionId */
export async function shareSession(sessionId) {
  let record = await requireRunningSession(sessionId, `Start session ${sessionId} before sharing it.`);
  return requestSession(record, 'share', TUNNEL_REQUEST_TIMEOUT_MS);
}
