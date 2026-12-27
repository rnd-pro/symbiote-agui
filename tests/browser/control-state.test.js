import assert from 'node:assert/strict';
import test from 'node:test';
import puppeteer from 'puppeteer';
import { temporaryState } from '../node/state-fixture.js';
import { cli, insertStdin } from './helpers.js';

let data = {
  amount: '',
  off: false,
  filters: {},
  page: 2,
  selected: [
    'locked',
  ],
  items: [
    {
      id: 'locked',
      label: 'Locked',
      disabled: true,
    },
    {
      id: 'open',
      label: 'Open',
    },
  ],
  rows: [
    'first',
    'second',
    'third',
  ].map((id, score) => ({
    id,
    name: id,
    score,
  })),
  columns: [
    {
      key: 'name',
      label: 'Name',
      type: 'text',
    },
    {
      key: 'score',
      label: 'Score',
      type: 'number',
      filter: 'range',
    },
  ],
  texts: {},
};

test('bound controls keep typed numbers, saved pages, disabled selections, and restorable visibility', {
  timeout: 45_000,
}, async (t) => {
  let state = await temporaryState();
  let browser = await puppeteer.launch({
    executablePath: process.env.AGUI_TEST_BROWSER_PATH,
    headless: true,
  });
  t.after(async () => {
    await browser.close();
    await cli('stop', 'controls').catch(() => {});
    await state.close();
  });
  let session = await cli('start', 'controls', '--no-open');
  await insertStdin('controls', `<sym-context ctx="APP"><script type="application/json">${JSON.stringify(data)}</script>
    <agui-field id="amount" type="number" label="Amount" pub-to="APP/amount" bind="$.value: APP/amount"></agui-field>
    <agui-button id="action" bind="hidden: APP/off; inert: APP/off">Run</agui-button>
    <agui-filter id="filter" label="Filter" pub-to="APP/filters"
      bind="$.rows: APP/rows; $.fields: APP/columns; $.texts: APP/texts; $.value: APP/filters"></agui-filter>
    <agui-table label="Rows" page-size="1" bind="$.rows: APP/rows; $.columns: APP/columns; $.texts: APP/texts; $.page: APP/page"></agui-table>
    <agui-explorer label="Items" selection="multiple" pub-to="APP/selected"
      bind="$.items: APP/items; $.value: APP/selected; $.texts: APP/texts"></agui-explorer>
    </sym-context>`);
  let page = await browser.newPage();
  let errors = /** @type {string[]} */ ([]);
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(session.url);
  await page.waitForSelector('agui-table tbody tr[data-row-id]');
  await page.waitForSelector('agui-explorer button[value="open"]');
  /** @param {string} key */
  let read = (key) => page.$eval('sym-context', (owner, name) => Reflect.get(owner, '$')[name], key);

  assert.deepEqual(await page.$$eval('agui-table tbody tr', (rows) => rows.map((row) => row.getAttribute('data-row-id'))), [
    'second',
  ]);

  await page.type('#amount input', '0.05');
  assert.equal(await page.$eval('#amount input', (input) => Reflect.get(input, 'value')), '0.05');
  assert.equal(await read('amount'), '0.05');
  await page.type('#filter fieldset[data-field="score"] .agui-filter-range agui-field:first-child input', '-0.5');
  assert.deepEqual(await read('filters'), {
    score: {
      min: -0.5,
    },
  });

  await page.click('agui-explorer button[value="open"]');
  assert.deepEqual(await read('selected'), [
    'locked',
    'open',
  ]);

  for (let off of [
    true,
    false,
  ]) {
    await page.$eval('sym-context', (owner, value) => { Reflect.get(owner, '$').off = value; }, off);
    await page.waitForFunction((value) => {
      let button = /** @type {HTMLButtonElement} */ (document.querySelector('button#action'));
      return button.hidden === value && button.inert === value;
    }, {
      timeout: 5_000,
    }, off);
  }
  assert.deepEqual(errors, []);
});
