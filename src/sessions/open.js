import { extname, isAbsolute } from 'node:path';
import { openSessionPage } from '../browser/open.js';
import { readMarkup } from '../markup/read-input.js';
import { CommandError } from '../shared/command-error.js';
import { readCachedMarkup } from './cache.js';
import { insertMarkup } from './insert.js';
import { ensureSessionStarted } from './start.js';

/**
 * Starts, restores, or reuses a session. A page that is already connected is not opened again.
 * @param {string} sessionId
 * @param {boolean} [openPage]
 */
export async function openSession(sessionId, openPage = true) {
  let saved = await readCachedMarkup(sessionId) !== undefined;
  let status = await ensureSessionStarted(sessionId);
  if (openPage && !status.clients) { status = await openSessionPage(status); }
  return {
    ...saved ? {} : {
      notice: 'The page is empty. Nothing is visible to the user until you call show.',
    },
    ...status,
    saved,
  };
}

/** @param {{ html?: string; file?: string }} source */
async function readInterface({ html, file }) {
  if ((html === undefined) === (file === undefined)) { throw new CommandError('Provide either html or file.'); }
  if (html !== undefined) { return html; }
  if (!file || !isAbsolute(file) || !['.html', '.htm'].includes(extname(file).toLowerCase())) {
    throw new CommandError('file must be the absolute path of an .html file.');
  }
  return readMarkup(file);
}

/**
 * @param {string} sessionId
 * @param {{ html?: string; file?: string }} source
 */
export async function showInterface(sessionId, source) {
  let html = await readInterface(source);
  await ensureSessionStarted(sessionId, false);
  return insertMarkup(sessionId, html);
}
