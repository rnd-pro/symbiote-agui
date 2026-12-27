import { readFile, writeFile } from 'node:fs/promises';

let root = new URL('../', import.meta.url);

/** @param {string} path */
async function read(path) {
  return JSON.parse(await readFile(new URL(path, root), 'utf8'));
}

/**
 * @param {string} path
 * @param {unknown} manifest
 */
async function write(path, manifest) {
  await writeFile(new URL(path, root), `${JSON.stringify(manifest, null, 2)}\n`);
}

let {
  name,
  version,
} = await read('package.json');

/**
 * Clients can start the server inside this package's folder, where npx takes a plain
 * `symbiote-agui@<version>` for the uninstalled local package. The `npm:` prefix prevents that.
 * @param {{ mcpServers: Record<string, { args: string[] }> }} manifest
 */
function pinServer(manifest) {
  let prefix = `npm:${name}@`;
  let args = manifest.mcpServers.agui.args;
  args[args.findIndex((arg) => arg.startsWith(prefix))] = `${prefix}${version}`;
}

let claude = await read('.claude-plugin/plugin.json');
claude.version = version;
pinServer(claude);
await write('.claude-plugin/plugin.json', claude);

let portable = await read('plugin.json');
portable.version = version;
await write('plugin.json', portable);

let servers = await read('mcp.json');
pinServer(servers);
await write('mcp.json', servers);
