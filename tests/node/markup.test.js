import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
import { BINDING_OWNER_TAGS, MAX_HTML_BYTES } from '../../src/markup/constants.js';
import { readMarkup, readUtf8Markup } from '../../src/markup/read-input.js';
import { markupWarnings } from '../../src/markup/warnings.js';

test('stdin decodes UTF-8 split across chunks and allows empty content', async () => {
  let bytes = Buffer.from('<p>café</p>');
  let input = Readable.from([bytes.subarray(0, 7), bytes.subarray(7)]);
  assert.equal(await readMarkup(undefined, input), '<p>café</p>');
  assert.equal(await readMarkup(undefined, Readable.from([])), '');
});

test('interactive stdin requires a file or redirected input', async () => {
  let input = Object.assign(Readable.from([]), { isTTY: true });
  await assert.rejects(readMarkup(undefined, input), { code: 'INVALID_INPUT', exitCode: 2 });
});

test('invalid encoding and oversized input produce actionable errors', async () => {
  await assert.rejects(readUtf8Markup(Readable.from([Buffer.from([0xc3, 0x28])])), { code: 'INVALID_INPUT' });
  await assert.rejects(readUtf8Markup(Readable.from([Buffer.alloc(MAX_HTML_BYTES + 1)])), { code: 'INPUT_TOO_LARGE', exitCode: 2 });
});

test('markup that a page silently ignores is reported', () => {
  for (let [
    html,
    expected,
  ] of Object.entries({
    '<ul>{{#each items}}<li>{{name}}</li>{{/each}}</ul>': /\{\{#each items\}\}, \{\{\/each\}\}/,
    '<ul><li data-for="item of items" data-if="open">Item</li></ul>': /data-for, data-if/,
    '<ul><template x-for="item in items"><li>Item</li></template></ul>': /x-for/,
    '<ul itemize="items"><template><li>{{item.name}}</li></template></ul>': /\{\{item\.name\}\}/,
    '<p>{{items.filter(e => e.open).length}}</p>': /items\.filter/,
    '<p bind="hidden: APP/filter !== 1; title: name"></p>': /without expressions: hidden: APP\/filter !== 1\./,
    '<p>{{ total }}</p>': /\{\{ total \}\}/,
    '<script type="module">render();</script>': /never runs/,
    '<script>render();</script>': /never runs/,
    '<template><script type="module" data-agui>export default () => {};</script></template>': /Move it outside/,
  })) {
    let warnings = markupWarnings(html);
    assert.equal(warnings.length, 1, html);
    assert.match(warnings[0], expected);
  }
});

test('valid bindings and literal code are not reported', () => {
  assert.deepEqual(markupWarnings(`
    <sym-component>
      <script type="application/json">{"title":"{{not a token}}","items":[],"ready":false}</script>
      <p>{{title}} {{^parent}} {{APP/title}} {{*shared}} {{+total}} {{--css-value}}</p>
      <ul itemize="items"><template><li>{{name}}</li></template></ul>
      <button bind="onclick: APP/save; @disabled: !ready">Save</button>
      <agui-chart x-key="month" x-label="Month"></agui-chart>
    </sym-component>
    <pre><code>{{#each items}}</code></pre>
    <script type="module" data-agui>export default () => {};</script>
  `), []);
});

test('bindings that never receive the component state are reported', () => {
  /**
   * @param {string} data
   * @param {string} body
   */
  let component = (data, body) => markupWarnings(`<sym-component id="stock"><script type="application/json">${data}</script>${body}</sym-component>`);
  let list = '<ul itemize="items"><template><li>{{name}}</li></template></ul><p>{{total}}</p>';
  let data = '{"items":[],"total":0}';
  assert.deepEqual(component(data, list), []);
  assert.match(component(data, `<agui-panel>${list}</agui-panel>`).join(), /<agui-panel> takes over .*: items, total\./);
  assert.deepEqual(component(data, `<agui-panel process-inner-html="false">${list}</agui-panel>`), []);
  assert.deepEqual(component(data, '<agui-panel bind="hidden: !total"></agui-panel>'), [], 'A binding on the layout itself belongs to the component.');
  assert.match(component(data, '<button bind="onclick: sort">Sort</button>').join(), /does not declare these keys: sort\./);
  for (let field of [
    '<input bind="value: name">',
    '<agui-field bind="$.value: name"></agui-field>',
    '<agui-field pub-to="name" bind="$.value: name"></agui-field>',
  ]) { assert.match(component('{"name":""}', field).join(), /do not receive what the user types: name\./, field); }
  for (let field of [
    '<input bind="value: name; oninput: [pub-to]name">',
    '<agui-field pub-to="^name" bind="$.value: name"></agui-field>',
    '<input readonly bind="value: name">',
    '<input bind="value: APP/name">',
    '<form><input name="name" bind="value: name"></form>',
  ]) { assert.deepEqual(component('{"name":""}', field), [], field); }
  assert.deepEqual(component(data, '<button bind="onclick: [item-toggle]done; @title: APP/title">Sort</button>'), []);
});

test('the binding checks know every layout that processes its content', async () => {
  let tags = [];
  for await (let path of glob('{uilib/{layouts,controls,widgets},src/page/client/controls}/**/*.js')) {
    if ((await readFile(path, 'utf8')).includes('  processInnerHtml = true;')) { tags.push(`agui-${basename(path, '.js')}`); }
  }
  assert.deepEqual(tags.sort(), [...BINDING_OWNER_TAGS]);
});
