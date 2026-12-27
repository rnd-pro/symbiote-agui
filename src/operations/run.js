import { OPERATIONS } from './catalog.js';

/**
 * Callers check the input: MCP against the schema, the CLI while parsing its arguments.
 * @template {import('../../types/operations.js').OperationName} Name
 * @param {Name} name
 * @param {import('../../types/operations.js').OperationInput<Name>} input
 * @param {AbortSignal} [signal] Ends an operation that waits.
 * @returns {Promise<import('../../types/operations.js').OperationOutcome<Name>>}
 */
export async function runOperation(name, input, signal) {
  let operation = /** @type {import('../../types/operations.js').Operation<any, any>} */ (OPERATIONS[name]);
  let result = await operation.run(input, signal);
  return {
    result,
    error: operation.problem?.(result),
  };
}
