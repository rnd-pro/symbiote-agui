import { isAbsolute } from 'node:path';
import { addAsset, listAssets, removeAsset } from '../assets/service.js';
import { ASSET_LIMITS } from '../assets/constants.js';
import { CommandError } from '../shared/command-error.js';
import { OPERATION_RISK } from './constants.js';
import { sessionSchema } from './schema.js';

let path = {
  type: 'string',
  minLength: 1,
  description: 'Path inside the published session assets, such as images/logo.svg.',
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
        description: 'Absolute path of the local source file.',
      },
      path,
      replace: {
        type: 'boolean',
        description: 'Replace an asset that is already published at this path.',
      },
    }, [
      'file',
    ]),
    /** @param {import('../../types/operations.js').SessionInput & import('../../types/assets.js').AssetImport} input */
    async run({ sessionId, ...request }) {
      if (!isAbsolute(request.file)) { throw new CommandError('file must be an absolute path.'); }
      return addAsset(sessionId, request);
    },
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
