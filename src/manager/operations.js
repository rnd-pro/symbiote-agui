import { getSettings } from '../config/settings.js';
import { definitionInfo } from '../library/descriptions.js';
import { listDefinitionIds } from '../library/paths.js';
import { describeDefinition, syncDefinition } from '../library/catalog.js';
import { statusSession, stopSession } from '../sessions/lifecycle.js';
import { ensureSessionStarted } from '../sessions/start.js';
import { clearSession } from '../sessions/clear.js';
import { listSessionIds } from '../sessions/list.js';
import { getStateRoot, getDefaultStateRoot } from '../sessions/store.js';
import { currentStorageScope, withStorageFolder } from '../config/storage-scope.js';
import { assertSessionId } from '../sessions/identity.js';
import { shareSession } from '../sessions/share.js';
import { checkSessionTunnel, renewSessionTunnel, tunnelProblem } from '../sessions/tunnel.js';
import { CommandError } from '../shared/command-error.js';
import { ERROR_CODE } from '../shared/constants.js';
import { errorMessage } from '../shared/system-error.js';
import { canonicalPath } from '../shared/paths.js';
import { MANAGER_OPERATIONS, MANAGER_REQUEST_LIMIT, MANAGER_REQUEST_TTL_MS, MANAGER_FEEDBACK_OPERATIONS } from './constants.js';
import { validateManagerFeedback, runManagerFeedback } from './feedback.js';
import { configureManagerStorage, managerStorageSettings } from './storage.js';
import { PROJECT_OPERATIONS } from '../projects/constants.js';
import { listProjects, registeredProject } from '../projects/registry.js';
import { projectId } from '../projects/identity.js';
import { runProjectOperation, validateProjectRequest } from './projects.js';
import { validateExplorerRequest } from '../projects/explorer/requests.js';
import { EXPLORER_OPERATIONS } from '../projects/explorer/constants.js';
import { TRANSFER_OPERATIONS } from '../projects/transfer/constants.js';
import { validateTransferRequest } from '../projects/transfer/requests.js';
import { runManagerTransfer } from './transfer.js';
import { CONNECTION_OPERATIONS } from './connection-operations.js';
import { validateConnectionRequest, listManagerConnections, runManagerConnection } from './connections.js';
import { connectionProjectRoot } from '../sessions/connection-discovery.js';
import { MANAGER_CONNECTOR_OPERATIONS, validateManagerConnectors, runManagerConnectors } from './connectors.js';
import { ALL_PROJECTS, validManagerScope } from './scope.js';
import { dispatchAllProjects } from './all-projects.js';

/** @param {unknown} error */
function failure(error) {
  return { ok: false, error: { code: error instanceof CommandError ? error.code : ERROR_CODE.INTERNAL_ERROR, message: errorMessage(error) } };
}

/**
 * @param {unknown} input
 * @returns {import('../../types/manager.js').ManagerRequest}
 */
export function validateManagerRequest(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) { throw new CommandError('Expected a management request.'); }
  let value = /** @type {Record<string, unknown>} */ (input);
  if (Object.keys(value).some((key) => ![
    'id',
    'operation',
    'sessionId',
    'all',
    'confirm',
    'folder',
    'projectId',
    'scopeProjectId',
    'path',
    'offset',
    'showHidden',
    'destinationProjectId',
    'destinationSessionId',
    'includeData',
    'includeMetadata',
    'transferId',
    'instanceId',
    'conversationId',
    'command',
    'pageId',
    'viewer',
    'connectorChange',
    'connectorInstanceId',
  ].includes(key))
    || typeof value.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(value.id)
    || typeof value.operation !== 'string' || !Object.hasOwn(MANAGER_OPERATIONS, value.operation)
    || (value.scopeProjectId !== undefined && !validManagerScope(value.scopeProjectId))
    || (value.all !== undefined && typeof value.all !== 'boolean')
    || (value.confirm !== undefined && typeof value.confirm !== 'boolean')) {
    throw new CommandError('Invalid management request.');
  }
  let {
    scopeProjectId,
    ...request
  } = /** @type {import('../../types/manager.js').ManagerRequest} */ (input);
  validateScopedRequest(request);
  return /** @type {import('../../types/manager.js').ManagerRequest} */ (input);
}

