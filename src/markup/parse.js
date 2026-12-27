import { parseHTML } from 'linkedom';

/** @param {string} html */
export function parseMarkup(html) {
  let {
    document,
  } = parseHTML('<!doctype html><html><body></body></html>');
  let template = document.createElement('template');
  template.innerHTML = html;
  return template;
}

/**
 * linkedom writes attribute values without escaping ampersands, which would decode saved entities.
 * @param {Node} node
 */
function escapeAttributes(node) {
  if ('attributes' in node) {
    for (let attribute of /** @type {Element} */ (node).attributes) {
      if (attribute.value.includes('&')) { attribute.value = attribute.value.replaceAll('&', '&amp;'); }
    }
  }
  for (let child of node.childNodes) { escapeAttributes(child); }
}

/** @param {{ content: DocumentFragment }} template */
export function serializeMarkup(template) {
  let content = template.content.cloneNode(true);
  escapeAttributes(content);
  return Array.from(content.childNodes).map((node) => node.toString()).join('');
}
