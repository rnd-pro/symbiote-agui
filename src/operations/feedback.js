import { checkFeedback, configureFeedback, disableFeedback, getFeedback } from '../feedback/service.js';
import { ERROR_CODE } from '../shared/constants.js';
import { OPERATION_RISK } from './constants.js';
import { sessionSchema } from './schema.js';

let notReady = {
  configure: 'Feedback is not configured. Establish delivery to the current chat before making changes.',
  reconnect: 'Feedback is not ready. Reestablish delivery to the current chat before making changes.',
  restart: 'This worker belongs to another conversation. Preserve drafts and obtain approval for a new worker instance before reconnecting.',
  none: 'Feedback readiness could not be verified.',
};

/** @satisfies {Record<string, import('../../types/operations.js').Operation<import('../../types/operations.js').SessionInput, import('../../types/session.js').SessionStatus>>} */
export let FEEDBACK_OPERATIONS = {
  get_feedback: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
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
  disable_feedback: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    run: ({ sessionId }) => disableFeedback(sessionId),
  },
};