/** @param {import('../../types/manager.js').ManagerRequest} request */
function validateScopedRequest(request) {
  if (validateManagerConnectors(request)) { return request; }
  if (validateConnectionRequest(request)) { return request; }
  let operation = MANAGER_OPERATIONS[request.operation];
  if (validateManagerFeedback(request)) { return request; }
  validateExplorerRequest(request);
  if (validateTransferRequest(request)) { return request; }
  if (validateProjectRequest(request)) { return request; }
  if (request.projectId !== undefined) { throw new CommandError('Project ID is only accepted by project operations.'); }
  if (request.operation === 'configure storage') {
    if (request.sessionId !== undefined || request.all || request.confirm
      || (request.folder !== null && (typeof request.folder !== 'string'
        || !request.folder.trim() || request.folder.length > 4096 || request.folder.includes('\0')))) {
      throw new CommandError('Choose a nonempty save folder, or null for the default cache.');
    }
    return request;
  }
  if (request.folder !== undefined) { throw new CommandError('Folder is only accepted by configure storage.'); }
  if (request.operation === 'snapshot') {
    if (request.sessionId !== undefined || request.all || request.confirm) { throw new CommandError('Snapshot does not accept a target.'); }
  } else if (request.all) {
    if (!operation.bulk || request.sessionId !== undefined) { throw new CommandError('This operation requires one session.'); }
  } else {
    if (typeof request.sessionId !== 'string') { throw new CommandError('A session ID is required.'); }
    assertSessionId(request.sessionId);
  }
  if (operation.confirm && request.confirm !== true) { throw new CommandError('Confirm this operation before sending it.'); }
  return request;
}

export class ManagerOperations {
  defaultFolder = getSettings().folder;
  managerRoot = getDefaultStateRoot();
  /** @type {Map<string, string | undefined>} */
  folders = new Map();
  /** @type {Map<string, Promise<unknown>>} */
  locks = new Map();
  /** @type {Map<string, import('../../types/manager.js').TunnelCheck>} */
  tunnelChecks = new Map();
  /** @type {Map<string, { fingerprint: string; completedAt?: number; result: Promise<import('../../types/manager.js').ManagerResult> }>} */
  requests = new Map();

  /** @param {import('../../types/manager.js').ManagerRecord} [record] */
  constructor(record) {
    this.record = record;
    if (record) { this.defaultFolder = record.settings.folder; }
    this.folders.set(projectId(this.defaultFolder), this.defaultFolder);
  }

  get scope() {
    return {
      stateRoot: getStateRoot(),
      settings: getSettings(),
    };
  }

  assertScope() {
    if (getDefaultStateRoot() !== this.managerRoot) {
      throw new CommandError('The manager state directory changed. Restart the manager.');
    }
  }

  /** @returns {Promise<import('../../types/manager.js').ManagerSnapshot>} */
  async snapshot() {
    if (!currentStorageScope()) { return withStorageFolder(this.defaultFolder, () => this.snapshot()); }
    this.assertScope();
    let [ids, saved] = await Promise.all([listSessionIds(true), listDefinitionIds()]);
    let definitions = new Set(saved);
    let sessions = await Promise.all(ids.map(async (sessionId) => {
      /** @type {import('../../types/manager.js').ManagerSession} */
      let row;
      try {
        let status = await statusSession(sessionId, false);
        let check = this.tunnelChecks.get(this.sessionKey(sessionId));
        if (status.tunnel && check?.publicUrl === status.publicUrl && check) {
          status.tunnel = { ...status.tunnel, ...check.tunnel, state: status.tunnel.state };
        }
        row = { ok: true, ...status };
      } catch (error) { row = { ...failure(error), ok: false, sessionId, active: null }; }
      if (definitions.has(sessionId)) {
        try { row.definition = await definitionInfo(sessionId); }
        catch (error) { row.definitionError = errorMessage(error); }
      }
      return row;
    }));
    return {
      scope: this.scope,
      checkedAt: new Date().toISOString(),
      sessions,
      storage: managerStorageSettings(this.record),
      projects: await listProjects(this.scope.settings.folder),
    };
  }

