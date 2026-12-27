import { requestSession } from '../sessions/client.js';
import { CONTROL_TIMEOUT_MS } from '../sessions/constants.js';
import { requireRunningSession } from '../sessions/store.js';
import { FEEDBACK_LIMITS, WAIT_STATE } from './constants.js';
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

/**
 * Short requests keep the worker free of abandoned waits and notice a stopped session.
 * @param {string} sessionId
 * @param {string | undefined} cursor
 * @param {number} waitSeconds
 * @param {AbortSignal} [signal]
 */
export async function waitForFeedback(sessionId, cursor, waitSeconds, signal) {
  let record = await requireFeedbackSession(sessionId);
  let deadline = Date.now() + waitSeconds * 1_000;
  while (true) {
    let timeoutMs = Math.max(0, Math.min(FEEDBACK_LIMITS.waitMs, deadline - Date.now()));
    let { feedbackBatch } = await requestSession(record, 'feedback/wait', timeoutMs + CONTROL_TIMEOUT_MS, JSON.stringify({
      cursor,
      timeoutMs,
    }), signal);
    let batch = /** @type {import('../../types/feedback.js').FeedbackBatch} */ (feedbackBatch);
    if (batch.state !== WAIT_STATE.WAITING || Date.now() >= deadline) {
      return {
        sessionId,
        delivery: batch.state === WAIT_STATE.CLOSED ? 'off' : 'on',
        ...batch,
      };
    }
    cursor = batch.cursor;
  }
}

/**
 * @param {string} sessionId
 * @param {string} submissionId
 */
export async function completeFeedback(sessionId, submissionId) {
  await requestSession(await requireFeedbackSession(sessionId), 'feedback/complete', undefined, JSON.stringify({
    submissionId,
  }));
  return {
    sessionId,
    submissionId,
    completed: true,
  };
}
