import { addAsset, listAssets, removeAsset } from '../assets/service.js';
import { ASSET_LIMITS } from '../assets/constants.js';
import { OPERATION_RISK } from './constants.js';
import { sessionSchema } from './schema.js';

let path = {
  type: 'string',
  minLength: 1,
  description: 'Path inside the published session assets.',
};

/** @satisfies {Record<string, import('../../types/operations.js').Operation<import('../../types/operations.js').SessionInput, import('../../types/assets.js').AssetResult>>} */
export let ASSET_OPERATIONS = {
  list_assets: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema({
      offset: {
        type: 'integer',
        minimum: 0,
      },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: ASSET_LIMITS.maxPageSize,
      },
    }, []),
    /** @param {import('../../types/operations.js').SessionInput & { offset?: number; limit?: number }} input */
    run: ({ sessionId, ...page }) => listAssets(sessionId, page),
  },
  add_asset: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      file: {
        type: 'string',
        minLength: 1,
        description: 'Local source file.',
      },
      path,
      replace: {
        type: 'boolean',
      },
    }, [
      'file',
    ]),
    /** @param {import('../../types/operations.js').SessionInput & import('../../types/assets.js').AssetImport} input */
    run: ({ sessionId, ...request }) => addAsset(sessionId, request),
  },
  remove_asset: {
    risk: OPERATION_RISK.DESTRUCTIVE,
    inputSchema: sessionSchema({
      path,
    }),
    /** @param {import('../../types/operations.js').SessionInput & { path: string }} input */
    run: ({ sessionId, path }) => removeAsset(sessionId, path),
  },
};