  /**
   * @param {unknown} input
   * @returns {Promise<import('../../types/manager.js').ManagerResult>}
   */
  async dispatch(input) {
    try {
      this.assertScope();
      let request = validateManagerRequest(input);
      if (Object.hasOwn(CONNECTION_OPERATIONS, request.operation)) { return await this.dispatchScoped(request); }
      if (request.scopeProjectId === ALL_PROJECTS) {
        return await withStorageFolder(this.defaultFolder, () => this.dispatchScoped(request));
      }
      let folder = this.defaultFolder;
      if (request.scopeProjectId) {
        if (!this.folders.has(request.scopeProjectId)) {
          try {
            let project = await registeredProject(request.scopeProjectId);
            this.folders.set(project.id, project.folder);
          } catch (error) {
            if (request.operation !== 'projects') { throw error; }
          }
        }
        if (this.folders.has(request.scopeProjectId)) { folder = this.folders.get(request.scopeProjectId); }
      }
      if (folder && !Object.hasOwn(PROJECT_OPERATIONS, request.operation) && request.operation !== 'configure storage'
        && canonicalPath(folder) !== folder) {
        throw new CommandError('The project folder now resolves to a different location. Reconnect it explicitly.');
      }
      return await withStorageFolder(folder, () => this.dispatchScoped(request));
    } catch (error) { return failure(error); }
  }

  /** @param {import('../../types/manager.js').ManagerRequest} request */
  async dispatchScoped(request) {
    try {
      if (['snapshot', 'describe', 'projects', 'transfer history', 'feedback settings', 'connections', 'connector status'].includes(request.operation) || Object.hasOwn(EXPLORER_OPERATIONS, request.operation)) { return await this.execute(request); }
      let fingerprint = JSON.stringify([
        request.scopeProjectId,
        request.operation,
        request.sessionId,
        !!request.all,
        !!request.confirm,
        request.folder,
        request.projectId,
        request.destinationProjectId,
        request.destinationSessionId,
        request.includeData,
        request.includeMetadata,
        request.transferId,
        request.instanceId,
        request.conversationId,
        request.command,
        request.pageId,
        request.viewer,
        request.connectorChange,
        request.connectorInstanceId,
      ]);
      let requestKey = Object.hasOwn(CONNECTION_OPERATIONS, request.operation)
        ? `${this.managerRoot}\0global\0${request.id}`
        : request.scopeProjectId === ALL_PROJECTS ? `${this.managerRoot}\0all-projects\0${request.id}` : this.sessionKey(request.id);
      let previous = this.requests.get(requestKey);
      if (previous) {
        if (previous.fingerprint !== fingerprint) { throw new CommandError('Request ID was already used for another operation.'); }
        return previous.result;
      }
      for (let [id, entry] of this.requests) {
        if (entry.completedAt && Date.now() - entry.completedAt > MANAGER_REQUEST_TTL_MS) { this.requests.delete(id); }
      }
      if (this.requests.size >= MANAGER_REQUEST_LIMIT) { throw new CommandError('Request history is full. Wait before sending another operation.'); }
      let entry = { fingerprint, result: this.execute(request).catch(failure), completedAt: /** @type {number | undefined} */ (undefined) };
      this.requests.set(requestKey, entry);
      void entry.result.then(() => { entry.completedAt = Date.now(); });
      return entry.result;
    } catch (error) { return failure(error); }
  }

