import { Control } from '../../shared/control.js';
import { CONTROL_ATTRIBUTE_BINDINGS } from '../../shared/constants.js';
import { TOGGLE_TEMPLATE } from './template.js';

export class Toggle extends Control {
  static observedAttributes = [
    ...Control.observedAttributes,
    'checked',
  ];

  /** @type {string | null | undefined} */
  #checked;

  get checked() { return this.#checked; }
  /** @param {string | null | undefined} value */
  set checked(value) {
    this.#checked = value;
    let control = this.ref.control;
    if (control instanceof HTMLInputElement) { control.defaultChecked = value != null; }
  }

  renderCallback() {
    this.checked = this.#checked;
    super.renderCallback();
  }
}

Toggle.bindAttributes(CONTROL_ATTRIBUTE_BINDINGS);
Toggle.template = TOGGLE_TEMPLATE;
