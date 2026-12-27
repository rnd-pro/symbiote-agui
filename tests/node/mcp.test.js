import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { connectMcp, mcpCall } from './mcp-client.js';
import { temporaryState } from './state-fixture.js';
import { parseCommand } from '../../src/cli/parse.js';
import { validateToolInput } from '../../src/tools/validation.js';
import { OPERATIONS } from '../../src/operations/catalog.js';
import { OPERATION_RISK } from '../../src/operations/constants.js';
import { MCP_TOOLS } from '../../src/mcp/catalog.js';
import { INSTRUCTIONS } from '../../src/mcp/instructions.js';
import { GUIDE_TOPICS } from '../../src/operations/guide.js';
import { withProject } from '../../src/config/project.js';
import { stopSession } from '../../src/sessions/lifecycle.js';

test('MCP uses real stdio negotiation, exposes schemas, and reports invalid or absent sessions', async (t) => {
  let state = await temporaryState();
  t.after(() => state.close());
  let client = await connectMcp();
  t.after(() => client.close());
  let tools = await client.listTools();
  assert.deepEqual(tools.tools.map((tool) => tool.name).sort(), Object.keys(MCP_TOOLS).sort());
  assert.deepEqual(parseCommand(['mcp']), { kind: 'mcp' });
  assert.throws(() => parseCommand(['mcp', 'session']));
  assert.throws(() => parseCommand(['mcp', '--no-open']));
  let absent = await mcpCall(client, 'list_pages', { sessionId: 'absent' });
  assert.equal(absent.isError, true);
  assert.equal(absent.data.error.code, 'SESSION_STOPPED');
  assert.equal((await mcpCall(client, 'list_pages', { sessionId: '../escape' })).isError, true);
  assert.equal((await mcpCall(client, 'call_tool', { sessionId: 'absent', name: 'missing' })).isError, true);
  await client.ping();
});

for (let version of [
  '2025-11-25',
  '2026-07-28',
]) {
  test(`MCP serves tools to a client that requires protocol ${version}`, async (t) => {
    let state = await temporaryState();
    t.after(() => state.close());
    let mode = /** @type {import('@modelcontextprotocol/client').VersionNegotiationMode} */ (
      version === '2025-11-25' ? 'legacy' : { pin: version }
    );
    let client = await connectMcp({
      mode,
    });
    t.after(() => client.close());
    assert.equal(client.getNegotiatedProtocolVersion(), version);
    assert.equal(client.getInstructions(), INSTRUCTIONS);
    assert.deepEqual((await client.listTools()).tools.map((tool) => tool.name).sort(), Object.keys(MCP_TOOLS).sort());
    let absent = await mcpCall(client, 'list_pages', {
      sessionId: 'absent',
    });
    assert.equal(absent.isError, true);
    assert.equal(absent.data.error.code, 'SESSION_STOPPED');
  });
}

test('tool schemas validate constraints and references without coercing input', () => {
  let schema = {
    type: 'object',
    properties: { count: { $ref: '#/$defs/count' } },
    $defs: { count: { type: 'integer', minimum: 1, maximum: 3 } },
    required: ['count'],
    additionalProperties: false,
  };
  validateToolInput(schema, { count: 2 });
  for (let input of [{}, { count: '2' }, { count: 0 }, { count: 4 }, { count: 2, other: 1 }]) {
    assert.throws(() => validateToolInput(schema, input), /schema/);
  }
  assert.throws(() => validateToolInput({ type: 'nonexistent-type' }, {}), /cannot be validated/);
});

test('server instructions survive the limits of clients that shorten them', () => {
  assert.ok(INSTRUCTIONS.split('\n\n')[0].length <= 512);
  assert.ok(INSTRUCTIONS.length <= 4096);
});

test('the project argument selects the library that the CLI would use in that directory', async (t) => {
  let state = await temporaryState();
  delete process.env.AGUI_LIBRARY_DIR;
  let project = join(state.directory, 'shop');
  let nested = join(project, 'src');
  let other = join(state.directory, 'other');
  await mkdir(nested, {
    recursive: true,
  });
  await mkdir(other);
  await writeFile(join(project, '.agui.json'), '{"folder":"aguis"}');
  t.after(async () => {
    for (let directory of [
      project,
      other,
    ]) { await withProject(directory, () => stopSession('orders')); }
    await state.close();
  });
  let client = await connectMcp();
  t.after(() => client.close());
  let shown = await mcpCall(client, 'show', {
    project: nested,
    sessionId: 'orders',
    html: '<h1>Shop orders</h1>',
  });
  assert.equal(shown.isError, false);
  assert.equal(shown.data.delivery, 'queued');
  assert.equal(await readFile(join(project, 'aguis', 'orders.html'), 'utf8'), '<h1>Shop orders</h1>');
  assert.equal((await mcpCall(client, 'get_status', {
    project: other,
  })).data.total, 0);
  let separate = await mcpCall(client, 'open_session', {
    project: other,
    sessionId: 'orders',
    openPage: false,
  });
  assert.equal(separate.data.saved, false);
  assert.notEqual(separate.data.instanceId, shown.data.instanceId);
  let reused = await mcpCall(client, 'open_session', {
    project,
    sessionId: 'orders',
    openPage: false,
  });
  assert.equal(reused.data.saved, true);
  assert.equal(reused.data.instanceId, shown.data.instanceId);
  let { sessions } = (await mcpCall(client, 'get_status', {
    project,
  })).data;
  assert.deepEqual(sessions, [
    {
      sessionId: 'orders',
      state: 'waiting',
      active: true,
      url: reused.data.url,
      clients: 0,
    },
  ]);
  for (let invalid of [
    'shop',
    join(state.directory, 'missing'),
    join(project, '.agui.json'),
  ]) {
    let refused = await mcpCall(client, 'get_status', {
      project: invalid,
    });
    assert.equal(refused.data.error.code, 'INVALID_INPUT');
  }
});

