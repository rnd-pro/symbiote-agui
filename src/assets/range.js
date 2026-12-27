import { AssetHttpError } from './http-errors.js';

/**
 * Only media players need partial content. Other files, several ranges, and conditional ranges get the complete file.
 *
 * @param {import('node:http').IncomingMessage} request
 * @param {string} contentType
 * @param {number} size
 * @returns {import('../../types/assets.js').AssetRange | undefined}
 */
export function assetRange(request, contentType, size) {
  if (request.method !== 'GET' || !isStreamedType(contentType) || request.headers['if-range']) { return; }
  let [
    ,
    first,
    last,
  ] = request.headers.range?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  if (!first && !last) { return; }
  let start = first ? Number(first) : Math.max(0, size - Number(last));
  let end = first && last ? Number(last) : size - 1;
  if (first && last && end < start) { return; }
  if (start >= size) { throw new AssetHttpError('RANGE_INVALID'); }
  return {
    start,
    end: Math.min(end, size - 1),
  };
}

/** @param {string} contentType */
export function isStreamedType(contentType) {
  return /^(?:audio|video)\//.test(contentType);
}
