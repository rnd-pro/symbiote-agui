import { IMS_RUNTIME_PREFIX, IMS_VIEWER_PATH } from './constants.js';
import { libraryAssetUrl } from '../../shared/assets.js';

/** @type {Promise<unknown> | undefined} */
let pending;

export function loadImsViewer() {
  // Keep IMS outside the entry bundle. The viewer then imports only the widget types it shows.
  let url = libraryAssetUrl(IMS_VIEWER_PATH);
  pending ??= import(url);
  return pending;
}

/** Replaces the CDN address that the IMS viewer uses by default. */
export function imsUrlTemplate() {
  return `${libraryAssetUrl(IMS_RUNTIME_PREFIX)}{{imsType}}.js`;
}
