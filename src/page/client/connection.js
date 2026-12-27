import { CONNECTION_STATUS_ID, MAX_EVENT_BYTES, MAX_PAGE_MESSAGE_BYTES, RECONNECT_MIN_MS, RECONNECT_MAX_MS, SOCKET_PATH, PAGE_ROLE, PAGE_DISCONNECT_CODE } from '../../transport/constants.js';
import { executePageCommand, sendPageResult } from './commands.js';
import { emit, setEventSender } from './events.js';
import { ReplacedContentError } from './render.js';
import { disposeModules } from './modules.js';
import { CONTENT_ROOT_ID } from '../../markup/constants.js';
import { replaceContent } from './replace-content.js';
import { SharedView } from './shared-view.js';
import { syncPageIdentity } from './identity.js';
import { setFeedbackSender, setFeedbackConnected, setFeedbackRole, receiveFeedback } from './feedback.js';
import { withoutFeedback } from './feedback-guard.js';
import { setDataSender, setDataConnected, setDataRole, setDataRendered, receiveData } from './data.js';
import { updateSessionContext } from './session-context.js';
import { setInformationSender, receiveSessionInformation, failInformationRequest } from './session-information.js';
import { setConnectorSender, setConnectorConnected, setConnectorRole, setConnectorRendered, receiveConnectors } from './connectors.js';

