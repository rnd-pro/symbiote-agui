import { randomUUID } from 'node:crypto';
import { WebSocket, WebSocketServer } from 'ws';
import { HEARTBEAT_MS, MAX_EVENT_BYTES, MAX_PAGE_MESSAGE_BYTES, PAGE_REQUEST_TIMEOUT_MS, PAGE_ROLE, PAGE_DISCONNECT_CODE } from '../transport/constants.js';
import { CommandError } from '../shared/command-error.js';
import { isPageOrigin } from './page-access.js';
import { SharedPages } from './shared-pages.js';
import { PageFeedback } from './page-feedback.js';
import { PageData } from './page-data.js';
import { PageConnectors } from './page-connectors.js';
import { rejectUpgrade } from '../shared/server.js';

export class PageConnection {
  /** @type {Set<WebSocket>} */
  clients = new Set();
  /** @type {Map<string, import('../../types/session.js').PendingPageRequest>} */
  pending = new Map();
  /** @type {Map<string, import('../../types/tools.js').PagePeer>} */
  pages = new Map();
  shared = new SharedPages(this.pages);

  /**
   * @param {import('node:http').Server} server
   * @param {string} origin
   * @param {import('../../types/session.js').PageAccess} access
   * @param {(socket: WebSocket) => Promise<void>} initialize
   * @param {(message: Extract<import('../../types/transport.js').PageMessage, { type: 'event' }>) => void} onEvent
   * @param {import('../feedback/session-feedback.js').SessionFeedback} [feedback]
   * @param {import('../data/commits.js').SessionData} [data]
   * @param {import('../connectors/session.js').SessionConnectors} [connectors]
   * @param {PageConnectors['serialize']} [serialize]
   */
  constructor(server, origin, access, initialize, onEvent, feedback, data, connectors, serialize) {
    this.feedback = feedback ? new PageFeedback(feedback, this.pages, this.pending) : undefined;
    this.data = data ? new PageData(data, this.pages, this.pending) : undefined;
    this.connectors = connectors && serialize ? new PageConnectors(connectors, this.pages, this.pending, serialize) : undefined;
    this.server = new WebSocketServer({ noServer: true, maxPayload: MAX_PAGE_MESSAGE_BYTES });
    server.on('upgrade', (request, socket, head) => {
      let endpoint;
      try { endpoint = new URL(request.url || '/', origin); }
      catch { socket.destroy(); return; }
      let mode = endpoint.searchParams.get('mode');
      let validQuery = access.sharing && ['user', 'viewer'].includes(mode || '') && [...endpoint.searchParams.keys()].length === 1;
      if (endpoint.pathname !== access.socketPath || (endpoint.search && !validQuery) || !isPageOrigin(request.headers.origin, origin, access)) {
        rejectUpgrade(socket);
        return;
      }
      this.server.handleUpgrade(request, socket, head, (client) => this.server.emit('connection', client, request));
    });

    /** @type {Set<WebSocket>} */
    let alive = new Set();
    this.server.on('connection', (socket, request) => {
      this.clients.add(socket);
      let pageId = randomUUID();
      let endpoint = new URL(request.url || '/', origin);
      let viewerRequested = endpoint.searchParams.get('mode') === 'viewer';
      /** @type {import('../../types/tools.js').PagePeer} */
      let page = {
        backendLocal: request.headers.origin === origin && request.headers.host === new URL(origin).host
          && !Object.keys(request.headers).some((name) => name === 'forwarded' || name.startsWith('x-forwarded-') || name.startsWith('cf-')),
        socket, url: new URL(`${access.path}${endpoint.search}`, request.headers.origin).href,
        viewerRequested,
        connectedAt: new Date().toISOString(),
        title: 'AGUI', ready: false, error: '',
      };
      this.pages.set(pageId, page);
      this.shared.assign(page);
      alive.add(socket);
      socket.on('pong', () => alive.add(socket));
      socket.on('error', () => socket.terminate());
      socket.on('close', () => {
        this.clients.delete(socket);
        this.pages.delete(pageId);
        this.shared.annotations.disconnect(page);
        this.feedback?.disconnect(socket);
        this.data?.disconnect(socket);
        this.shared.notify();
        alive.delete(socket);
        for (let [id, pending] of this.pending) {
          if (pending.socket === socket) {
            this.finish(id, new Error('The page disconnected during the request. Its outcome may be unknown; do not retry automatically.'));
          }
        }
      });
      socket.on('message', (data, binary) => {
        try {
          if (binary) { throw new Error('Expected JSON text.'); }
          let message = /** @type {import('../../types/transport.js').PageMessage} */ (JSON.parse(data.toString()));
          if (message.type === 'hello' && typeof message.title === 'string') {
            page.title = message.title.slice(0, 200);
            return;
          }
          if (message.type === 'annotation') {
            if (!this.shared.enabled) { throw new Error('Annotations require a shared page.'); }
            this.shared.annotations.receive(page, message, Buffer.byteLength(data.toString()));
            return;
          }
          if (page.role === PAGE_ROLE.VIEWER) { throw new Error('Viewers cannot send actions or state.'); }
          if (message.type === 'connector-call' || message.type === 'connector-read' || message.type === 'connector-authorize') {
            if (!this.connectors) { throw new Error('Connector transport is unavailable.'); }
            this.connectors.receive(socket, message, Buffer.byteLength(data.toString()));
            return;
          }
          if (message.type === 'data-commit' || message.type === 'data-read' || message.type === 'session-info-read') {
            if (!this.data) { throw new Error('Data commits are unavailable.'); }
            this.data.receive(socket, message, Buffer.byteLength(data.toString()));
            return;
          }
          if (message.type === 'feedback-submit' || message.type === 'feedback-read') {
            if (!this.feedback) { throw new Error('Feedback transport is unavailable.'); }
            this.feedback.receive(socket, message, Buffer.byteLength(data.toString()));
            return;
          }
          if (message.type === 'snapshot') {
            this.shared.publish(page, message);
            return;
          }
          if (message.type === 'result' && typeof message.id === 'string' && this.pending.get(message.id)?.socket === socket) {
            this.finish(message.id, message.error ? new Error(String(message.error).slice(0, 2000)) : undefined, message.result);
          } else if (message.type === 'event' && typeof message.name === 'string' && message.name.length > 0 && message.name.length <= 128 && Buffer.byteLength(data.toString()) <= MAX_EVENT_BYTES) {
            onEvent(message);
          }
        } catch {
          socket.close(1008, 'Invalid page message.');
        }
      });
      this.feedback?.connect(socket);
      this.data?.connect(socket);
      this.connectors?.connect(socket);
      let initialized = page.role === PAGE_ROLE.VIEWER ? Promise.resolve() : initialize(socket);
      void initialized.then(() => { page.ready = true; this.shared.notify(); this.connectors?.connect(socket); }).catch((error) => {
        page.error = String(error.message);
        onEvent({ type: 'event', name: 'agui:error', data: { message: String(error.message).slice(0, 2000) } });
        console.error('Could not restore page:', error.message);
      });
    });
    this.heartbeat = setInterval(() => {
      for (let socket of this.clients) {
        if (!alive.delete(socket)) {
          socket.terminate();
        } else {
          socket.ping();
        }
      }
    }, HEARTBEAT_MS);
    this.heartbeat.unref();
  }

