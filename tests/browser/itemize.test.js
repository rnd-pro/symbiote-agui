import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import puppeteer from 'puppeteer';
import { temporaryState } from '../node/state-fixture.js';
import { cli, cliToolCall, insertStdin } from './helpers.js';

let executablePath = process.env.AGUI_TEST_BROWSER_PATH;

for (let native of [false, true]) {
  test(`Itemize skill example exposes one checkbox tool for its rows with native WebMCP ${native ? 'enabled' : 'disabled'}`, {
    timeout: 30_000,
  }, async (t) => {
    let state = await temporaryState();
    let sessionId = 'itemize';
    /** @type {import('puppeteer').Browser | undefined} */
    let browser;
    t.after(async () => {
      await cli('stop', sessionId).catch(() => {});
      await browser?.close();
      await state.close();
    });
    let topic = await readFile(new URL('../../skills/agui/topics/collections.md', import.meta.url), 'utf8');
    let section = topic.split('## Repeating items with Itemize')[1];
    let example = section?.match(/```html\n([\s\S]+?)\n```/);
    assert.ok(example, 'The public Itemize example must be runnable markup.');
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: [
        native ? '--enable-blink-features=WebMCP' : '--disable-blink-features=WebMCP,WebMCPTesting',
      ],
    });
    let session = await cli('start', sessionId, '--no-open');
    let page = await browser.newPage();
    /** @type {string[]} */
    let errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(session.url);
    await insertStdin(sessionId, example[1]);
    await page.waitForSelector('task-row input');
    assert.equal(await page.evaluate(() => typeof Reflect.get(document, 'modelContext')?.registerTool === 'function'), native);
    let discovery = await cli('tools', sessionId);
    let action = await page.$eval('task-row input', (element) => element.getAttribute('bind')?.split(';')
      .find((binding) => binding.trim().startsWith('onchange:'))?.split(':')[1].trim());
    let rowTools = discovery.tools.filter((/** @type {import('../../types/tools.js').PageTool} */ tool) => tool.ownerName === 'task-row' && tool.key === `auto:${action}`);
    let items = await page.$eval('sym-context[ctx="TASKS"]', (element) => Reflect.get(element, '$').items
      .map((/** @type {{ id: string }} */ item) => item.id));
    assert.equal(items.length, 2);
    assert.equal(rowTools.length, 1);
    let [rowTool] = rowTools;
    assert.equal(rowTool.nativeActive, native);
    assert.deepEqual(rowTool.inputSchema.properties.item.enum, items);
    if (native) {
      let registered = await page.evaluate(async () => {
        let context = Reflect.get(document, 'modelContext');
        return (await context.getTools()).map((/** @type {{ name: string }} */ tool) => tool.name);
      });
      assert.ok(registered.includes(rowTool.name));
    }
    let call = {
      sessionId,
      pageId: discovery.pageId,
      discoveryId: discovery.discoveryId,
      name: rowTool.name,
      input: {
        item: items[0],
      },
    };
    let result = await cliToolCall('call_tool', call);
    assert.equal(result.isError, false);
    assert.equal(await page.$eval('sym-context[ctx="TASKS"]', (element) => Reflect.get(element, '$').items[0].done), true);
    assert.deepEqual(await page.$$eval('input', (inputs) => inputs.map((input) => input.checked)), [true, false]);
    await page.click('task-row:last-child input');
    assert.deepEqual(await page.$$eval('input', (inputs) => inputs.map((input) => input.checked)), [true, true]);
    discovery = await cli('tools', sessionId);
    call.discoveryId = discovery.discoveryId;
    assert.equal((await cliToolCall('call_tool', call)).isError, false);
    assert.deepEqual(await page.$$eval('input', (inputs) => inputs.map((input) => input.checked)), [false, true]);
    await cli('clear', sessionId);
    assert.equal((await cli('tools', sessionId)).tools.some((/** @type {import('../../types/tools.js').PageTool} */ tool) => tool.ownerName === 'task-row'), false);
    assert.equal(await page.$('task-row'), null);
    assert.deepEqual(errors, []);
  });
}

test('removed Itemize rows leave at once and rows added right after stay', {
  timeout: 30_000,
}, async (t) => {
  let state = await temporaryState();
  let sessionId = 'itemize-removal';
  /** @type {import('puppeteer').Browser | undefined} */
  let browser;
  t.after(async () => {
    await cli('stop', sessionId).catch(() => {});
    await browser?.close();
    await state.close();
  });
  let session = await cli('start', sessionId, '--no-open');
  await insertStdin(sessionId, `
    <sym-context ctx="LIST">
      <script type="application/json">{"items":[{"title":"One"},{"title":"Two"},{"title":"Three"}]}</script>
      <ul itemize="items"><template><p>{{title}}</p></template></ul>
    </sym-context>
  `);
  browser = await puppeteer.launch({
    executablePath,
    headless: true,
  });
  let page = await browser.newPage();
  await page.goto(session.url);
  await page.waitForFunction(() => document.querySelectorAll('ul p').length === 3);
  /** @param {string[]} titles */
  let setRows = (titles) => page.$eval('sym-context[ctx="LIST"]', (element, names) => {
    Reflect.get(element, '$').items = names.map((title) => ({
      title,
    }));
    return [...document.querySelectorAll('ul p')].map((row) => row.textContent);
  }, titles);
  assert.deepEqual(await setRows(['One']), ['One']);
  await setRows(['One', 'New']);
  await new Promise((resolve) => setTimeout(resolve, 600));
  assert.deepEqual(await page.$$eval('ul p', (rows) => rows.map((row) => row.textContent)), ['One', 'New']);
});
