import { SESSION_ID_PATTERN } from '../sessions/constants.js';

export let SESSION_ID_SCHEMA = {
  type: 'string',
  pattern: SESSION_ID_PATTERN.source,
  description: 'Session name. Use a short, descriptive one and keep it for the same interface.',
};

export let CURSOR_SCHEMA = {
  type: 'string',
  description: 'cursor of the previous result. Omit it to start from the oldest entry that is still available.',
};

/**
 * @param {Record<string, object>} properties
 * @param {string[]} [required]
 * @returns {import('../../types/operations.js').InputSchema}
 */
export function inputSchema(properties, required = Object.keys(properties)) {
  return {
    type: 'object',
    properties,
    required,
    additionalProperties: false,
  };
}

/**
 * @param {Record<string, object>} [properties]
 * @param {string[]} [required]
 */
export function sessionSchema(properties = {}, required = Object.keys(properties)) {
  return inputSchema({
    sessionId: SESSION_ID_SCHEMA,
    ...properties,
  }, [
    'sessionId',
    ...required,
  ]);
}