test('show accepts exactly one source and reads only absolute HTML files, before it starts a session', async (t) => {
  let state = await temporaryState();
  t.after(async () => {
    await stopSession('desk');
    await state.close();
  });
  let page = join(state.directory, 'page.html');
  let secret = join(state.directory, 'secret.txt');
  await writeFile(page, '<h1>From a file</h1>');
  await writeFile(secret, 'private');
  let client = await connectMcp();
  t.after(() => client.close());
  for (let source of [
    {},
    {
      html: '<p></p>',
      file: page,
    },
    {
      file: 'page.html',
    },
    {
      file: secret,
    },
    {
      file: join(state.directory, 'missing.html'),
    },
  ]) {
    let refused = await mcpCall(client, 'show', {
      sessionId: 'desk',
      ...source,
    });
    assert.equal(refused.data.error.code, 'INVALID_INPUT');
  }
  assert.equal((await mcpCall(client, 'get_status', {
    sessionId: 'desk',
  })).data.active, false);
  assert.equal((await mcpCall(client, 'show', {
    sessionId: 'desk',
    file: page,
  })).isError, false);
  assert.equal((await mcpCall(client, 'open_session', {
    sessionId: 'desk',
    openPage: false,
  })).data.saved, true);
});

test('guide serves the skill and every topic that the skill lists', async (t) => {
  let state = await temporaryState();
  t.after(() => state.close());
  let client = await connectMcp();
  t.after(() => client.close());
  let skill = (await mcpCall(client, 'guide', {})).data.markdown;
  assert.equal(skill, await readFile(new URL('../../skills/agui/SKILL.md', import.meta.url), 'utf8'));
  let listed = [...skill.split('\n## Topics\n')[1].matchAll(/^- \[(\w+)\]\(\.\/topics\/\1\.md\)/gm)].map((match) => match[1]);
  assert.deepEqual(listed.sort(), GUIDE_TOPICS);
  for (let topic of listed) {
    let { data } = await mcpCall(client, 'guide', {
      topic,
    });
    assert.equal(data.topic, topic);
    assert.match(data.markdown, /^# /);
  }
  assert.equal((await mcpCall(client, 'guide', { topic: '../SKILL' })).isError, true);
});

test('annotations tell clients which tools read, publish, or delete', async (t) => {
  let client = await connectMcp();
  t.after(() => client.close());
  for (let { name, annotations } of (await client.listTools()).tools) {
    let { risk } = OPERATIONS[/** @type {keyof typeof MCP_TOOLS} */ (name)];
    let pageDefined = risk === OPERATION_RISK.PAGE_DEFINED;
    assert.equal(annotations?.readOnlyHint, risk === OPERATION_RISK.READ, name);
    assert.equal(annotations?.openWorldHint, pageDefined || risk === OPERATION_RISK.PUBLIC, name);
    if (!pageDefined && risk !== OPERATION_RISK.READ) {
      assert.equal(annotations?.destructiveHint, risk === OPERATION_RISK.DESTRUCTIVE, name);
    }
  }
});

test('an agent finds, documents, creates, stops, and clears interfaces without the CLI', async (t) => {
  let state = await temporaryState();
  let sessionId = 'orders';
  let client = await connectMcp();
  t.after(async () => {
    await stopSession(sessionId);
    await client.close();
    await state.close();
  });
  /**
   * @param {keyof typeof MCP_TOOLS} name
   * @param {Record<string, unknown>} [args]
   */
  async function use(name, args) {
    let result = await mcpCall(client, name, args ?? {
      sessionId,
    });
    assert.equal(result.isError, false, JSON.stringify(result.data));
    return result.data;
  }

  let [template] = (await use('list_templates', {})).templates;
  let { defaults } = await use('describe_template', {
    templateId: template.id,
  });
  await use('create_from_template', {
    sessionId,
    templateId: template.id,
    configuration: defaults,
  });
  let { htmlPath } = await use('describe_session');
  let html = await readFile(htmlPath, 'utf8');
  await use('save_session', {
    sessionId,
    description: '# Orders\n\nReview open lamp orders.\n',
  });
  assert.equal(await readFile(htmlPath, 'utf8'), html, 'Writing the description keeps the interface.');
  assert.equal((await use('find_sessions', {
    query: 'lamp orders',
  })).definitions[0].title, 'Orders');

  let file = join(state.directory, 'brief.md');
  await writeFile(file, '# Brief');
  assert.equal((await mcpCall(client, 'add_asset', {
    sessionId,
    file: 'brief.md',
  })).data.error.code, 'INVALID_INPUT');
  let { total } = await use('list_assets');
  await use('add_asset', {
    sessionId,
    file,
    path: 'documents/brief.md',
  });
  assert.equal((await use('list_assets')).total, total + 1);
  await use('remove_asset', {
    sessionId,
    path: 'documents/brief.md',
  });
  assert.equal((await use('list_assets')).total, total);

  assert.equal((await mcpCall(client, 'share_session', {
    sessionId,
  })).data.error.code, 'SESSION_STOPPED');
  await use('open_session', {
    sessionId,
    openPage: false,
  });
  assert.equal((await use('stop_session')).state, 'stopped');
  assert.equal((await use('find_sessions', {})).total, 1);
  await use('clear_session');
  assert.equal((await use('open_session', {
    sessionId,
    openPage: false,
  })).saved, false);
});