  /** @returns {import('../../types/tools.js').ConnectedPage[]} */
  listPages() {
    return Array.from(this.pages, ([
      pageId,
      page,
    ]) => ({
      pageId,
      url: page.url || '',
      title: page.title,
      ready: page.ready,
      ...(page.role ? {
        role: page.role,
      } : {}),
      ...(page.connectedAt ? {
        connectedAt: page.connectedAt,
      } : {}),
    }));
  }

  /** @param {string} pageId */
  async disconnectPage(pageId) {
    let page = this.pages.get(pageId);
    if (!page || page.socket.readyState !== WebSocket.OPEN) { throw new CommandError('This browser connection has already ended. Refresh Connections.'); }
    await new Promise((resolve) => {
      let timeout = setTimeout(() => page.socket.terminate(), 500);
      page.socket.once('close', () => { clearTimeout(timeout); resolve(undefined); });
      page.socket.close(PAGE_DISCONNECT_CODE, 'Disconnected by manager');
    });
  }

  /**
   * @param {string} id
   * @param {Error} [error]
   * @param {unknown} [result]
   */
  finish(id, error, result) {
    let pending = this.pending.get(id);
    if (!pending) { return; }
    this.pending.delete(id);
    clearTimeout(pending.timer);
    error ? pending.reject(error) : pending.resolve(result);
  }

  /**
   * @param {WebSocket} socket
   * @param {import('../../types/transport.js').PageCommand} command
   * @returns {Promise<unknown>}
   */
  request(socket, command) {
    return new Promise((resolve, reject) => {
      if ([...this.pages.values()].some((page) => page.socket === socket && page.role === PAGE_ROLE.VIEWER)) {
        reject(new Error('Viewers cannot execute page commands. Select the user page.'));
        return;
      }
      let id = randomUUID();
      let timer = setTimeout(() => this.finish(id, new Error('The page request timed out. Its outcome may be unknown; do not retry automatically.')), PAGE_REQUEST_TIMEOUT_MS);
      this.pending.set(id, { socket, timer, resolve, reject });
      if (socket.readyState !== WebSocket.OPEN) {
        this.finish(id, new Error('The page is disconnected.'));
        return;
      }
      socket.send(JSON.stringify({ ...command, id }), (error) => {
        if (error) { this.finish(id, error); }
      });
    });
  }

  /** @param {import('../../types/transport.js').PageCommand} command */
  async broadcast(command) {
    let {
      latest,
      revision,
    } = this.shared;
    if (command.type === 'render') { this.shared.reset(command.revision); }
    let clients = [...this.pages.values()].filter((page) => page.role !== PAGE_ROLE.VIEWER).map((page) => page.socket);
    let results = await Promise.allSettled(clients.map((socket) => this.request(socket, command)));
    let failure = results.find((result) => result.status === 'rejected');
    if (failure?.status === 'rejected') {
      if (command.type === 'render') { this.shared.restore(revision, latest); }
      throw failure.reason;
    }
    return clients.length;
  }

  async close() {
    this.shared.close();
    this.feedback?.close();
    this.data?.close();
    clearInterval(this.heartbeat);
    for (let id of this.pending.keys()) {
      this.finish(id, new Error('The session ended.'));
    }
    for (let socket of this.clients) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'stop' }));
        socket.close(1000, 'Session ended');
      }
    }
    let timeout = setTimeout(() => {
      for (let socket of this.clients) { socket.terminate(); }
    }, 500);
    await new Promise((resolve) => this.server.close(resolve));
    clearTimeout(timeout);
  }
}
