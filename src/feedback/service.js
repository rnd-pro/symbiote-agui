import { requestSession } from '../sessions/client.js';
import { requireRunningSession } from '../sessions/store.js';
import { text } from './validate-shape.js';

/** @param {string} sessionId */
export function requireFeedbackSession(sessionId) {
  return requireRunningSession(sessionId, 'Feedback requires a running session.');
}

/** @param {string} sessionId */
export async function getFeedback(sessionId) {
  return requestSession(await requireFeedbackSession(sessionId), 'feedback');
}

/**
 * @param {string} sessionId
 * @param {string} conversationId
 */
export async function checkFeedback(sessionId, conversationId) {
  let record = await requireFeedbackSession(sessionId);
  text(conversationId);
  return requestSession(record, 'feedback/check', undefined, JSON.stringify({
    sessionId: record.sessionId,
    instanceId: record.instanceId,
    conversationId,
  }));
}

/**
 * @param {string} sessionId
 * @param {unknown} configuration Validated by the worker.
 */
export async function configureFeedback(sessionId, configuration) {
  return requestSession(await requireFeedbackSession(sessionId), 'feedback/configure', undefined, JSON.stringify(configuration));
}

/** @param {string} sessionId */
export async function disableFeedback(sessionId) {
  let record = await requireFeedbackSession(sessionId);
  return requestSession(record, 'feedback/disable', undefined, JSON.stringify({
    sessionId: record.sessionId,
    instanceId: record.instanceId,
  }));
}