export function connectSession() {
  syncPageIdentity();
  let status = document.getElementById(CONNECTION_STATUS_ID);
  /** @type {WebSocket | undefined} */
  let socket;
  /** @type {number | undefined} */
  let timer;
  let ended = false;
  let paused = false;
  let delay = RECONNECT_MIN_MS;
  let updates = Promise.resolve();
  let generation = 0;
  let workerId = '';
  /** @type {(import('../../../types/transport.js').RenderUpdate & { workerId: string }) | undefined} */
  let applied;
  let shared = new SharedView((message) => {
    if (socket?.readyState !== WebSocket.OPEN || socket.bufferedAmount > MAX_EVENT_BYTES) { return false; }
    socket.send(message);
    return true;
  }, (message) => showStatus(message, 'alert'));

  /**
   * @param {string} message
   * @param {'info' | 'alert'} [tone]
   */
  function showStatus(message, tone = 'info') {
    message ||= shared.label() ? `Connected. ${shared.label()}` : 'Connected.';
    if (status) {
      status.setAttribute('tone', tone);
      status.setAttribute('message', message);
    }
  }

  /** @param {string} message */
  let send = (message) => {
    if (shared.role === PAGE_ROLE.VIEWER || socket?.readyState !== WebSocket.OPEN || socket.bufferedAmount > MAX_EVENT_BYTES) { return false; }
    socket.send(message);
    return true;
  };
  setEventSender(send);
  document.addEventListener('agui:action', (event) => {
    emit('agui:action', /** @type {CustomEvent} */ (event).detail);
  });
  setInformationSender(send);
  setFeedbackSender(send);
  setDataSender((message) => {
    if (shared.role === PAGE_ROLE.VIEWER || socket?.readyState !== WebSocket.OPEN
      || socket.bufferedAmount > MAX_PAGE_MESSAGE_BYTES) { return false; }
    socket.send(message);
    return true;
  });
  setConnectorSender((message) => {
    if (shared.role === PAGE_ROLE.VIEWER || socket?.readyState !== WebSocket.OPEN || socket.bufferedAmount > MAX_PAGE_MESSAGE_BYTES) { return false; }
    socket.send(message);
    return true;
  });

  function connect() {
    if (ended || paused) { return; }
    let attempt = ++generation;
    showStatus('Connecting...');
    let url = new URL(SOCKET_PATH, location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    url.hash = '';
    url.search = '';
    let mode = new URL(location.href).searchParams.get('mode');
    if (['user', 'viewer'].includes(mode || '')) { url.searchParams.set('mode', mode || ''); }
    let current = new WebSocket(url);
    socket = current;
    showStatus('Connecting...');
    current.onopen = () => {
      updateSessionContext({ connected: true });
      setFeedbackConnected(true);
      setDataConnected(true);
      setConnectorConnected(true);
      delay = RECONNECT_MIN_MS;
      syncPageIdentity();
      current.send(JSON.stringify({ type: 'hello', title: document.title }));
      showStatus('');
    };
    current.onmessage = (event) => {
      if (current !== socket || attempt !== generation) { return; }
      let message;
      try { message = /** @type {import('../../../types/transport.js').ServerMessage} */ (JSON.parse(event.data)); }
      catch { showStatus('Connection error: invalid server message.', 'alert'); return; }
      if (message.type === 'connector-status' || message.type === 'connector-result' || message.type === 'connector-authorized') {
        if (message.type === 'connector-status') { workerId = message.connectors.instanceId || ''; }
        withoutFeedback(() => receiveConnectors(message));
        return;
      }
      if (message.type === 'session-info') {
        withoutFeedback(() => receiveSessionInformation(message));
        return;
      }
      if (message.type === 'feedback-status' || message.type === 'feedback-result') {
        withoutFeedback(() => receiveFeedback(message));
        return;
      }
      if (message.type === 'data-status' || message.type === 'data-result') {
        withoutFeedback(() => receiveData(message));
        return;
      }
      updates = updates.then(async () => {
        if (current !== socket || attempt !== generation) { return; }
        if (message.type === 'annotations') {
          shared.markers.receive(message);
          return;
        }
        if (message.type === 'role') {
          updateSessionContext({ role: message.role, userConnected: message.userConnected });
          setFeedbackRole(message.role);
          setDataRole(message.role);
          setConnectorRole(message.role);
          await shared.setRole(message);
          showStatus('');
          return;
        }
        if (message.type === 'snapshot') {
          shared.display(message);
          return;
        }
        if (message.type === 'stop') {
          failInformationRequest();
          updateSessionContext({ connected: false });
          setFeedbackConnected(false);
          setDataConnected(false);
          setConnectorConnected(false);
          ended = true;
          shared.disconnect();
          clearTimeout(timer);
          showStatus('Session ended.');
          try {
            await disposeModules();
          } finally {
            let root = document.getElementById(CONTENT_ROOT_ID);
            if (root) { replaceContent(root, document.createDocumentFragment()); }
            syncPageIdentity();
          }
          return;
        }
        try {
          if (shared.role === PAGE_ROLE.VIEWER) { throw new Error('This page is a read-only viewer.'); }
          if (message.type === 'render') {
            shared.rendered = true;
            setConnectorRendered(-1);
          }
          // A reconnect must not destroy drafts and in-memory receipt references
          // when the same worker is only restoring its unchanged render.
          let unchanged = message.type === 'render' && workerId && applied?.workerId === workerId
            && applied.revision === message.revision && applied.html === message.html && applied.stylesheetUrl === message.stylesheetUrl;
          let result = unchanged ? undefined : await executePageCommand(message);
          if (message.type === 'render' && !unchanged) { applied = {
            workerId,
            revision: message.revision,
            html: message.html,
            stylesheetUrl: message.stylesheetUrl,
          }; }
          if (message.type === 'render') { shared.revision = message.revision; setDataRendered(message.revision); setConnectorRendered(message.revision); }
          shared.publish();
          sendPageResult(current, message.id, result);
          showStatus('');
        } catch (error) {
          if (message.type === 'render') {
            // Values from a half-applied interface must not be saved over the accepted data.
            if (error instanceof ReplacedContentError) { applied = undefined; setDataRendered(-1); }
            else if (applied) { setConnectorRendered(applied.revision); }
          }
          let detail = error instanceof Error ? error.message : String(error);
          showStatus(`Could not update interface: ${detail}`, 'alert');
          sendPageResult(current, message.id, undefined, detail);
        }
      }).catch((error) => showStatus(`Connection error: ${error.message}`, 'alert'));
    };
    current.onclose = (event) => {
      if (current === socket) { failInformationRequest(); }
      if (current === socket) { updateSessionContext({ connected: false }); shared.disconnect(); setFeedbackConnected(false); setDataConnected(false); setConnectorConnected(false); }
      if (event.code === 1000 && event.reason === 'Session ended') { ended = true; }
      if (event.code === PAGE_DISCONNECT_CODE) {
        ended = true;
        clearTimeout(timer);
        showStatus('Disconnected by manager. Reload this page to reconnect.');
        return;
      }
      if (ended) { showStatus('Session ended.'); return; }
      if (paused || attempt !== generation) { return; }
      showStatus('Connection lost. Reconnecting...', 'alert');
      scheduleReconnect();
    };
  }

  function scheduleReconnect() {
    timer = window.setTimeout(connect, delay);
    delay = Math.min(delay * 2, RECONNECT_MAX_MS);
  }

  window.addEventListener('pagehide', () => {
    failInformationRequest();
    updateSessionContext({ connected: false });
    setFeedbackConnected(false);
    setDataConnected(false);
    setConnectorConnected(false);
    paused = true;
    generation += 1;
    clearTimeout(timer);
    socket?.close(1000, 'Page hidden');
  });
  window.addEventListener('pageshow', () => {
    if (paused) { paused = false; connect(); }
  });
  connect();
}
