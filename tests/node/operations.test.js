import assert from 'node:assert/strict';
import test from 'node:test';
import { OPERATIONS } from '../../src/operations/catalog.js';
import { OPERATION_RISK } from '../../src/operations/constants.js';
import { runOperation } from '../../src/operations/run.js';
import { readCachedMarkup } from '../../src/sessions/cache.js';
import { stopSession } from '../../src/sessions/lifecycle.js';
import { validateSchema } from '../../src/shared/schema.js';
import { temporaryState } from './state-fixture.js';

let messages = {
  schemaError: 'Schema does not compile',
  inputError: 'Input was rejected',
};

/**
 * Runs an operation the way a schema-driven client does.
 * @template {import('../../types/operations.js').OperationName} Name
 * @param {Name} name
 * @param {import('../../types/operations.js').OperationInput<Name>} input
 */
async function call(name, input) {
  validateSchema(OPERATIONS[name].inputSchema, input, messages);
  return runOperation(name, input);
}

test('every operation declares a known risk and a schema that rejects unknown input', () => {
  for (let [name, operation] of Object.entries(OPERATIONS)) {
    assert.ok(Object.values(OPERATION_RISK).includes(operation.risk), name);
    assert.throws(() => validateSchema(operation.inputSchema, {
      unknown: true,
    }, messages), /Input was rejected/, name);
  }
});

test('operations create and change a session from plain input, without files or standard input', async (t) => {
  let state = await temporaryState();
  let sessionId = 'desk';
  t.after(async () => {
    await stopSession(sessionId);
    await state.close();
  });
  await call('save_session', {
    sessionId,
    html: '<h1>First</h1>',
  });
  let { result: described } = await call('set_description', {
    sessionId,
    description: '# Orders\n\nReview open orders.\n',
  });
  assert.equal(described.title, 'Orders');
  assert.equal((await call('find_sessions', {
    query: 'open orders',
  })).result.total, 1);
  await assert.rejects(call('insert_markup', {
    sessionId,
    html: '<h1>Second</h1>',
  }), {
    code: 'SESSION_STOPPED',
  });
  assert.equal((await call('start_session', {
    sessionId,
  })).result.restored, true);
  let inserted = await call('insert_markup', {
    sessionId,
    html: '<h1>Second</h1>',
  });
  assert.equal(inserted.error, undefined);
  assert.equal(await readCachedMarkup(sessionId), '<h1>Second</h1>');
  await assert.rejects(call('update_state', {
    sessionId,
    update: {
      selector: 'h1',
      values: {
        title: 'Third',
      },
    },
  }), {
    code: 'PAGE_UNAVAILABLE',
  }, 'The worker accepted the update but no page is open.');
});

test('a completed operation can still report a failure with its result', async (t) => {
  let state = await temporaryState();
  let sessionId = 'desk';
  t.after(async () => {
    await stopSession(sessionId);
    await state.close();
  });
  await call('start_session', {
    sessionId,
  });
  let { result, error } = await call('check_feedback', {
    sessionId,
    conversationId: 'current-chat',
  });
  assert.equal(result.feedbackCheck?.ready, false);
  assert.equal(error?.code, 'FEEDBACK_NOT_READY');
});
