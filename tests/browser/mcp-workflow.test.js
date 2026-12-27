import assert from 'node:assert/strict';
import test from 'node:test';
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises';
import { delimiter, join } from 'node:path';
import puppeteer from 'puppeteer';
import { temporaryState } from '../node/state-fixture.js';
import { connectMcp, mcpCall } from '../node/mcp-client.js';
import { stopSession } from '../../src/sessions/lifecycle.js';
import { waitForSession } from './helpers.js';

test('an agent with only MCP creates, changes, and operates the interface from the server instructions', {
  timeout: 60_000,
  skip: process.platform === 'win32' && 'The browser opener is replaced through PATH.',
}, async (t) => {
  let state = await temporaryState();
  let sessionId = 'counter';
  let previousPath = process.env.PATH;
  /** @type {import('puppeteer').Browser | undefined} */
  let browser;
  /** @type {Awaited<ReturnType<typeof connectMcp>> | undefined} */
  let client;
  t.after(async () => {
    process.env.PATH = previousPath;
    await stopSession(sessionId);
    await client?.close();
    await browser?.close();
    await state.close();
  });
  let bin = join(state.directory, 'bin');
  let opened = join(state.directory, 'opened.txt');
  await mkdir(bin);
  await writeFile(opened, '');
  for (let name of [
    'open',
    'xdg-open',
  ]) {
    await writeFile(join(bin, name), `#!/bin/sh\necho "$1" >> "${opened}"\n`);
    await chmod(join(bin, name), 0o755);
  }
  process.env.PATH = `${bin}${delimiter}${previousPath}`;
  client = await connectMcp();
  /**
   * @param {Parameters<typeof mcpCall>[1]} name
   * @param {Record<string, unknown>} [args]
   */
  async function use(name, args) {
    assert.ok(client);
    let result = await mcpCall(client, name, {
      sessionId,
      ...args,
    });
    assert.equal(result.isError, false, JSON.stringify(result.data));
    return result.data;
  }

  let session = await use('open_session');
  assert.equal(session.opened, true);
  assert.equal(await readFile(opened, 'utf8'), `${session.url}\n`);
  browser = await puppeteer.launch({
    executablePath: process.env.AGUI_TEST_BROWSER_PATH,
    headless: true,
  });
  let page = await browser.newPage();
  await page.goto(session.url);
  await waitForSession(sessionId, 'ready');
  await use('open_session');
  assert.equal(await readFile(opened, 'utf8'), `${session.url}\n`, 'A connected page is not opened again.');

  let html = client.getInstructions()?.match(/```html\n([\s\S]+?)```/)?.[1];
  assert.equal((await use('show', {
    html,
  })).delivery, 'applied');
  await page.waitForSelector('#counter button');
  await use('update_state', {
    selector: '#counter',
    values: {
      count: 10,
    },
  });
  assert.equal(await page.$eval('#counter button', (button) => button.textContent), 'Count: 10');
  let { pageId, discoveryId } = await use('list_tools');
  await use('call_tool', {
    pageId,
    discoveryId,
    name: 'increment_in_sym-component',
    input: {},
  });
  assert.equal(await page.$eval('#counter button', (button) => button.textContent), 'Count: 11');
  assert.equal((await use('get_status')).clients, 1);
});
