import { DICT } from '@symbiotejs/symbiote/core/dictionary.js';
import { COMPONENT_TAG } from '../../uilib/shared/constants.js';
import { readInitialData } from '../../uilib/shared/initial-data.js';
import { BINDING_OWNER_TAGS } from './constants.js';

let LOCAL_KEY = /^[A-Za-z_$][\w$]*$/;
/** A component with other attributes can receive state from outside its JSON. */
let PLAIN_ATTRIBUTE = /^(?:id|class|style|role|aria-.+)$/;

/**
 * @param {Element} element
 * @returns {{ keys: string[]; parent: Element | null }[]}
 */
function localBindings(element) {
  let sources = (element.getAttribute(DICT.BIND_ATTR) || '').split(';').flatMap((binding) => {
    let [
      property,
      source = property,
    ] = binding.split(':');
    return source.split(',').map((key) => key.trim().replace(/^!!?/, ''));
  });
  let tokens = [...element.childNodes].filter((node) => node.nodeType === 3)
    .flatMap((node) => [...(node.textContent || '').matchAll(/\{\{([^{}]+)\}\}/g)].map(([, key]) => key));
  return [
    {
      keys: [...sources, element.getAttribute(DICT.LIST_ATTR) || ''].filter((key) => LOCAL_KEY.test(key)),
      parent: element.parentElement,
    },
    {
      keys: tokens.filter((key) => LOCAL_KEY.test(key)),
      parent: element,
    },
  ];
}

/**
 * Finds the inline component around a binding and the layout that takes the binding over, if any.
 * @param {Element | null} element
 */
function bindingOwner(element) {
  let layout = '';
  for (; element; element = element.parentElement) {
    let tag = element.localName;
    if (tag === COMPONENT_TAG) {
      return element.getAttributeNames().every((name) => PLAIN_ATTRIBUTE.test(name)) ? {
        component: element,
        layout,
      } : undefined;
    }
    if (tag.includes('-') && !tag.startsWith('agui-')) { return undefined; }
    if (!layout && BINDING_OWNER_TAGS.includes(tag) && element.getAttribute('process-inner-html') !== 'false') { layout = tag; }
  }
  return undefined;
}

/**
 * Finds fields that show a state value but never write the user's input back to it.
 * @param {Element} element
 */
function oneWayKey(element) {
  let target = element.getAttribute('pub-to') || '';
  if (element.localName.startsWith('agui-') && LOCAL_KEY.test(target)) { return target; }
  if (!element.matches('input, textarea, select, agui-field, agui-select') || element.hasAttribute('pub-to') || element.hasAttribute('readonly')) { return ''; }
  if (element.hasAttribute('name') && element.closest('form')) { return ''; }
  let bind = element.getAttribute(DICT.BIND_ATTR) || '';
  if (/(?:^|;)\s*on(?:input|change)\s*:/.test(bind)) { return ''; }
  return bind.match(/(?:^|;)\s*(?:\$\.)?(?:value|checked)\s*:\s*([A-Za-z_$][\w$]*)\s*(?:;|$)/)?.[1] || '';
}

/**
 * Finds bindings that never receive the state of the inline component around them.
 * @param {DocumentFragment} content
 * @returns {string[]}
 */
export function bindingWarnings(content) {
  let addsState = [...content.querySelectorAll('script')].some((script) => script.textContent?.includes('add$'));
  /** @type {Map<string, Set<string>>} */
  let taken = new Map();
  /** @type {Set<string>} */
  let undeclared = new Set();
  /** @type {Set<string>} */
  let oneWay = new Set();
  for (let element of content.querySelectorAll('*')) {
    let key = oneWayKey(element);
    if (key) { oneWay.add(key); }
    for (let { keys, parent } of localBindings(element)) {
      let owner = keys.length ? bindingOwner(parent) : undefined;
      if (!owner) { continue; }
      let data = readInitialData(owner.component);
      for (let key of keys) {
        if (owner.layout && key in data) {
          taken.set(owner.layout, (taken.get(owner.layout) || new Set()).add(key));
        } else if (!owner.layout && !addsState && !(key in data)) { undeclared.add(key); }
      }
    }
  }
  let warnings = [...taken].map(([layout, keys]) => `<${layout}> takes over the bindings inside it, so they get no value from the surrounding ${COMPONENT_TAG}: ${[...keys].join(', ')}. Add process-inner-html="false" to every such <${layout}>.`);
  if (undeclared.size) {
    let [key] = undeclared;
    warnings.push(`The JSON of the ${COMPONENT_TAG} does not declare these keys: ${[...undeclared].join(', ')}. Values and handlers set for them can be ignored. Declare each one, for example "${key}": null.`);
  }
  if (oneWay.size) {
    let [key] = oneWay;
    warnings.push(`These keys do not receive what the user types: ${[...oneWay].join(', ')}. Add oninput: [pub-to]${key} to the bind of a native field, or pub-to="^${key}" to an AGUI field.`);
  }
  return warnings;
}
