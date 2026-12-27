import { SESSION_ID_PATTERN } from '../sessions/constants.js';

let sessionId = {
  type: 'string',
  pattern: SESSION_ID_PATTERN.source,
  description: 'The named AGUI session used with the CLI.',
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
    sessionId,
    ...properties,
  }, [
    'sessionId',
    ...required,
  ]);
}
