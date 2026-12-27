import { SHUTDOWN_TIMEOUT_MS, SESSION_STATE } from './constants.js';
import { requestSession } from './client.js';
import { isProcessAlive, readSession, releaseSession, requireRunningSession } from './store.js';
import { checkTunnelActivity } from '../tunnel/activity.js';
import { assetStatus } from '../assets/status.js';

/**
 * @param {string} sessionId
 * @param {boolean} [checkTunnel]
 * @returns {Promise<import('../../types/session.js').SessionStatus>}
 */
export async function statusSession(sessionId, checkTunnel = true) {
  let record = await readSession(sessionId);

  if (!record || !isProcessAlive(record.pid)) {
    return {
      sessionId,
      state: SESSION_STATE.STOPPED,
      active: false,
      assets: assetStatus(sessionId),
    };
  }

  let status = await requestSession(record, 'status');
  status.assets ??= assetStatus(sessionId);
  if (checkTunnel && status.tunnel) { status = await checkTunnelActivity(status); }
  return { ...status, pid: record.pid, active: status.state !== SESSION_STATE.STOPPED };
}

/** @param {string} sessionId */
export async function stopSession(sessionId) {
  let record = await readSession(sessionId);

  if (!record) {
    return { sessionId, state: SESSION_STATE.STOPPED };
  }

  if (!isProcessAlive(record.pid)) {
    await releaseSession(record);
    return { sessionId, state: SESSION_STATE.STOPPED };
  }

  return requestSession(record, 'stop', SHUTDOWN_TIMEOUT_MS * 3);
}

/** @param {string} sessionId */
export async function readEvents(sessionId) {
  let record = await readSession(sessionId);
  if (!record || !isProcessAlive(record.pid)) {
    return { sessionId, state: SESSION_STATE.STOPPED, events: [], dropped: 0 };
  }
  return requestSession(record, 'events');
}

/**
 * Reads events without removing them.
 * @param {string} sessionId
 * @param {string} [cursor]
 */
export async function readEventsAfter(sessionId, cursor) {
  let record = await requireRunningSession(sessionId, 'Events require a running session.');
  let {
    events = [],
    dropped = 0,
    cursor: next,
  } = await requestSession(record, 'events/read', undefined, JSON.stringify({
    cursor,
  }));
  return {
    sessionId,
    cursor: next,
    dropped,
    events,
  };
}
