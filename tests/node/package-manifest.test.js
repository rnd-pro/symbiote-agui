import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('published runtime dependencies resolve without a local checkout', async () => {
  let manifest = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  for (let dependencies of [
    manifest.dependencies,
    manifest.optionalDependencies,
  ]) {
    for (let [
      name,
      specifier,
    ] of Object.entries(dependencies || {})) {
      assert.doesNotMatch(
        specifier,
        /^(?:(?:git\+)?file:|link:|workspace:|[./~\\]|[a-z]:[\\/])/i,
        `${name} must not depend on files outside the published package.`,
      );
    }
  }
});

test('plugin manifests start the server version that they ship with', async () => {
  let [
    manifest,
    claude,
    portable,
    servers,
  ] = await Promise.all([
    'package.json',
    '.claude-plugin/plugin.json',
    'plugin.json',
    'mcp.json',
  ].map(async (path) => JSON.parse(await readFile(new URL(`../../${path}`, import.meta.url), 'utf8'))));
  let hint = 'Run node scripts/sync-plugin-version.js after changing the package version.';
  assert.equal(claude.version, manifest.version, hint);
  assert.equal(portable.version, manifest.version, hint);
  for (let { mcpServers } of [
    claude,
    servers,
  ]) {
    assert.equal(mcpServers.agui.command, 'npx');
    assert.deepEqual(mcpServers.agui.args, [
      '-y',
      `npm:${manifest.name}@${manifest.version}`,
      'mcp',
    ], hint);
  }
});
