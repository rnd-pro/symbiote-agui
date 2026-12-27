import { DICT } from '@symbiotejs/symbiote';
import { UiComponent } from '../../shared/component.js';

export let BUTTON_ATTRIBUTES = Object.freeze([
  'value',
  'loading',
]);

export let RETAINED_ATTRIBUTES = new Set([
  ...BUTTON_ATTRIBUTES,
  DICT.BIND_ATTR,
  DICT.CTX_NAME_ATTR,
  DICT.EL_REF_ATTR,
  DICT.USE_TPL_ATTR,
  'pub-map',
  'slot',
]);

export class AttributeHost extends UiComponent {
  /** @type {HTMLButtonElement | undefined} */
  control;

  /** @param {string} name */
  attributeTarget(name) {
    return RETAINED_ATTRIBUTES.has(name.toLowerCase()) ? undefined : this.control;
  }

  get hidden() { return this.control ? this.control.hidden : super.hidden; }

  // Clearing these properties on the host removes nothing once their attributes moved to the control.
  set hidden(value) {
    if (this.control) { this.control.hidden = value; }
    else { super.hidden = value; }
  }

  get inert() { return this.control ? this.control.inert : super.inert; }

  set inert(value) {
    if (this.control) { this.control.inert = value; }
    else { super.inert = value; }
  }

  /** @param {string} name */
  getAttribute(name) {
    return this.attributeTarget(name)?.getAttribute(name) ?? super.getAttribute(name);
  }

  /** @param {string} name */
  hasAttribute(name) {
    return this.attributeTarget(name)?.hasAttribute(name) ?? super.hasAttribute(name);
  }

  /**
   * @param {string} name
   * @param {string} value
   */
  setAttribute(name, value) {
    let target = this.attributeTarget(name);
    if (target) { target.setAttribute(name, value); }
    else { super.setAttribute(name, value); }
  }

  /** @param {string} name */
  removeAttribute(name) {
    let target = this.attributeTarget(name);
    if (target) { target.removeAttribute(name); }
    else { super.removeAttribute(name); }
  }

  /**
   * @param {string} name
   * @param {boolean} [force]
   */
  toggleAttribute(name, force) {
    let target = this.attributeTarget(name);
    if (target) { return force === undefined ? target.toggleAttribute(name) : target.toggleAttribute(name, force); }
    return force === undefined ? super.toggleAttribute(name) : super.toggleAttribute(name, force);
  }
}
