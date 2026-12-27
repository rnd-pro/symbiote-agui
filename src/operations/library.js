import { describeDefinition, listDefinitions, saveDefinition, setDescription, syncDefinition } from '../library/catalog.js';
import { clearSessionMetadata, getSessionMetadata, setSessionMetadata } from '../metadata/service.js';
import { METADATA_KEYS } from '../metadata/constants.js';
import { OPERATION_RISK } from './constants.js';
import { inputSchema, sessionSchema } from './schema.js';

/** @satisfies {Record<string, import('../../types/operations.js').Operation<any, any>>} */
export let LIBRARY_OPERATIONS = {
  find_sessions: {
    risk: OPERATION_RISK.READ,
    inputSchema: inputSchema({
      query: {
        type: 'string',
        description: 'Text to find in IDs, descriptions, and metadata.',
      },
    }, []),
    /** @param {{ query?: string }} input */
    run: ({ query }) => listDefinitions(query),
  },
  describe_session: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => describeDefinition(sessionId),
  },
  set_description: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      description: {
        type: 'string',
        description: 'The whole Markdown description.',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { description: string }} input */
    run: ({ sessionId, description }) => setDescription(sessionId, description),
  },
  save_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      html: {
        type: 'string',
        description: 'New content. Omit it to keep the existing content or import the private cache.',
      },
      description: {
        type: 'string',
        pattern: '\\S',
        description: 'The whole Markdown description. It replaces the current one.',
      },
    }, []),
    /** @param {import('../../types/operations.js').SessionInput & { html?: string; description?: string }} input */
    async run({ sessionId, html, description }) {
      if (description === undefined) { return saveDefinition(sessionId, html); }
      if (html !== undefined) { await saveDefinition(sessionId, html); }
      return setDescription(sessionId, description);
    },
  },
  sync_session: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => syncDefinition(sessionId),
  },
  /** Reloads the saved content and discards the data that users committed. */
  reset_session_data: {
    risk: OPERATION_RISK.DESTRUCTIVE,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => syncDefinition(sessionId, true),
  },
  get_metadata: {
    risk: OPERATION_RISK.READ,
    inputSchema: sessionSchema(),
    /** @param {import('../../types/operations.js').SessionInput} input */
    run: ({ sessionId }) => getSessionMetadata(sessionId),
  },
  set_metadata: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      metadata: {
        type: 'object',
        description: 'Fields to replace. Other fields stay unchanged.',
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { metadata: unknown }} input */
    run: ({ sessionId, metadata }) => setSessionMetadata(sessionId, metadata),
  },
  clear_metadata: {
    risk: OPERATION_RISK.DESTRUCTIVE,
    inputSchema: sessionSchema({
      key: {
        enum: METADATA_KEYS,
      },
    }),
    /** @param {import('../../types/operations.js').SessionInput & { key: string }} input */
    run: ({ sessionId, key }) => clearSessionMetadata(sessionId, key),
  },
};
