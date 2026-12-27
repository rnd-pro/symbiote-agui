import { runOperation } from '../operations/run.js';

/**
 * @template {import('../../types/operations.js').OperationName} Name
 * @param {Name} name
 * @param {import('../../types/operations.js').OperationInput<Name>} input
 * @returns {Promise<import('../../types/cli.js').CliOutcome<import('../../types/operations.js').OperationResult<Name>>>}
 */
export async function operationResult(name, input) {
  let {
    result,
    error,
  } = await runOperation(name, input);
  return {
    ok: !error,
    ...result,
    ...(error ? {
      error,
    } : {}),
  };
}
