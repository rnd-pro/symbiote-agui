import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SessionFeedback } from '../../src/feedback/session-feedback.js';
import { SessionEvents } from '../../src/sessions/events.js';
import { FEEDBACK_LIMITS } from '../../src/feedback/constants.js';
import { disableFeedback, waitForFeedback } from '../../src/feedback/service.js';
import { startSession } from '../../src/sessions/start.js';
import { stopSession } from '../../src/sessions/lifecycle.js';
import { connectMcp, mcpCall } from './mcp-client.js';
import { temporaryState } from './state-fixture.js';

let idle = new AbortController().signal;

function setup() {
  let feedback = new SessionFeedback({
    sessionId: 'inbox',
    instanceId: randomUUID(),
  });
  return {
    feedback,
    submit: () => feedback.submit({
      submissionId: randomUUID(),
      instanceId: feedback.identity.instanceId,
      event: {
        type: 'changes.submitted',
        source: 'editor',
        data: {
          name: 'Alex',
        },
      },
    }),
    /**
     * @param {string} [cursor]
     * @param {number} [timeoutMs]
     */
    wait: (cursor, timeoutMs = 0) => feedback.wait({
      ...(cursor ? { cursor } : {}),
      timeoutMs,
    }, idle),
  };
}

test('a submission stays available until it is completed, even when a response is lost', async () => {
  let { feedback, submit, wait } = setup();
  assert.equal(submit().failure?.code, 'DISABLED');
  let start = await wait();
  assert.equal(start.state, 'nothing_yet');
  assert.equal(feedback.status().state, 'ready');
  let first = submit();
  assert.equal(first.state, 'queued');
  assert.equal(feedback.status().pending, 1);
  let lost = await wait(start.cursor);
  let repeated = await wait(start.cursor);
  assert.deepEqual(repeated, lost);
  assert.deepEqual(lost.submissions.map((item) => item.submissionId), [first.submissionId]);
  assert.equal(feedback.read({
    submissionId: first.submissionId,
    instanceId: first.instanceId,
  }).state, 'accepted');
  assert.equal((await wait(lost.cursor)).state, 'nothing_yet');
  assert.equal((await wait(`${randomUUID()}:7`)).submissions.length, 1, 'A cursor of an earlier worker hides nothing.');
  feedback.complete({
    submissionId: first.submissionId,
  });
  assert.equal((await wait()).submissions.length, 0);
  assert.throws(() => feedback.complete({
    submissionId: randomUUID(),
  }), { code: 'INVALID_INPUT' });
  await assert.rejects(wait('7'), { code: 'INVALID_INPUT' });
});

test('a waiting reader receives a new submission, and a cancelled one takes nothing', async () => {
  let { feedback, submit, wait } = setup();
  let cancelled = new AbortController();
  let abandoned = feedback.wait({
    timeoutMs: FEEDBACK_LIMITS.waitMs,
  }, cancelled.signal);
  cancelled.abort();
  assert.equal((await abandoned).submissions.length, 0);
  assert.equal(submit().state, 'queued');
  assert.equal(feedback.status().pending, 1);
  let { cursor } = await wait();
  let waiting = wait(cursor, FEEDBACK_LIMITS.waitMs);
  let next = submit();
  assert.deepEqual((await waiting).submissions.map((item) => item.submissionId), [next.submissionId]);
  for (let count = 0; count < FEEDBACK_LIMITS.pending; count += 1) { assert.equal(submit().state, 'queued'); }
  assert.equal(submit().failure?.code, 'QUEUE_FULL');
  let closing = wait((await wait()).cursor, FEEDBACK_LIMITS.waitMs);
  await feedback.close();
  assert.equal((await closing).state, 'closed');
});

test('a registered command receives submissions only while nobody waits', async (t) => {
  let { feedback, submit, wait } = setup();
  t.after(() => feedback.close());
  await feedback.configure({
    ...feedback.identity,
    conversationId: randomUUID(),
    command: {
      executable: process.execPath,
      args: [
        fileURLToPath(new URL('./feedback-fixture.js', import.meta.url)),
        'accept',
      ],
      input: {
        channel: 'stdin',
      },
    },
  });
  let waiting = wait(undefined, FEEDBACK_LIMITS.waitMs);
  let direct = submit();
  let batch = await waiting;
  assert.deepEqual(batch.submissions.map((item) => item.submissionId), [direct.submissionId]);
  let delivered = once(feedback, 'delivery');
  submit();
  assert.ok((await delivered)[0].receiptId, 'The command confirmed the delivery.');
  assert.equal((await wait(batch.cursor)).submissions.length, 0, 'One submission is never delivered twice.');
});

test('event readers with a cursor do not affect readers without one', () => {
  let events = new SessionEvents();
  let add = () => events.add({
    type: 'event',
    name: 'edit',
    data: null,
  });
  add();
  let { position } = events.after(0);
  add();
  assert.equal(events.after(position).events.length, 1);
  assert.equal(events.drain().events.length, 2);
  assert.equal(events.drain().events.length, 0);
  assert.equal(events.after(0).events.length, 2);
});

test('waiting over MCP ends when delivery is turned off, the session stops, or the client leaves', async (t) => {
  let state = await temporaryState();
  let sessionId = 'waiting';
  t.after(async () => {
    await stopSession(sessionId);
    await state.close();
  });
  await startSession(sessionId);
  let client = await connectMcp();
  let { pid } = /** @type {import('@modelcontextprotocol/client/stdio').StdioClientTransport} */ (client.transport);
  assert.ok(pid);
  let ready = await mcpCall(client, 'wait_for_feedback', {
    sessionId,
    waitSeconds: 0,
  });
  assert.equal(ready.data.state, 'nothing_yet');
  assert.equal(ready.data.delivery, 'on');
  let waiting = mcpCall(client, 'wait_for_feedback', {
    sessionId,
    cursor: ready.data.cursor,
  });
  assert.equal((await mcpCall(client, 'get_status', { sessionId })).data.feedback.state, 'ready', 'Other tools work during a wait.');
  await disableFeedback(sessionId);
  assert.partialDeepStrictEqual((await waiting).data, {
    state: 'closed',
    delivery: 'off',
  });
  let stopped = waitForFeedback(sessionId, undefined, 30);
  let leaving = mcpCall(client, 'wait_for_feedback', { sessionId }).catch(() => {});
  await mcpCall(client, 'get_status', { sessionId });
  await client.close();
  await leaving;
  let deadline = Date.now() + 5_000;
  while (running(pid) && Date.now() < deadline) { await new Promise((resolve) => setTimeout(resolve, 50)); }
  assert.equal(running(pid), false, 'The MCP server exits with its client.');
  await stopSession(sessionId);
  assert.equal((await stopped).state, 'closed');
  await assert.rejects(waitForFeedback(sessionId, undefined, 0), { code: 'SESSION_STOPPED' });
});

/** @param {number} pid */
function running(pid) {
  try { return process.kill(pid, 0); }
  catch { return false; }
}
