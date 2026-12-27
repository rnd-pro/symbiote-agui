import assert from 'node:assert/strict';
import test from 'node:test';
import puppeteer from 'puppeteer';
import { temporaryState } from '../node/state-fixture.js';
import { cli, insertStdin } from './helpers.js';

let data = {
  name: 'before',
  rows: [
    {
      id: 'a',
      label: 'before',
    },
  ],
  columns: [
    {
      key: 'label',
      label: 'Label',
      type: 'text',
      filter: 'contains',
    },
  ],
  texts: {},
};

test('components removed and put back later render again with current data and authored content', {
  timeout: 45_000,
}, async (t) => {
  let state = await temporaryState();
  let browser = await puppeteer.launch({
    executablePath: process.env.AGUI_TEST_BROWSER_PATH,
    headless: true,
    // A component that renders in an endless loop must fail the test instead of blocking it.
    protocolTimeout: 10_000,
  });
  t.after(async () => {
    browser.process()?.kill('SIGKILL');
    await cli('stop', 'reinsertion').catch(() => {});
    await state.close();
  });
  let session = await cli('start', 'reinsertion', '--no-open');
  await insertStdin('reinsertion', `<sym-context ctx="APP"><script type="application/json">${JSON.stringify(data)}</script>
    <div id="parts">
      <agui-list label="List" bind="$.items: APP/rows; $.texts: APP/texts"><template><b bind="textContent: label"></b></template></agui-list>
      <agui-explorer label="Tree" bind="$.items: APP/rows; $.texts: APP/texts"></agui-explorer>
      <agui-table label="Table" bind="$.rows: APP/rows; $.columns: APP/columns; $.texts: APP/texts"></agui-table>
      <agui-filter label="Filter" bind="$.rows: APP/rows; $.fields: APP/columns; $.texts: APP/texts"></agui-filter>
      <agui-field label="Field" bind="$.value: APP/name"></agui-field>
      <agui-button id="action" title="Hint">Run <span bind="textContent: APP/name"></span></agui-button>
      <agui-sidebar label="Side"><p bind="textContent: APP/name"></p></agui-sidebar>
      <agui-sidebar-block label="Block"><p bind="textContent: APP/name"></p></agui-sidebar-block>
      <agui-dialog label="Dialog" open-label="Open"><p bind="textContent: APP/name"></p></agui-dialog>
    </div>
    </sym-context>`);
  let page = await browser.newPage();
  let errors = /** @type {string[]} */ ([]);
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(session.url);
  await page.waitForSelector('agui-table tbody td');
  let read = () => page.evaluate(() => {
    /** @param {string} selector */
    let texts = (selector) => [...document.querySelectorAll(selector)].map((element) => element.textContent?.trim());
    let button = document.querySelector('button#action');
    return {
      list: texts('agui-list b'),
      explorer: document.querySelectorAll('agui-explorer button[value]').length,
      table: document.querySelectorAll('agui-table tbody tr').length,
      filter: document.querySelectorAll('agui-filter fieldset').length,
      field: /** @type {HTMLInputElement} */ (document.querySelector('#parts > agui-field input')).value,
      button: [
        button?.textContent?.trim(),
        button?.getAttribute('title'),
      ],
      sidebar: texts('agui-sidebar p'),
      block: texts('agui-sidebar-block fieldset p'),
      dialog: texts('agui-dialog dialog p'),
    };
  });
  let before = await read();
  await page.evaluate(async () => {
    let parts = /** @type {HTMLElement} */ (document.querySelector('#parts'));
    let children = [...parts.children];
    parts.replaceChildren();
    // Longer than Symbiote's teardown delay, so every component is disposed first.
    await new Promise((resolve) => setTimeout(resolve, 300));
    parts.append(...children);
  });
  await page.waitForFunction(() => document.querySelectorAll('agui-table tbody td').length > 0 && document.querySelectorAll('agui-list b').length > 0);
  assert.deepEqual(await read(), before);
  await page.$eval('sym-context', (owner) => {
    let values = Reflect.get(owner, '$');
    values.name = 'after';
    values.rows = [
      {
        id: 'a',
        label: 'after',
      },
      {
        id: 'b',
        label: 'after',
      },
    ];
  });
  await page.waitForFunction(() => document.querySelectorAll('agui-table tbody tr').length === 2);
  assert.deepEqual(await read(), {
    list: [
      'after',
      'after',
    ],
    explorer: 2,
    table: 2,
    filter: 1,
    field: 'after',
    button: [
      'Run after',
      'Hint',
    ],
    sidebar: [
      'after',
    ],
    block: [
      'after',
    ],
    dialog: [
      'after',
    ],
  });
  assert.deepEqual(errors, []);
});
