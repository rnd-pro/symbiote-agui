import { MANAGER_SOCKET_PATH, MANAGER_CLIENT_TIMEOUT_MS } from '../constants.js';
import { TUNNEL_OPEN_TIMEOUT_MS } from '../../tunnel/constants.js';
import { validProjectId } from '../../projects/identifiers.js';
import { managerSessionKey, validManagerScope } from '../scope.js';
import { AppRouter } from '@symbiotejs/symbiote/core/AppRouter.js';
import { MANAGER_ROUTES } from '../sections.js';

export const CONNECTION_LOST_MESSAGE = 'Connection lost. The operation outcome may be unknown. Reconnecting will refresh status; actions are not replayed.';

export class ManagerConnection {
  /** @type {WebSocket | undefined} */
  socket;
  /** @type {Map<string, { resolve(value: import('../../../types/manager.js').ManagerResult): void; reject(error: Error): void; timer: ReturnType<typeof setTimeout> }>} */
  pending = new Map();
  ready = false;
  closed = false;
  retry = 500;
  /** @type {string | undefined} */
  projectId;
  /** @type {import('../../../types/manager.js').ManagerSession[]} */
  sessions = [];
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  reconnect;

  /**
   * @param {(ready: boolean, message: string) => void} status
   * @param {() => void} connected
   */
  constructor(status, connected) {
    this.status = status;
    this.connected = connected;
    let fragment = location.hash.slice(1);
    let requestedProject = new URL(location.href).searchParams.get('project');
    if (validManagerScope(requestedProject)) { this.projectId = requestedProject || undefined; }
    this.token = '';
    try {
      if (/^[a-f0-9]{64}$/.test(fragment)) { localStorage.setItem('agui-manager-token', fragment); }
      this.token = localStorage.getItem('agui-manager-token') || '';
      let project = requestedProject || sessionStorage.getItem('agui-manager-project');
      if (validManagerScope(project)) {
        this.projectId = project || undefined;
        sessionStorage.setItem('agui-manager-project', project || '');
      }
    } catch { this.token = fragment; }
    this.reflectProject();
  }

  connect() {
    if (!this.token) { this.status(false, 'Open launchUrl from npx symbiote-agui manager to connect this browser.'); return; }
    this.status(false, 'Connecting...');
    let socket = new WebSocket(new URL(MANAGER_SOCKET_PATH, location.href).href.replace(/^http/, 'ws'));
    this.socket = socket;
    socket.addEventListener('open', () => socket.send(JSON.stringify({ type: 'authenticate', token: this.token })));
    socket.addEventListener('message', (event) => {
      let reply = JSON.parse(event.data);
      if (reply.type === 'authorized') {
        if (!this.projectId && validProjectId(reply.projectId)) { this.setProject(reply.projectId); }
        this.ready = true;
        this.retry = 500;
        this.status(true, 'Connected');
        this.connected();
        return;
      }
      let request = this.pending.get(reply.id);
      if (request) {
        clearTimeout(request.timer);
        this.pending.delete(reply.id);
        request.resolve(reply.result);
      }
    });
    socket.addEventListener('close', (event) => {
      this.ready = false;
      for (let request of this.pending.values()) {
        clearTimeout(request.timer);
        request.reject(new Error(CONNECTION_LOST_MESSAGE));
      }
      this.pending.clear();
      if (this.closed) { return; }
      if (event.code === 1008) {
        this.status(false, 'Connection refused. Reopen launchUrl from npx symbiote-agui manager.');
        return;
      }
      this.status(false, 'Disconnected. Showing the last snapshot. Reconnecting...');
      this.reconnect = setTimeout(() => this.connect(), this.retry);
      this.retry = Math.min(this.retry * 2, 5_000);
    });
    socket.addEventListener('error', () => {});
  }

  /**
   * @param {import('../../../types/manager.js').ManagerOperation} operation
   * @param {Partial<import('../../../types/manager.js').ManagerRequest>} [options]
   * @returns {Promise<import('../../../types/manager.js').ManagerResult>}
   */
  request(operation, options = {}) {
    if (!this.ready || this.socket?.readyState !== WebSocket.OPEN) { return Promise.reject(new Error('Manager is disconnected.')); }
    let id = crypto.randomUUID();
    let socket = this.socket;
    return new Promise((resolve, reject) => {
      let timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error('Request timed out. Its outcome may be unknown. Status will be refreshed after reconnecting.'));
        socket.close();
      }, operation === 'open public' || operation.endsWith('tunnel renew') ? TUNNEL_OPEN_TIMEOUT_MS : MANAGER_CLIENT_TIMEOUT_MS);
      this.pending.set(id, { resolve, reject, timer });
      let session = this.sessions.find((row) => managerSessionKey(row) === options.sessionId);
      socket.send(JSON.stringify({
        ...options,
        ...(session ? {
          sessionId: session.sessionId,
        } : {}),
        scopeProjectId: options.scopeProjectId ?? session?.project?.id ?? this.projectId,
        id,
        operation,
      }));
    });
  }

  /** @param {string} projectId */
  setProject(projectId) {
    if (!validManagerScope(projectId)) { throw new Error('Choose a connected project.'); }
    this.projectId = projectId;
    this.reflectProject();
    try { sessionStorage.setItem('agui-manager-project', projectId); } catch { /* The URL retains this tab's selection. */ }
  }

  reflectProject() {
    let selected = AppRouter.readAddressBar().route;
    let route = selected && Object.hasOwn(MANAGER_ROUTES, selected) ? selected : 'sessions';
    let project = this.projectId && this.projectId !== 'default' ? `&project=${encodeURIComponent(this.projectId)}` : '';
    // AppRouter's query route must stay a bare first token, not `sessions=`.
    history.replaceState(null, '', `${location.pathname}?${route}${project}`);
  }

  close() {
    this.closed = true;
    clearTimeout(this.reconnect);
    this.socket?.close();
  }
}
