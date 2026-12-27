import { OPERATIONS } from './catalog.js';

/**
 * Callers check the input: MCP against the schema, the CLI while parsing its arguments.
 * @template {import('../../types/operations.js').OperationName} Name
 * @param {Name} name
 * @param {import('../../types/operations.js').OperationInput<Name>} input
 * @returns {Promise<import('../../types/operations.js').OperationOutcome<Name>>}
 */
export async function runOperation(name, input) {
  let operation = /** @type {import('../../types/operations.js').Operation<any, any>} */ (OPERATIONS[name]);
  let result = await operation.run(input);
  return {
    result,
    error: operation.problem?.(result),
  };
}
