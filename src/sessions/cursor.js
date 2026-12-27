import { CommandError } from '../shared/command-error.js';

/**
 * @param {string} instanceId
 * @param {number} position
 */
export function formatCursor(instanceId, position) { return `${instanceId}:${position}`; }

/**
 * Positions restart with the worker, so a cursor of an earlier worker counts as the beginning.
 * @param {unknown} cursor
 * @param {string} instanceId
 */
export function parseCursor(cursor, instanceId) {
  if (cursor === undefined) { return 0; }
  let match = typeof cursor === 'string' && /^([\w-]{1,64}):(\d{1,15})$/.exec(cursor);
  if (!match) { throw new CommandError('Unknown cursor. Use the one from the previous result, or omit it.'); }
  return match[1] === instanceId ? Number(match[2]) : 0;
}
