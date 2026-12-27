import { CommandError } from '../shared/command-error.js';
import { assertSessionId } from '../sessions/identity.js';
import { assertTemplateId } from '../templates/catalog.js';
import { TEMPLATE_COMMANDS } from '../templates/constants.js';
import { readJson } from './input.js';
import { operationResult } from './operation.js';

/**
 * @param {string[]} positionals
 * @param {Record<string, string | boolean | undefined>} values
 * @returns {import('../../types/templates.js').TemplateCliRequest | undefined}
 */
export function parseTemplateCommand(positionals, values) {
  if (positionals[0] !== 'templates') { return; }
  let command = positionals[1];
  if (!Object.hasOwn(TEMPLATE_COMMANDS, command || '')) {
    throw new CommandError('Use templates list, templates describe <TEMPLATE_ID>, or templates create <TEMPLATE_ID> <SESSION_ID>.');
  }
  let definition = TEMPLATE_COMMANDS[/** @type {keyof typeof TEMPLATE_COMMANDS} */ (command)];
  let allowed = /** @type {string[]} */ (definition.options);
  let length = command === 'list' ? 2 : command === 'describe' ? 3 : 4;
  if (positionals.length !== length || Object.entries(values).some(([
    key,
    value,
  ]) => !allowed.includes(key) || value === '')) {
    throw new CommandError(`Usage: symbiote-agui ${definition.usage}`);
  }
  if (command === 'list') {
    return {
      kind: 'template',
      command,
      query: /** @type {string | undefined} */ (values.query),
    };
  }
  let templateId = positionals[2];
  assertTemplateId(templateId);
  if (command === 'describe') {
    return {
      kind: 'template',
      command,
      templateId,
    };
  }
  let sessionId = positionals[3];
  assertSessionId(sessionId);
  return {
    kind: 'template',
    command: 'create',
    templateId,
    sessionId,
    config: /** @type {string | undefined} */ (values.config),
  };
}

/** @param {import('../../types/templates.js').TemplateCliRequest} request */
export async function runTemplateCommand(request) {
  if (request.command === 'list') {
    return operationResult('list_templates', {
      query: request.query,
    });
  }
  let { templateId } = request;
  if (request.command === 'describe') {
    return operationResult('describe_template', {
      templateId,
    });
  }
  return operationResult('create_from_template', {
    templateId,
    sessionId: request.sessionId,
    configuration: request.config === undefined
      ? undefined
      : await readJson(request.config, 'Template configuration must be valid JSON.'),
  });
}
