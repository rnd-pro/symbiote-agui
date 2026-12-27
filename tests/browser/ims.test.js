import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer';
import { SessionRuntime } from '../../src/sessions/runtime.js';
import { temporaryState } from '../node/state-fixture.js';
import { IMS_RUNTIME_PREFIX, IMS_TYPES, IMS_VIEWER_PATH } from '../../uilib/widgets/ims/constants.js';
import { UILIB_ASSET_PATH } from '../../src/markup/constants.js';

/** @param {string} color */
let picture = (color) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="${color}"/></svg>`)}`;
let gallery = {
  imsType: 'gallery',
  srcList: [
    picture('red'),
    picture('green'),
  ],
};
let scenes = {
  '/scenes/compare.json': {
    imsType: 'diff',
    startPosition: 40,
    srcList: [
      picture('blue'),
      picture('orange'),
    ],
  },
};
let texts = {
  loading: 'Loading media',
  empty: 'No media',
  invalidValue: 'Invalid media data',
  unsupported: 'Unsupported media',
  loadFailed: 'Library failed',
  mediaFailed: 'Media failed',
  hotspotsFailed: 'Hotspots failed',
};

test('IMS media loads on use, follows state and hotspots, reports failures, and cleans up', {
  timeout: 60_000,
}, async (t) => {
  let state = await temporaryState();
  let runtime = new SessionRuntime({
    sessionId: 'ims',
    instanceId: randomUUID(),
    controlToken: '',
    pid: process.pid,
    launcherPid: process.pid,
  });
  /** @type {import('puppeteer').Browser | undefined} */
  let browser;
  t.after(async () => {
    await browser?.close();
    await runtime.close();
    await state.close();
  });
  await runtime.start(new AbortController().signal);
  await runtime.insert('<agui-panel>No media here.</agui-panel>');
  assert.ok(runtime.record.url);
  let origin = new URL(runtime.record.url).origin;
  browser = await puppeteer.launch({
    executablePath: process.env.AGUI_TEST_BROWSER_PATH,
    headless: true,
    args: [
      '--disable-blink-features=WebMCP,WebMCPTesting',
    ],
  });
  let page = await browser.newPage();
  page.setDefaultTimeout(8_000);
  /** @type {string[]} */
  let errors = [];
  /** @type {string[]} */
  let imsRequests = [];
  /** @type {string[]} */
  let external = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    let url = new URL(request.url());
    if (url.pathname.startsWith(`${UILIB_ASSET_PATH}${IMS_RUNTIME_PREFIX}`)) { imsRequests.push(url.pathname); }
    if (url.protocol.startsWith('http') && url.origin !== origin && !url.hostname.startsWith('fonts.')) { external.push(url.href); }
    let scene = Reflect.get(scenes, url.pathname);
    if (scene) {
      void request.respond({
        contentType: 'application/json',
        body: JSON.stringify(scene),
      });
    } else { void request.continue(); }
  });
  await page.goto(runtime.record.url);
  await page.waitForSelector('agui-panel');
  assert.equal(imsRequests.length, 0);
  await page.evaluate(() => {
    /** @type {object[]} */
    let actions = [];
    Reflect.set(window, 'imsActions', actions);
    document.addEventListener('agui:action', (event) => actions.push(/** @type {CustomEvent} */ (event).detail));
    let revoked = new Set();
    Reflect.set(window, 'revokedUrls', revoked);
    let revoke = URL.revokeObjectURL.bind(URL);
    URL.revokeObjectURL = (url) => { revoked.add(url); revoke(url); };
  });
  await runtime.insert(`
    <sym-context ctx="IMS">
      <script type="application/json">${JSON.stringify({
    story: gallery,
    spots: {
      spots: [
        {
          id: 'compare',
          label: 'Compare',
          x: 0.5,
          y: 0.5,
          targetSrcData: '/scenes/compare.json',
        },
        {
          id: 'missing',
          label: 'Missing',
          x: 0.2,
          y: 0.2,
          targetSrcData: '/scenes/missing.json',
        },
      ],
    },
    texts,
  })}</script>
      <agui-ims id="story" label="Story" bind="$.value: IMS/story; $.hotspots: IMS/spots; $.texts: IMS/texts"></agui-ims>
      <agui-ims id="file" label="File" src="/scenes/compare.json" bind="$.texts: IMS/texts"></agui-ims>
    </sym-context>
  `);

  /** @param {string} type */
  let shown = (type) => page.waitForFunction((name) => {
    let ims = document.querySelector('#story');
    return ims?.querySelector(`ims-${name}`) && Reflect.get(ims, '$').imsReady;
  }, {}, type);
  /** @param {string} message */
  let status = (message) => page.waitForFunction((text) => document.querySelector('#story agui-state')?.textContent?.includes(text), {}, message);
  /** @param {Record<string, unknown>} values */
  let update = (values) => page.$eval('sym-context', (element, next) => { Object.assign(Reflect.get(element, '$'), next); }, values);
  let view = () => page.$eval('#story', (element) => Reflect.get(element, 'readView').call(element));
  /** @param {string} id */
  let clickSpot = (id) => page.$eval('#story ims-hotspots', (element, spotId) => {
    /** @type {HTMLElement | null | undefined} */ (element.shadowRoot?.querySelector(`[data-id="${spotId}"]`))?.click();
  }, id);
  let goBack = () => page.$eval('#story ims-viewer', (element) => Reflect.get(element, 'goBack').call(element));

  await shown('gallery');
  await page.waitForSelector('#file ims-diff[active]');
  assert.equal(imsRequests.filter((path) => path.endsWith(IMS_VIEWER_PATH)).length, 1);
  assert.deepEqual(await view(), {
    type: 'gallery',
    source: null,
    view: {
      image: 0,
    },
  });

  await page.waitForSelector('#story ims-hotspots >>> [data-id="compare"]');
  await clickSpot('compare');
  await shown('diff');
  assert.deepEqual(await view(), {
    type: 'diff',
    source: '/scenes/compare.json',
    view: {
      share: 40,
    },
  });
  let actions = await page.evaluate(() => Reflect.get(window, 'imsActions').filter((/** @type {{ widgetId: string }} */ action) => action.widgetId === 'story'));
  assert.deepEqual(actions.map((/** @type {{ action: string }} */ {
    action,
  }) => action), [
    'ims-ready',
    'ims-hotspot-click',
    'ims-ready',
  ]);
  assert.deepEqual([
    actions[1].spotId,
    actions[1].target,
    actions[2].type,
  ], [
    'compare',
    '/scenes/compare.json',
    'diff',
  ]);
  await goBack();
  await shown('gallery');

  await page.waitForSelector('#story ims-hotspots >>> [data-id="missing"]');
  await clickSpot('missing');
  await status('Media failed');
  assert.equal(await page.$eval('#story .agui-ims-frame', (element) => element.hasAttribute('hidden')), false, 'The user can go back from a failed step.');
  await goBack();
  await shown('gallery');
  await page.waitForFunction(() => !document.querySelector('#story agui-state')?.textContent?.includes('Media failed'));

  await page.$eval('#story ims-viewer', (element) => { Reflect.set(window, 'firstViewer', element); });
  await update({
    story: structuredClone(gallery),
  });
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve)));
  assert.equal(await page.$eval('#story ims-viewer', (element) => element === Reflect.get(window, 'firstViewer')), true, 'Equal data does not restart the media.');
  await update({
    story: scenes['/scenes/compare.json'],
  });
  await shown('diff');
  for (let [
    story,
    message,
  ] of /** @type {[unknown, string][]} */ ([
    [
      null,
      texts.empty,
    ],
    [
      'gallery',
      texts.invalidValue,
    ],
    [
      {
        imsType: '../map/index',
      },
      texts.unsupported,
    ],
  ])) {
    await update({
      story,
    });
    await status(message);
    assert.equal(await page.$('#story ims-viewer'), null);
  }

  await update({
    story: gallery,
  });
  await shown('gallery');
  let urls = await page.$eval('#story', (element) => {
    Reflect.set(window, 'removedIms', element);
    return Array.from(Reflect.get(element, 'objectUrls'));
  });
  assert.equal(urls.length, 2);
  await runtime.insert('<p>Replaced</p>');
  await page.waitForFunction(() => Reflect.get(window, 'removedIms').disposed);
  assert.equal(await page.evaluate((list) => !Reflect.get(window, 'removedIms').viewer
    && list.every((url) => Reflect.get(window, 'revokedUrls').has(url)), urls), true);

  let missing = await page.evaluate(async (types, prefix) => {
    await Promise.all(types.map((type) => import(`${prefix}${type}.js`)));
    return types.filter((type) => !customElements.get(`ims-${type}`));
  }, IMS_TYPES.slice(), `${UILIB_ASSET_PATH}${IMS_RUNTIME_PREFIX}`);
  assert.deepEqual(missing, []);
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
});