  /** @param {import('../../types/manager.js').ManagerRequest} request */
  async execute(request) {
    if (request.scopeProjectId === ALL_PROJECTS && !Object.hasOwn(CONNECTION_OPERATIONS, request.operation)) {
      return dispatchAllProjects(this, request);
    }
    if (Object.hasOwn(MANAGER_CONNECTOR_OPERATIONS, request.operation)) {
      return this.serialize(request.sessionId || '', () => runManagerConnectors(request, this.record));
    }
    if (request.operation === 'connections') { return {
      ok: true,
      connections: await listManagerConnections(this.tunnelChecks),
    }; }
    if (Object.hasOwn(CONNECTION_OPERATIONS, request.operation)) {
      let key = `${connectionProjectRoot(request.projectId || '')}\0${request.sessionId}`;
      return this.serializeTask(key, async () => {
        let result = await runManagerConnection(request);
        let status = result.sessions?.[0];
        if (status?.tunnel) { this.tunnelChecks.set(key, {
          publicUrl: status.publicUrl,
          tunnel: status.tunnel,
        }); }
        else { this.tunnelChecks.delete(key); }
        return result;
      });
    }
    if (Object.hasOwn(MANAGER_FEEDBACK_OPERATIONS, request.operation)) {
      return this.serialize(request.sessionId || '', () => runManagerFeedback(request));
    }
    if (Object.hasOwn(TRANSFER_OPERATIONS, request.operation)) {
      return this.serialize(request.sessionId || '\0transfers', () => runManagerTransfer(request, this.scope));
    }
    if (Object.hasOwn(PROJECT_OPERATIONS, request.operation)) {
      return this.serialize('\0projects', () => runProjectOperation(request, this.record, this.scope));
    }
    if (request.operation === 'configure storage') {
      return this.serialize('\0storage', () => configureManagerStorage(this.record, request.folder ?? null));
    }
    if (request.operation === 'snapshot') { return { ok: true, snapshot: await this.snapshot() }; }
    if (request.operation === 'describe') { return { ok: true, description: await describeDefinition(request.sessionId || '') }; }
    // Reserve single-session queue order before asynchronous discovery can reorder requests.
    let targets = request.all ? await listSessionIds(true) : [
      request.sessionId || '',
    ];
    let sessions = await Promise.all(targets.map((sessionId) => this.serialize(sessionId, async () => {
      try {
        this.assertScope();
        if (!(await listSessionIds(true)).includes(sessionId)) { throw new CommandError(`No session named ${sessionId} in this storage scope.`); }
        let status = await statusSession(sessionId, false);
        if (request.all && ((request.operation === 'stop' && !status.active)
          || (request.operation === 'sync' && (!status.active || !(await listDefinitionIds()).includes(sessionId)))
          || (request.operation.startsWith('tunnel ') && (!status.active || !status.tunnel)))) { return undefined; }
        let operations = {
          start: () => ensureSessionStarted(sessionId, false),
          stop: () => stopSession(sessionId),
          clear: () => clearSession(sessionId),
          sync: () => syncDefinition(sessionId),
          share: () => shareSession(sessionId),
          'tunnel check': () => checkSessionTunnel(sessionId),
          'tunnel renew': () => renewSessionTunnel(sessionId),
        };
        let operation = /** @type {keyof typeof operations} */ (request.operation);
        let result = await operations[operation]();
        if (request.operation.startsWith('tunnel ') && result.tunnel) {
          this.tunnelChecks.set(this.sessionKey(sessionId), { publicUrl: result.publicUrl, tunnel: result.tunnel });
          let error = tunnelProblem(result);
          if (error) {
            return {
              ok: false,
              ...result,
              error,
            };
          }
        } else if (['stop', 'clear', 'share'].includes(request.operation)) { this.tunnelChecks.delete(this.sessionKey(sessionId)); }
        return { ok: true, ...result };
      } catch (error) { return { ...failure(error), ok: false, sessionId }; }
    })));
    let results = /** @type {import('../../types/session.js').SessionOperationResult[]} */ (sessions.filter((row) => row !== undefined));
    let ok = results.every((row) => row.ok);
    return { ok, sessions: results };
  }

  /**
   * @template T
   * @param {string} sessionId
   * @param {() => Promise<T>} task
   * @returns {Promise<T>}
   */
  serialize(sessionId, task) {
    if (!currentStorageScope()) { return withStorageFolder(this.defaultFolder, () => this.serialize(sessionId, task)); }
    return this.serializeTask(this.sessionKey(sessionId), task);
  }

  /**
   * @template T
   * @param {string} key
   * @param {() => Promise<T>} task
   * @returns {Promise<T>}
   */
  serializeTask(key, task) {
    let result = (this.locks.get(key) || Promise.resolve()).then(task);
    let settled = result.then(() => {}, () => {});
    this.locks.set(key, settled);
    void settled.then(() => { if (this.locks.get(key) === settled) { this.locks.delete(key); } });
    return result;
  }

  /** @param {string} sessionId */
  sessionKey(sessionId) { return `${getStateRoot()}\0${sessionId}`; }
}
