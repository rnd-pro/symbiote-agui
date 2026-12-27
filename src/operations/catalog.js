import { SESSION_OPERATIONS } from './sessions.js';
import { PAGE_TOOL_OPERATIONS } from './page-tools.js';
import { LIBRARY_OPERATIONS } from './library.js';
import { FEEDBACK_OPERATIONS } from './feedback.js';
import { ASSET_OPERATIONS } from './assets.js';
import { TEMPLATE_OPERATIONS } from './templates.js';
import { GUIDE_OPERATIONS } from './guide.js';

export let OPERATIONS = Object.freeze({
  ...SESSION_OPERATIONS,
  ...PAGE_TOOL_OPERATIONS,
  ...LIBRARY_OPERATIONS,
  ...FEEDBACK_OPERATIONS,
  ...ASSET_OPERATIONS,
  ...TEMPLATE_OPERATIONS,
  ...GUIDE_OPERATIONS,
});
