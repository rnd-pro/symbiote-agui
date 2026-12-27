import { scanAssets } from '../assets/inventory.js';
import { listTemplates, loadTemplate } from '../templates/catalog.js';
import { TEMPLATE_ID_PATTERN } from '../templates/constants.js';
import { createTemplate } from '../templates/create.js';
import { OPERATION_RISK } from './constants.js';
import { inputSchema, sessionSchema } from './schema.js';

let templateId = {
  type: 'string',
  pattern: TEMPLATE_ID_PATTERN.source,
};

/** @satisfies {Record<string, import('../../types/operations.js').Operation<any, import('../../types/templates.js').TemplateResult>>} */
export let TEMPLATE_OPERATIONS = {
  list_templates: {
    risk: OPERATION_RISK.READ,
    inputSchema: inputSchema({
      query: {
        type: 'string',
        description: 'Text to find in template IDs, titles, and summaries.',
      },
    }, []),
    /** @param {{ query?: string }} input */
    async run({ query }) {
      let templates = await listTemplates(query);
      return {
        total: templates.length,
        templates,
      };
    },
  },
  describe_template: {
    risk: OPERATION_RISK.READ,
    inputSchema: inputSchema({
      templateId,
    }),
    /** @param {{ templateId: string }} input */
    async run({ templateId }) {
      let template = await loadTemplate(templateId);
      return {
        template: template.descriptor,
        defaults: template.defaults,
        description: template.description,
        assets: (await scanAssets(template.assetsPath)).entries,
      };
    },
  },
  create_from_template: {
    risk: OPERATION_RISK.CHANGE,
    inputSchema: sessionSchema({
      templateId,
      configuration: {
        type: 'object',
        description: 'Values that match the configuration schema of the template.',
      },
    }, [
      'templateId',
    ]),
    /** @param {import('../../types/operations.js').SessionInput & { templateId: string; configuration?: unknown }} input */
    run: ({ sessionId, templateId, configuration }) => createTemplate(templateId, sessionId, configuration),
  },
};
