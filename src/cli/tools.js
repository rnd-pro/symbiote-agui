import { CommandError } from '../shared/command-error.js';
import { readJson } from './input.js';
import { operationResult } from './operation.js';

/**
 * @param {string} sessionId
 * @param {string | undefined} file
 */
export async function callTool(sessionId, file) {
  let input = await readJson(file, 'Tool call input must be valid JSON.');
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new CommandError('Tool call input must be an object with pageId, discoveryId, name, and input.');
  }
  return operationResult('call_tool', {
    ...input,
    sessionId,
  });
}
