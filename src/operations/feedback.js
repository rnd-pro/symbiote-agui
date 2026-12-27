import { checkFeedback, completeFeedback, configureFeedback, disableFeedback, getFeedback, waitForFeedback } from '../feedback/service.js';
import { FEEDBACK_LIMITS } from '../feedback/constants.js';
import { ERROR_CODE } from '../shared/constants.js';
import { OPERATION_RISK } from './constants.js';
import { CURSOR_SCHEMA, sessionSchema } from './schema.js';

let notReady = {
  configure: 'Feedback is not configured. Establish delivery to the current chat before making changes.',
  reconnect: 'Feedback is not ready. Reestablish delivery to the current chat before making changes.',
  restart: 'This worker belongs to another conversation. Preserve drafts and obtain approval for a new worker instance before reconnecting.',
  none: 'Feedback readiness could not be verified.',
};

/** @satisfies {Record<string, import('../../types/operations.js').Operation<any, any>>} */
export let FEEDBACK_OPERATIONS = {
  get_feedback: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => getFeedback(sessionId),
  },
  check_feedback: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema({
      conversationId: {
        type: 'string',
        minLength: 1,
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { conversationId: string }} input */
    run: ({ sessionId, conversationId }) => checkFeedback(sessionId, conversationId),
    /** @param {import('../../types/session.js').SessionStatus} result */
    problem: ({ feedbackCheck }) => feedbackCheck?.ready ? undefined : {
      code: ERROR_CODE.FEEDBACK_NOT_READY,
      message: notReady[feedbackCheck?.action || 'none'],
    },
  },
  configure_feedback: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      configuration: {
        type: 'object',
        description: 'Private delivery registration for the current worker.',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { configuration: unknown }} input */
    run: ({ sessionId, configuration }) => configureFeedback(sessionId, configuration),
  },
  /** Turns delivery on for the page, so it is more than a read. */
  wait_for_feedback: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      cursor: CURSOR_SCHEMA,
      waitSeconds: {
        type: 'integer',
        minimum: 0,
        maximum: FEEDBACK_LIMITS.maxWaitSeconds,
        default: FEEDBACK_LIMITS.defaultWaitSeconds,
        description: 'Longest wait. Use up to 240 in Codex, which cancels longer calls. Use 1500 in an interactive Claude Code session, which continues a long call in the background and wakes you with the result. Keep the default in other clients. 0 returns at once.',
      },
    }, []),
    /**
     * @param {import('../../types/operations.js').SessionInput & { cursor?: string; waitSeconds?: number }} input
     * @param {AbortSignal} [signal]
     */
    run: ({
      sessionId,
      cursor,
      waitSeconds = FEEDBACK_LIMITS.defaultWaitSeconds,
    }, signal) => waitForFeedback(sessionId, cursor, waitSeconds, signal),
  },
  complete_feedback: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      submissionId: {
        type: 'string',
        description: 'submissionId of the finished submission.',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { submissionId: string }} input */
    run: ({ sessionId, submissionId }) => completeFeedback(sessionId, submissionId),
  },
  disable_feedback: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => disableFeedback(sessionId),
  },
};
