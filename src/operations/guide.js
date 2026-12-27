import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { OPERATION_RISK } from './constants.js';
import { inputSchema } from './schema.js';

const SKILL_URL = new URL('../../skills/agui/SKILL.md', import.meta.url);
const TOPICS_URL = new URL('./topics/', SKILL_URL);

/** The files of the agent skill are the only list of topics. */
export let GUIDE_TOPICS = readdirSync(TOPICS_URL)
  .filter((file) => file.endsWith('.md'))
  .map((file) => basename(file, '.md'))
  .sort();

/** @satisfies {Record<string, import('../../types/operations.js').Operation<any, any>>} */
export let GUIDE_OPERATIONS = {
  guide: {
    risk: OPERATION_RISK.READ,
    inputSchema: inputSchema({
      topic: {
        enum: GUIDE_TOPICS,
        description: 'Topic to read. Omit it for the workflow, the trust rules, and a summary of every topic.',
      },
    }, []),
    /** @param {{ topic?: string }} input */
    run: async ({ topic }) => ({
      topic,
      markdown: await readFile(topic ? new URL(`${topic}.md`, TOPICS_URL) : SKILL_URL, 'utf8'),
    }),
  },
};
