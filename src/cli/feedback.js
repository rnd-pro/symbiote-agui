import { CommandError } from '../shared/command-error.js';
import { assertSessionId } from '../sessions/identity.js';
import { readMarkup } from '../markup/read-input.js';
import { FEEDBACK_LIMITS } from '../feedback/constants.js';
import { requireFeedbackSession } from '../feedback/service.js';
import { text } from '../feedback/validate-shape.js';
import { FEEDBACK_COMMANDS } from './commands.js';
import { parseJson } from './input.js';
import { operationResult } from './operation.js';

/**
 * @param {string[]} positionals
 * @param {Record<string, string | boolean | undefined>} values
 * @returns {import('../../types/cli.js').FeedbackCliRequest | undefined}
 */
export function parseFeedbackCommand(positionals, values) {
  if (positionals[0] !== 'feedback') { return; }
  let command = positionals[1];
  let sessionId = positionals[2];
  let definition = FEEDBACK_COMMANDS[/** @type {keyof typeof FEEDBACK_COMMANDS} */ (command)];
  if (!Object.hasOwn(FEEDBACK_COMMANDS, command) || positionals.length !== 3 || !sessionId
    || Object.entries(values).some(([
      key,
      value,
    ]) => !(/** @type {readonly string[]} */ (definition.options)).includes(key) || value === '')) {
    throw new CommandError(`Usage: symbiote-agui ${Object.values(FEEDBACK_COMMANDS).map((entry) => entry.usage).join(' | ')}`);
  }
  assertSessionId(sessionId);
  if (command === 'check') {
    text(values.conversation);
    return {
      kind: 'feedback',
      command,
      sessionId,
      conversationId: values.conversation,
    };
  }
  return command === 'configure' ? { kind: 'feedback', command, sessionId, file: /** @type {string | undefined} */ (values.file) }
    : { kind: 'feedback', command: /** @type {'status' | 'disable'} */ (command), sessionId };
}

/** @param {string | undefined} file */
async function readConfiguration(file) {
  let source;
  try { source = await readMarkup(file, process.stdin, FEEDBACK_LIMITS.bytes); }
  catch { throw new CommandError('Could not read private feedback configuration.'); }
  return parseJson(source, 'Feedback configuration must be valid JSON.');
}

/** @param {import('../../types/cli.js').FeedbackCliRequest} request */
export async function runFeedbackCommand(request) {
  let { sessionId } = request;
  if (request.command === 'check') {
    return operationResult('check_feedback', {
      sessionId,
      conversationId: request.conversationId,
    });
  }
  if (request.command === 'configure') {
    await requireFeedbackSession(sessionId);
    return operationResult('configure_feedback', {
      sessionId,
      configuration: await readConfiguration(request.file),
    });
  }
  return operationResult(request.command === 'status' ? 'get_feedback' : 'disable_feedback', {
    sessionId,
  });
}
