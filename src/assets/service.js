import { lstat, unlink } from 'node:fs/promises';
import { basename } from 'node:path';
import { definitionPaths, assertPortableName } from '../library/paths.js';
import { prepareFile } from '../library/files.js';
import { withSessionLock } from '../sessions/storage-lock.js';
import { CommandError } from '../shared/command-error.js';
import { ERROR_CODE } from '../shared/constants.js';
import { hasErrorCode } from '../shared/system-error.js';
import { ASSET_LIMITS } from './constants.js';
import { assetContentType, assetEntry, assetPath, assertAssetName } from './paths.js';
import { scanAssets } from './inventory.js';
import { withAssetLock } from './lock.js';
import { assetRoot, assertAssetRoot, assetFileInfo, assertAssetFileUnchanged, assetFailure, readAssetSource, resolveAssetFile, pruneAssetParents } from './files.js';

/**
 * @param {string} sessionId
 * @param {string} directory
 * @param {import('../../types/assets.js').AssetImport} request
 * @returns {Promise<import('../../types/assets.js').AssetResult>}
 */
async function importAsset(sessionId, directory, request) {
  let name = assetPath(request.path ?? basename(request.file));
  assetContentType(name);
  let inventory = await scanAssets(directory);
  assertAssetName(inventory, name);
  let existing = inventory.entries.find((entry) => entry.path === name);
  if (existing && !request.replace) { throw new CommandError('Asset already exists. Use --replace to replace the reviewed file explicitly.'); }
  let data = await readAssetSource(request.file);
  let parents = name.split('/').slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join('/'));
  let newParents = parents.filter((parent) => !inventory.directories.includes(parent));
  if (inventory.entries.length + (existing ? 0 : 1) > ASSET_LIMITS.files
    || inventory.entries.length + inventory.directories.length + newParents.length + (existing ? 0 : 1) > ASSET_LIMITS.entries
    || inventory.totalBytes - (existing?.size ?? 0) + data.length > ASSET_LIMITS.totalBytes) {
    throw new CommandError('Import would exceed the asset tree limits.', ERROR_CODE.INPUT_TOO_LARGE);
  }
  let root = inventory.root ?? await assetRoot(directory, true);
  if (!root) { throw new CommandError('Cannot create the session asset directory.'); }
  let destination = await resolveAssetFile(root, name, true);
  let before = existing ? await assetFileInfo(destination) : undefined;
  await assertAssetFileUnchanged(destination, before);
  let pending = await prepareFile(destination, data, {
    replace: !!existing,
  });
  try {
    await assertAssetRoot(root);
    await resolveAssetFile(root, name);
    await assertAssetFileUnchanged(destination, before);
    await pending.commit();
  } finally { await pending.discard(); }
  return {
    sessionId,
    command: 'assets add',
    replaced: !!existing,
    asset: assetEntry(name, data.length),
  };
}

/**
 * @param {string} sessionId
 * @param {string} directory
 * @param {string} name
 * @returns {Promise<import('../../types/assets.js').AssetResult>}
 */
async function unlinkAsset(sessionId, directory, name) {
  let root = await assetRoot(directory);
  if (!root) { throw new CommandError('This session has no published assets.'); }
  let path = await resolveAssetFile(root, name);
  // Removal also lets an owner repair manually added unsupported or oversized files.
  let before = await assetFileInfo(path, Infinity);
  await assertAssetRoot(root);
  await assertAssetFileUnchanged(path, before);
  await unlink(path);
  await pruneAssetParents(root, path);
  return {
    sessionId,
    command: 'assets remove',
    removed: name,
  };
}

/**
 * @param {string} sessionId
 * @param {(directory: string) => Promise<import('../../types/assets.js').AssetResult>} task
 */
async function withSavedAssets(sessionId, task) {
  try {
    return await withSessionLock(sessionId, () => withAssetLock(sessionId, async () => {
      await assertPortableName(sessionId);
      let paths = definitionPaths(sessionId);
      let saved;
      try { saved = await lstat(paths.htmlPath); }
      catch (error) { if (!hasErrorCode(error, 'ENOENT')) { throw error; } }
      if (!saved?.isFile() || saved.isSymbolicLink()) { throw new CommandError('No regular saved AGUI definition. Use save or insert before managing assets.'); }
      return task(paths.assetsPath);
    }));
  } catch (error) { throw assetFailure(error); }
}

/**
 * @param {string} sessionId
 * @param {import('../../types/assets.js').AssetImport} request
 */
export function addAsset(sessionId, request) {
  return withSavedAssets(sessionId, (directory) => importAsset(sessionId, directory, request));
}

/**
 * @param {string} sessionId
 * @param {string} path
 */
export function removeAsset(sessionId, path) {
  return withSavedAssets(sessionId, (directory) => unlinkAsset(sessionId, directory, path));
}

/**
 * @param {string} sessionId
 * @param {{ offset?: number; limit?: number }} [page]
 */
export function listAssets(sessionId, { offset = 0, limit = ASSET_LIMITS.pageSize } = {}) {
  return withSavedAssets(sessionId, async (directory) => {
    let inventory = await scanAssets(directory);
    return {
      sessionId,
      command: 'assets list',
      total: inventory.entries.length,
      totalBytes: inventory.totalBytes,
      offset,
      limit,
      assets: inventory.entries.slice(offset, offset + limit),
    };
  });
}
