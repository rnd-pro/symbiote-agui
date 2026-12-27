import { stat } from 'node:fs/promises';
import { isAbsolute } from 'node:path';
import { CommandError } from '../shared/command-error.js';
import { errorMessage } from '../shared/system-error.js';
import { getSettings } from './settings.js';
import { withStorageFolder } from './storage-scope.js';

/**
 * Runs a task with the storage that the CLI would use inside the project directory.
 * @template T
 * @param {string | undefined} directory
 * @param {() => Promise<T>} task
 */
export async function withProject(directory, task) {
  if (directory === undefined) { return task(); }
  if (!isAbsolute(directory)) { throw new CommandError('project must be an absolute directory path.'); }
  let info;
  try { info = await stat(directory); }
  catch (error) { throw new CommandError(`Cannot open project ${directory}: ${errorMessage(error)}`); }
  if (!info.isDirectory()) { throw new CommandError(`project is not a directory: ${directory}`); }
  return withStorageFolder(getSettings(directory).folder, task);
}
