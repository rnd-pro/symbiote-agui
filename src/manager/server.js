import { timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { buildClient } from '../server/client-build.js';
import { libraryAssets, libraryEntry } from '../server/library.js';
import { WebSocketServer, WebSocket } from 'ws';
import { closeServer, rejectUpgrade, waitForServer } from '../shared/server.js';
import { ManagerOperations } from './operations.js';
import { MANAGER_PATH, MANAGER_SOCKET_PATH, MANAGER_PROTOCOL_VERSION } from './constants.js';
import { createManagerStyles } from './styles.js';
import { MANAGER_SECTIONS } from './sections.js';
import { projectId } from '../projects/identity.js';
import { validManagerQuery } from './scope.js';
import { ICON_STYLESHEET_ORIGIN, ICON_FONT_ORIGIN } from '../../uilib/content/icon/font.js';

/**
 * @param {unknown} value
 * @param {string} expected
 */
function authorized(value, expected) {
  return typeof value === 'string' && Buffer.byteLength(value) === Buffer.byteLength(expected)
    && timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

/**
 * @param {import('../../types/manager.js').ManagerRecord} record
 * @param {() => void} stop
 */
export async function startManagerServer(record, stop) {
  let [stylesheet, client] = await Promise.all([
    createManagerStyles(),
    buildClient(fileURLToPath(new URL('./page/index.js', import.meta.url))),
  ]);
  let serveLibrary = await libraryAssets();
  let selectedLibrary = libraryEntry();
  let remote = selectedLibrary.startsWith('https:') ? ` ${new URL(selectedLibrary).origin}` : '';
  let operations = new ManagerOperations(record);
  let origin = '';
  let host = '';
  let assets = new URL('./page/', import.meta.url);
  let files = new Map([[MANAGER_PATH, new URL('index.html', assets)]]);
  files.set(`${MANAGER_PATH}page/theme.js`, new URL('theme.js', assets));
  for (let [
    name,
    file,
  ] of Object.entries(MANAGER_SECTIONS)) {
    files.set(`${MANAGER_PATH}page/sections/${name}.html`, file);
  }
  /**
   * @param {import('node:http').IncomingMessage} request
   * @param {import('node:http').ServerResponse} response
   */
  let handle = async (request, response) => {
    if (await serveLibrary(request, response)) { return; }
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'self'${remote}; style-src 'self'${remote} ${ICON_STYLESHEET_ORIGIN}; img-src data:; font-src data: ${ICON_FONT_ORIGIN}; connect-src 'self'${remote}; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`);
    if (request.headers.host !== host || (request.headers.origin && request.headers.origin !== origin)) {
      response.writeHead(403).end(); return;
    }
    if (!URL.canParse(request.url || '', origin)) { response.writeHead(400).end(); return; }
    let endpoint = new URL(request.url || '', origin);
    let path = endpoint.pathname;
    if (endpoint.search && (path !== MANAGER_PATH || !validManagerQuery(endpoint.searchParams))) {
      response.writeHead(404).end(); return;
    }
    if ([`${MANAGER_PATH}status`, `${MANAGER_PATH}stop`].includes(path)) {
      if (!authorized(request.headers.authorization, `Bearer ${record.token}`)) { response.writeHead(403).end(); return; }
      if ((path.endsWith('/status') && request.method !== 'GET') || (path.endsWith('/stop') && request.method !== 'POST')) {
        response.writeHead(405).end(); return;
      }
      response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ instanceId: record.instanceId, pid: process.pid, protocolVersion: MANAGER_PROTOCOL_VERSION }));
      if (path.endsWith('/stop')) { setImmediate(stop); }
      return;
    }
    if (request.method !== 'GET') { response.writeHead(405).end(); return; }
    if (path === `${MANAGER_PATH}page/styles.css`) {
      response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' }).end(stylesheet);
      return;
    }
    if (path === `${MANAGER_PATH}page/index.js`) {
      response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }).end(client);
      return;
    }
    let file = files.get(path);
    if (!file) { response.writeHead(404).end(); return; }
    try {
      let content = await readFile(file);
      if (path === MANAGER_PATH) { content = Buffer.from(content.toString().replace('</head>', `<link rel="stylesheet" href="${selectedLibrary.replace(/library\.js$/, 'styles.css')}"></head>`)); }
      let type = file.pathname.endsWith('.html') ? 'text/html' : file.pathname.endsWith('.css') ? 'text/css' : 'text/javascript';
      response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` }).end(content);
    } catch { response.writeHead(404).end(); }
  };
  let server = createServer((request, response) => {
    handle(request, response).catch((error) => {
      console.error(error);
      if (!response.headersSent) { response.writeHead(500); }
      response.end();
    });
  });
  let sockets = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024, perMessageDeflate: false });
  /** @type {Set<Promise<import('../../types/manager.js').ManagerResult>>} */
  let inflight = new Set();
  let closing = false;
  server.on('upgrade', (request, socket, head) => {
    if (closing || request.url !== MANAGER_SOCKET_PATH || request.headers.host !== host || request.headers.origin !== origin) {
      rejectUpgrade(socket); return;
    }
    sockets.handleUpgrade(request, socket, head, (client) => sockets.emit('connection', client));
  });
  sockets.on('connection', (socket) => {
    let authenticated = false;
    let pending = 0;
    let timer = setTimeout(() => socket.close(1008, 'Authentication required'), 5_000);
    socket.on('close', () => clearTimeout(timer));
    socket.on('error', () => {});
    socket.on('message', async (data, binary) => {
      try {
        if (binary || closing) { socket.close(1008, 'Invalid request'); return; }
        let message = JSON.parse(data.toString());
        if (!authenticated) {
          if (message.type !== 'authenticate' || !authorized(message.token, record.token)) { socket.close(1008, 'Unauthorized'); return; }
          authenticated = true;
          clearTimeout(timer);
          socket.send(JSON.stringify({ type: 'authorized', projectId: projectId(operations.defaultFolder) }));
          return;
        }
        if (pending >= 16) { socket.close(1008, 'Too many pending requests'); return; }
        pending += 1;
        let operation = operations.dispatch(message);
        inflight.add(operation);
        try {
          let result = await operation;
          if (socket.readyState === WebSocket.OPEN) { socket.send(JSON.stringify({ id: typeof message.id === 'string' ? message.id : '', result })); }
        } finally { pending -= 1; inflight.delete(operation); }
      } catch { socket.close(1008, 'Invalid request'); }
    });
  });
  try {
    server.listen(0, '127.0.0.1');
    origin = await waitForServer(server);
    host = new URL(origin).host;
    return {
      url: `${origin}${MANAGER_PATH}`,
      operations,
      async close() {
        closing = true;
        for (let client of sockets.clients) { client.terminate(); }
        await new Promise((resolve) => sockets.close(resolve));
        await Promise.allSettled(inflight);
        await closeServer(server);
      },
    };
  } catch (error) {
    sockets.close();
    await closeServer(server);
    throw error;
  }
}
