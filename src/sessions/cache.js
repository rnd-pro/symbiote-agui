import { CommandError } from '../shared/command-error.js';
import { definitionPaths, assertPortableName } from '../library/paths.js';
import { prepareTextFile, readOptional, removeFile } from '../library/files.js';
import { defaultDescription, ensureDescription } from '../library/descriptions.js';
import { clearMetadata } from '../metadata/store.js';
import { clearRuntimeCache } from '../data/cache.js';
import { connectorPrivatePath } from '../connectors/store.js';
import { invalidateConnectorAuthority } from '../connectors/invalidate.js';
import { withAssetLock } from '../assets/lock.js';
import { snapshotAssetTree } from '../assets/manifest.js';
import { removeAssetTree } from '../assets/tree.js';

/** @param {string} sessionId */
export function cachePath(sessionId) {
  return definitionPaths(sessionId).htmlPath;
}

/** @param {string} sessionId */
export async function readCachedMarkup(sessionId) {
  await assertPortableName(sessionId);
  return readOptional(cachePath(sessionId));
}

/** @param {string} sessionId */
export async function assertSaved(sessionId) {
  if (await readCachedMarkup(sessionId) === undefined) {
    throw new CommandError(`No saved AGUI named ${sessionId}. Use save or insert first.`);
  }
}

/**
 * @param {string} sessionId
 * @param {string} html
 * @param {string} [description]
 * @returns {Promise<import('../../types/session.js').PreparedCache>}
 */
export async function prepareCachedMarkup(sessionId, html, description = defaultDescription(sessionId)) {
  await assertPortableName(sessionId);
  let paths = definitionPaths(sessionId);
  let pending = await prepareTextFile(paths.htmlPath, html);
  return {
    async commit() {
      let created = false;
      try {
        await assertPortableName(sessionId);
        created = await ensureDescription(sessionId, description);
        await pending.commit();
      } catch (error) {
        if (created && await readOptional(paths.descriptionPath) === description) {
          await removeFile(paths.descriptionPath);
        }
        throw error;
      }
    },
    discard: () => pending.discard(),
  };
}

/** @param {string} sessionId */
export async function clearCachedMarkup(sessionId) {
  return withAssetLock(sessionId, () => clearLocked(sessionId));
}

/** @param {string} sessionId */
async function clearLocked(sessionId) {
  await assertPortableName(sessionId);
  let paths = definitionPaths(sessionId);
  let assets = await snapshotAssetTree(paths.assetsPath);
  await removeAssetTree(paths.assetsPath, assets);
  await invalidateConnectorAuthority(sessionId);
  await removeFile(paths.htmlPath);
  await removeFile(paths.descriptionPath);
  await removeFile(paths.proxyPath);
  await removeFile(paths.connectorPath);
  await removeFile(connectorPrivatePath(sessionId));
  await clearMetadata(sessionId);
  await clearRuntimeCache(sessionId);
}
