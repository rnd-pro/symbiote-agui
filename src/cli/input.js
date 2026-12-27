import { readMarkup } from '../markup/read-input.js';
import { CommandError } from '../shared/command-error.js';

/**
 * @param {string} source
 * @param {string} message
 */
export function parseJson(source, message) {
  try { return JSON.parse(source); }
  catch { throw new CommandError(message); }
}

/**
 * @param {string | undefined} file
 * @param {string} message
 * @param {number} [maxBytes]
 */
export async function readJson(file, message, maxBytes) {
  return parseJson(await readMarkup(file, process.stdin, maxBytes), message);
}
