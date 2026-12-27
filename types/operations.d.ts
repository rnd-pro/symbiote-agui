import type { OPERATIONS } from '../src/operations/catalog.js';
import type { OPERATION_RISK } from '../src/operations/constants.js';
import type { CommandFailure } from './cli.js';

export type OperationRisk = typeof OPERATION_RISK[keyof typeof OPERATION_RISK];

export interface InputSchema {
  type: 'object';
  properties: Record<string, object>;
  required: string[];
  additionalProperties: false;
}

export interface Operation<Input, Result> {
  risk: OperationRisk;
  inputSchema: InputSchema;
  run(input: Input, signal?: AbortSignal): Promise<Result>;
  /** Describes a completed operation whose result still means failure. */
  problem?(result: Result): CommandFailure['error'] | undefined;
}

export interface SessionInput {
  sessionId: string;
}

export type OperationName = keyof typeof OPERATIONS;
export type OperationInput<Name extends OperationName> = Parameters<typeof OPERATIONS[Name]['run']>[0];
export type OperationResult<Name extends OperationName> = Awaited<ReturnType<typeof OPERATIONS[Name]['run']>>;

export interface OperationOutcome<Name extends OperationName = OperationName> {
  result: OperationResult<Name>;
  error?: CommandFailure['error'];
}
