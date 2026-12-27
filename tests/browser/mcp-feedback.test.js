import assert from 'node:assert/strict';
import test from 'node:test';
import puppeteer from 'puppeteer';
import { temporaryState } from '../node/state-fixture.js';
import { connectMcp, mcpCall } from '../node/mcp-client.js';
import { stopSession } from '../../src/sessions/lifecycle.js';

test('Save in the page reaches an agent that waits over MCP, once, and a late agent still receives it', {
  timeout: 60_000,
}, async (t) => {
  let state = await temporaryState();
  let sessionId = 'mcp-feedback';
  /** @type {import('puppeteer').Browser | undefined} */
  let browser;
  let client = await connectMcp();
  t.after(async () => {
    await stopSession(sessionId);
    await client.close();
    await browser?.close();
    await state.close();
  });
  /**
   * @param {Parameters<typeof mcpCall>[1]} name
   * @param {Record<string, unknown>} [args]
   */
  async function use(name, args) {
    let result = await mcpCall(client, name, {
      sessionId,
      ...args,
    });
    assert.equal(result.isError, false, JSON.stringify(result.data));
    return result.data;
  }

  let session = await use('open_session', {
    openPage: false,
  });
  let { cursor } = await use('wait_for_feedback', {
    waitSeconds: 0,
  });
  let topic = (await use('guide', {
    sessionId: undefined,
    topic: 'feedback',
  })).markdown;
  await use('show', {
    html: topic.match(/```html\n([\s\S]+?)```/)?.[1],
  });
  browser = await puppeteer.launch({
    executablePath: process.env.AGUI_TEST_BROWSER_PATH,
    headless: true,
  });
  let page = await browser.newPage();
  await page.goto(session.url);
  await page.waitForSelector('#order input');
  /** @param {string} key */
  let feedback = (key) => page.evaluate(async (key) => {
    let { PubSub } = await import(new URL('/client/index.js', location.href).href);
    return PubSub.getCtx('AGUI_FEEDBACK').read(key);
  }, key);

  let waiting = use('wait_for_feedback', {
    cursor,
  });
  await page.type('#order input', 'Blue lamp');
  await page.click('#order button[type="submit"]');
  let first = await waiting;
  assert.equal(first.state, 'submitted');
  assert.deepEqual(first.submissions.map((/** @type {{ event: { data: object } }} */ item) => item.event.data), [
    {
      name: 'Blue lamp',
    },
  ]);
  await page.waitForFunction(() => document.querySelector('#order > [role="status"]')?.textContent?.startsWith('Conversation delivery confirmed'));
  await use('complete_feedback', {
    submissionId: first.submissions[0].submissionId,
  });

  await page.click('#order button[type="submit"]');
  await page.waitForFunction(() => document.querySelector('#order > [role="status"]')?.textContent?.startsWith('Changes submitted locally'));
  assert.equal(await feedback('pending'), 1, 'Delivery is not confirmed before an agent reads the submission.');
  let second = await use('wait_for_feedback', {
    cursor: first.cursor,
    waitSeconds: 0,
  });
  assert.equal(second.submissions.length, 1);
  await page.waitForFunction(() => document.querySelector('#order > [role="status"]')?.textContent?.startsWith('Conversation delivery confirmed'));
  assert.equal(await feedback('pending'), 0);

  await page.evaluate(async () => (await import(new URL('/client/index.js', location.href).href)).emit('ordinary', null));
  let events = await use('read_events');
  assert.ok(events.events.some((/** @type {{ name: string }} */ event) => event.name === 'ordinary'));
  assert.deepEqual((await use('read_events')).events, events.events);
});
