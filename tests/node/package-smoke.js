import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, mkdtemp, mkdir, readFile, readdir, realpath, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { MCP_TOOLS } from '../../src/mcp/catalog.js';
import { verifyStandaloneLibrary } from '../browser/standalone-fixture.js';
import { verifyPackagedTemplates } from './template-package-fixture.js';

let execute = promisify(execFile);
let root = fileURLToPath(new URL('../../', import.meta.url));

test('the production tarball runs through npm exec outside the checkout', { timeout: 180_000 }, async (t) => {
  let npm = process.env.npm_execpath || '';
  assert.ok(npm, 'Run this smoke test with npm run test:package.');
  let directory = await realpath(await mkdtemp(join(tmpdir(), 'agui package ')));
  let caller = join(directory, 'caller');
  let cache = join(directory, 'cache');
  let started = false;
  /** @type {NodeJS.ProcessEnv} */
  let environment = {
    ...process.env,
    PATH: process.env.PATH?.split(delimiter).filter((entry) => !entry.startsWith(root)).join(delimiter),
    AGUI_STATE_DIR: join(directory, 'state'),
    AGUI_LIBRARY_DIR: '',
    npm_config_cache: cache,
    npm_config_omit: 'dev',
    npm_config_audit: 'false',
    npm_config_fund: 'false',
    npm_config_fetch_retries: '0',
    npm_config_fetch_timeout: '30000',
  };
  delete environment.AGUI_WORKER_STATE_DIR;
  await mkdir(caller);
  t.after(async () => {
    try {
      await cli('manager', 'stop').catch(() => {});
      if (started) { await cli('stop', 'package-smoke'); }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  /**
   * @param {string[]} args
   * @param {string} cwd
   * @param {NodeJS.ProcessEnv} [overrides]
   */
  async function runNpm(args, cwd, overrides = {}) {
    let { stdout } = await execute(process.execPath, [npm, ...args], {
      cwd,
      env: {
        ...environment,
        ...overrides,
      },
      timeout: 120_000,
      maxBuffer: 2 * 1024 * 1024,
    });
    return stdout;
  }

  let packages = JSON.parse(await runNpm(['pack', '--json', '--pack-destination', directory], root));
  let packed = Array.isArray(packages) ? packages[0] : Object.values(packages)[0];
  let files = packed.files.map((/** @type {{path: string}} */ file) => file.path);
  for (let path of [
    'bin/symbiote-agui.js',
    'src/page/shell.html',
    'uilib/index.js',
    'uilib/theme.css',
    'uilib/dist/styles.css',
    'uilib/dist/page.css',
    'uilib/dist/index.js',
    'uilib/dist/library.js',
    'uilib/dist/foundation.js',
    'uilib/dist/types/index.d.ts',
    'uilib/dist/widgets/map/leaflet.css',
    'uilib/dist/widgets/map/images/marker-icon.png',
    'uilib/types/uilib.d.ts',
    'src/page/client/index.js',
    'src/page/client/tool-bridge.js',
    'src/mcp/server.js',
    'src/manager/worker.js',
    'src/manager/page/index.html',
    'src/manager/page/index.js',
    'src/manager/page/connection.js',
    'src/manager/page/styles.css',
    'src/proxy/asset-proxy.js',
    'src/cli/proxy.js',
    'types/proxy.d.ts',
    'src/assets/http-server.js',
    'src/cli/assets.js',
    'src/page/client/mirror-assets.js',
    'src/page/gallery.assets/agui.png',
    'src/page/gallery.assets/documents/brief.md',
    'types/assets.d.ts',
    'docs/assets.md',
    'docs/examples/standalone.html',
    'skills/agui/SKILL.md',
    'skills/agui/topics/layout.md',
  ]) {
    assert.ok(files.includes(path), `${path} must be included in the tarball.`);
  }
  assert.equal(files.some((/** @type {string} */ path) => /^(tests|planning|node_modules|src\/uilib)\//.test(path) || path === 'AGENTS.md'), false);
  let archive = join(directory, packed.filename);

  /**
   * @param {string[]} args
   * @param {boolean} [offline]
   * @param {string} [folder]
   */
  function npx(args, offline = true, folder = '') {
    return runNpm(['exec', '--yes', ...(offline ? ['--offline'] : []), '--package', archive, '--', 'symbiote-agui', ...args], caller, {
      AGUI_LIBRARY_DIR: folder,
    });
  }

  /** @param {string[]} args */
  async function cli(...args) {
    return JSON.parse(await npx(args));
  }

  assert.match(await npx(['--help'], false), /Usage: symbiote-agui/);
  assert.equal((await npx(['--version'])).trim(), packed.version);
  let installs = await readdir(join(cache, '_npx'));
  assert.equal(installs.length, 1);
  let modules = join(cache, '_npx', installs[0], 'node_modules');
  await assert.rejects(access(join(modules, 'puppeteer-core')));
  let manifest = JSON.parse(await readFile(join(modules, 'symbiote-agui', 'package.json'), 'utf8'));
  assert.equal(manifest.private, undefined);
  let consumerRoot = join(cache, '_npx', installs[0]);
  await verifyPackagedTemplates(t, join(modules, 'symbiote-agui'), caller, files, async (args, folder) =>
    JSON.parse(await npx(args, true, folder)));
  await verifyStandaloneLibrary(t, join(modules, 'symbiote-agui'), consumerRoot);
  await writeFile(join(consumerRoot, 'uilib-consumer.mts'), `
    import { Symbiote, html, BaseClass, SymContext, PubSub, Field, type UiTableState } from 'symbiote-agui/uilib';
    import { Symbiote as BrowserSymbiote } from 'symbiote-agui/uilib/browser';
    import { Symbiote as ModuleSymbiote } from 'symbiote-agui/uilib/module';
    let prepared: typeof Symbiote = BrowserSymbiote;
    let module: typeof Symbiote = ModuleSymbiote;
    let state: Partial<UiTableState> = { selection: 'multiple' };
    class Example extends Symbiote<Record<string, unknown>> {
      init$ = { name: 'Example' };
      static template = html\`<p bind="textContent: name"></p>\`;
    }
    new Field().setAttribute('label', 'Name');
    let context: BaseClass = new SymContext();
    PubSub.getCtx('APP');
  `);
  await writeFile(join(consumerRoot, 'uilib-consumer.tsconfig.json'), JSON.stringify({
    compilerOptions: {
      noEmit: true,
      strict: true,
      module: 'NodeNext',
      moduleResolution: 'NodeNext',
      target: 'ES2024',
      lib: [
        'ES2024',
        'DOM',
        'DOM.Iterable',
      ],
      types: [],
    },
    files: [
      'uilib-consumer.mts',
    ],
  }));
  await execute(process.execPath, [
    fileURLToPath(new URL('../../node_modules/typescript/bin/tsc', import.meta.url)),
    '--project',
    join(consumerRoot, 'uilib-consumer.tsconfig.json'),
  ]);

  let session = await cli('start', 'package-smoke', '--no-open');
  started = true;
  assert.equal(session.state, 'waiting');
  assert.equal((await cli('status', 'package-smoke')).url, session.url);
  let managerSource = '<h1>Packaged project workflow</h1><img src="./_assets/images/logo.png" alt="AGUI">';
  await writeFile(join(caller, 'manager-source.html'), managerSource);
  await cli('insert', 'package-smoke', '--file', 'manager-source.html');
  let logo = await readFile(join(modules, 'symbiote-agui', 'src/page/gallery.assets/agui.png'));
  let logoSource = join(caller, 'original logo.png');
  await writeFile(logoSource, logo);
  let published = await cli('assets', 'add', 'package-smoke', '--file', logoSource, '--as', 'images/logo.png');
  assert.equal(published.asset.url, './_assets/images/logo.png');
  let inventory = await cli('assets', 'list', 'package-smoke');
  assert.equal(inventory.assets[0].size, logo.length);
  assert.equal((await cli('status', 'package-smoke')).assets.available, true);
  let assetUrl = new URL('_assets/images/logo.png', session.url);
  let assetResponse = await fetch(assetUrl);
  assert.equal(assetResponse.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await assetResponse.arrayBuffer()), logo);
  assert.equal((await cli('proxy', 'status', 'package-smoke')).proxy.enabled, false);
  let policy = await cli('proxy', 'allow', 'package-smoke', 'https://example.org');
  assert.equal(policy.proxy.enabled, true);
  assert.equal(policy.proxy.available, true);
  let denied = await fetch(new URL('_proxy?url=https://blocked.example/data.json', session.url));
  assert.equal(denied.status, 403);
  assert.equal((await denied.json()).error.code, 'PROXY_SOURCE_DENIED');
  let manager = await cli('manager', '--no-open');
  assert.equal(manager.active, true);
  assert.equal((await cli('manager', 'status')).url, manager.url);
  for (let path of ['', 'page/index.js', 'page/theme.js', 'page/styles.css']) {
    let response = await fetch(new URL(path, manager.url));
    assert.equal(response.status, 200, `Packaged manager asset: ${path}`);
    assert.ok((await response.text()).length);
  }
  let managerUrl = new URL(manager.url);
  let socket = new WebSocket(new URL('socket', manager.url), {
    origin: managerUrl.origin,
  });
  await once(socket, 'open');
  let authorized = once(socket, 'message');
  socket.send(JSON.stringify({
    type: 'authenticate',
    token: new URL(manager.launchUrl).hash.slice(1),
  }));
  assert.equal(JSON.parse(String((await authorized)[0])).type, 'authorized');
  /**
   * @param {import('../../types/manager.js').ManagerOperation} operation
   * @param {Partial<import('../../types/manager.js').ManagerRequest>} [options]
   * @returns {Promise<import('../../types/manager.js').ManagerResult>}
   */
  async function manage(operation, options = {}) {
    let id = randomUUID();
    let reply = once(socket, 'message', {
      signal: AbortSignal.timeout(15000),
    });
    socket.send(JSON.stringify({
      ...options,
      id,
      operation,
    }));
    let message = JSON.parse(String((await reply)[0]));
    assert.equal(message.id, id);
    assert.equal(message.result.ok, true, message.result.error?.message);
    return message.result;
  }
  try {
    let team = join(caller, 'team folder');
    await mkdir(team);
    let connected = await manage('connect project', {
      folder: team,
    });
    assert.ok(connected.project);
    let listing = await manage('project entries', {
      projectId: 'default',
      path: '',
    });
    assert.ok(listing.directory?.entries.some((entry) => entry.path === 'package-smoke.html'));
    let preview = await manage('project preview', {
      projectId: 'default',
      path: 'package-smoke.html',
    });
    assert.equal(preview.preview?.text, managerSource);
    let copied = await manage('copy session', {
      sessionId: 'package-smoke',
      destinationProjectId: connected.project.id,
      destinationSessionId: 'package-copy',
      includeData: false,
      includeMetadata: false,
      confirm: true,
    });
    assert.equal(copied.transfer?.state, 'complete');
    assert.equal(await readFile(join(team, 'package-copy.html'), 'utf8'), managerSource);
    assert.deepEqual(await readFile(join(team, 'package-copy.assets/images/logo.png')), logo);
    let selected = await manage('switch project', {
      projectId: 'default',
    });
    assert.equal(selected.project?.id, 'default');
    assert.equal(selected.projects?.currentProjectId, 'default');
    assert.equal((await cli('manager', 'status')).url, manager.url, 'Project switching retains the packaged manager.');
    assert.equal((await cli('status', 'package-smoke')).url, session.url);
  } finally {
    socket.close();
    await once(socket, 'close');
  }
  assert.equal((await cli('manager', 'stop')).active, false);
  assert.deepEqual((await cli('pages', 'package-smoke')).pages, []);
  await assert.rejects(cli('tools', 'package-smoke'), (error) => {
    let failure = /** @type {Error & { stdout: string }} */ (error);
    return JSON.parse(failure.stdout).error.code === 'PAGE_UNAVAILABLE';
  });
  await writeFile(join(caller, 'invalid call.json'), '{}');
  await assert.rejects(cli('call', 'package-smoke', '--file', 'invalid call.json'), (error) => {
    let failure = /** @type {Error & { stdout: string }} */ (error);
    return JSON.parse(failure.stdout).error.code === 'INVALID_INPUT';
  });
  let transport = new StdioClientTransport({
    command: process.execPath,
    args: [npm, 'exec', '--yes', '--offline', '--package', archive, '--', 'symbiote-agui', 'mcp'],
    cwd: caller,
    env: /** @type {Record<string, string>} */ (environment),
    stderr: 'pipe',
  });
  let mcp = new Client({ name: 'package-smoke', version: '1.0.0' });
  try {
    await mcp.connect(transport);
    let catalog = (await mcp.listTools()).tools.map((tool) => tool.name);
    for (let name of Object.keys(MCP_TOOLS)) { assert.ok(catalog.includes(name), `Packaged MCP tool: ${name}`); }
    let result = await mcp.callTool({ name: 'list_pages', arguments: { sessionId: 'package-smoke' } });
    assert.partialDeepStrictEqual(result, { structuredContent: { sessionId: 'package-smoke', pages: [] }, isError: false });
  } finally {
    await mcp.close();
  }
  await writeFile(join(caller, 'view with spaces.html'), '<h1 class="w-[123px]">Packaged AGUI</h1>');
  assert.equal((await cli('insert', 'package-smoke', '--file', 'view with spaces.html')).delivery, 'queued');
  for (let path of [new URL(session.url).pathname, '/client/index.js', '/styles.css.js']) {
    let response = await fetch(new URL(path, session.url));
    assert.equal(response.status, 200, path);
    let content = await response.text();
    assert.ok(content.length > 0, path);
    if (path === '/styles.css.js') { assert.match(content, /123px/); }
  }
  assert.deepEqual((await cli('events', 'package-smoke')).events, []);
  assert.equal((await cli('stop', 'package-smoke')).state, 'stopped');
  started = false;
  assert.equal((await cli('status', 'package-smoke')).state, 'stopped');
  await unlink(join(caller, 'view with spaces.html'));
  let restored = await cli('start', 'package-smoke', '--no-open');
  started = true;
  assert.equal(restored.restored, true);
  assert.equal((await cli('proxy', 'status', 'package-smoke')).proxy.enabled, true);
  assert.equal((await cli('proxy', 'remove', 'package-smoke', 'https://example.org')).proxy.enabled, false);
  assert.equal(new URL(restored.url).pathname, new URL(session.url).pathname);
  assert.deepEqual(Buffer.from(await (await fetch(new URL('_assets/images/logo.png', restored.url))).arrayBuffer()), logo);
  assert.match(await (await fetch(new URL('/styles.css.js', restored.url))).text(), /123px/);
  assert.equal((await cli('clear', 'package-smoke')).cleared, true);
  assert.equal((await fetch(new URL('_assets/images/logo.png', restored.url))).status, 404);
  assert.deepEqual(await readFile(logoSource), logo);
  await cli('stop', 'package-smoke');
  started = false;
  assert.equal((await cli('clear', 'package-smoke')).cleared, true);
  let empty = await cli('start', 'package-smoke', '--no-open');
  started = true;
  assert.equal(empty.restored, false);
  assert.doesNotMatch(await (await fetch(new URL('/styles.css.js', empty.url))).text(), /123px/);
  let cleared = await cli('clear-all');
  assert.equal(cleared.ok, true);
  assert.equal(cleared.total, 1);
  assert.partialDeepStrictEqual(cleared.sessions, [{ ok: true, sessionId: 'package-smoke', cleared: true }]);
  let stopped = await cli('stop-all');
  assert.equal(stopped.ok, true);
  assert.equal(stopped.total, 1);
  started = false;
});
