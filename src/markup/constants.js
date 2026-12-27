import { CONNECTOR_CONTEXT } from '../connectors/constants.js';
import { DATA_CONTEXT } from '../data/constants.js';
import { FEEDBACK_CONTEXT } from '../feedback/constants.js';
import { SESSION_CONTEXT } from '../transport/constants.js';

export let PAGE_TEXT_CONTEXT = 'AGUI_TEXT';
export let RESERVED_PROVIDER_NAMES = Object.freeze([
  CONNECTOR_CONTEXT,
  DATA_CONTEXT,
  FEEDBACK_CONTEXT,
  SESSION_CONTEXT,
  PAGE_TEXT_CONTEXT,
]);

/** Layout elements that process the bindings of their authored content by default. */
export let BINDING_OWNER_TAGS = Object.freeze([
  'agui-app',
  'agui-connector',
  'agui-dashboard',
  'agui-footer',
  'agui-header',
  'agui-panel',
  'agui-tab',
  'agui-toolbar',
  'agui-viewport',
]);

export let MAX_HTML_BYTES = 1024 * 1024;
export let INSERT_TIMEOUT_MS = 20_000;
export let STYLESHEET_TIMEOUT_MS = 5_000;
export let STYLESHEET_PATH = '/styles.css.js';
export let CLIENT_SCRIPT_PATH = '/client/index.js';
export let UILIB_ASSET_PATH = '/uilib/';
export let CONTENT_ROOT_ID = 'agui-content';
export let STYLESHEET_ID = 'agui-styles';
