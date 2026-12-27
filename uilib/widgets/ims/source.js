import { IMS_TYPES } from './constants.js';

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/**
 * @param {import('../../types/uilib-ims.js').UiImsState} state
 * @returns {'' | 'empty' | 'invalidValue' | 'unsupported'}
 */
export function imsSourceIssue({
  value,
  hotspots,
  src,
}) {
  if (hotspots !== null && !isRecord(hotspots)) { return 'invalidValue'; }
  if (value === null) { return src ? '' : 'empty'; }
  if (!isRecord(value)) { return 'invalidValue'; }
  return IMS_TYPES.includes(String(value.imsType)) ? '' : 'unsupported';
}
