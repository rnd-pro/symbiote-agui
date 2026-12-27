import { DICT } from '@symbiotejs/symbiote/core/dictionary.js';
import { MODULE_SELECTOR } from '../transport/constants.js';
import { bindingWarnings } from './bindings.js';
import { templateFragments } from './fragment.js';
import { parseMarkup } from './parse.js';

let EXECUTABLE_TYPES = [
  '',
  'module',
  'text/javascript',
  'application/javascript',
];
/** Directives of other frameworks. AGUI components have own attributes such as `x-key`. */
let FOREIGN_ATTRIBUTE = /^(?:[@:]|\*ng|(?:x|v|ng)-(?:for|repeat|if|else|else-if|show|text|html|bind|on|model|data|init|click)(?:[:.]|$)|data-(?:for|each|if|repeat)$)/;
let EXPRESSION = /[=<>?&|'"()]/;
let LITERAL_CONTENT = 'script, style, textarea, pre, code, agui-markdown';
let TOKEN = /\{\{([^]*?)\}\}/g;
let STATE_KEY = /^(?!\/)[^\s.(){}[\]=<>!?&|'"`#]+$/;

/**
 * @param {Element} element
 * @param {boolean} inTemplate
 */
function scriptWarning(element, inTemplate) {
  if (element.localName !== 'script' || !EXECUTABLE_TYPES.includes((element.getAttribute('type') || '').trim().toLowerCase())) { return ''; }
  if (!element.matches(MODULE_SELECTOR)) {
    return 'A <script> without data-agui never runs. Use <script type="module" data-agui> with export default (root) => { ... }.';
  }
  return inTemplate ? 'A data-agui module inside a <template> never runs. Move it outside.' : '';
}

/** @param {Node} node */
function invalidTokens(node) {
  let parent = node.parentElement;
  if (parent?.closest(LITERAL_CONTENT) || parent?.hasAttribute(DICT.TEXT_NODE_SKIP_ATTR)) { return []; }
  return [...(node.textContent || '').matchAll(TOKEN)].map(([, token]) => token).filter((token) => !STATE_KEY.test(token));
}

/**
 * @param {Node} node
 * @returns {Node[]}
 */
function textNodes(node) {
  return [...node.childNodes].flatMap((child) => child.nodeType === 3 ? [child] : textNodes(child));
}

/**
 * Finds markup that a page accepts but silently ignores.
 * @param {string} html
 * @returns {string[]}
 */
export function markupWarnings(html) {
  let content = parseMarkup(html).content;
  let parts = templateFragments(content);
  let elements = parts.flatMap((part) => [...part.querySelectorAll('*')].map((element) => ({
    element,
    inTemplate: part !== content,
  })));
  let scripts = elements.map(({ element, inTemplate }) => scriptWarning(element, inTemplate)).filter(Boolean);
  let attributes = elements.flatMap(({ element }) => element.getAttributeNames()).filter((name) => FOREIGN_ATTRIBUTE.test(name));
  let expressions = elements.flatMap(({ element }) => (element.getAttribute(DICT.BIND_ATTR) || '').split(';'))
    .map((binding) => binding.trim()).filter((binding) => EXPRESSION.test(binding));
  let tokens = parts.flatMap(textNodes).flatMap(invalidTokens);
  /** @type {string[]} */
  let warnings = [
    ...scripts,
    ...bindingWarnings(content),
  ];
  if (attributes.length) {
    warnings.push(`These attributes do nothing: ${[...new Set(attributes)].slice(0, 5).join(', ')}. Use bind for values and events, and itemize for lists.`);
  }
  if (expressions.length) {
    warnings.push(`These bindings do nothing, because bind takes state keys without expressions: ${[...new Set(expressions)].slice(0, 3).map((binding) => binding.slice(0, 80)).join('; ')}. Compute the value in a module and bind its key.`);
  }
  if (tokens.length) {
    warnings.push(`These tokens show no value: ${[...new Set(tokens)].slice(0, 5).map((token) => `{{${token.slice(0, 60)}}}`).join(', ')}. A token is one state key without spaces, dots, or expressions. Compute values in a module, and use itemize for lists.`);
  }
  return [...new Set(warnings)];
}
