import { Control } from '../../shared/control.js';
import { bindControlAttributes } from '../../shared/control-attributes.js';
import { CONTROL_ATTRIBUTE_BINDINGS, FIELD_ATTRIBUTES, FIELD_INPUT_TYPES } from '../../shared/constants.js';
import { FIELD_TEMPLATE, TEXTAREA_TEMPLATE } from './template.js';

export class Field extends Control {
  static observedAttributes = [
    ...Control.observedAttributes,
    'type',
    'checked',
  ];

  /** @type {string | null | undefined} */
  #type;
  /** @type {string | null | undefined} */
  #checked;

  constructor() {
    super();
    Object.assign(this.init$, {
      indeterminate: false,
    });
  }

  get type() { return this.#type; }
  /** @param {string | null | undefined} value */
  set type(value) {
    this.#type = value;
    let control = this.ref.control;
    let type = value || 'text';
    if (control instanceof HTMLTextAreaElement) {
      if (type !== 'textarea') { throw new Error('Recreate the field to change between textarea and input.'); }
    } else if (control instanceof HTMLInputElement) {
      if (!FIELD_INPUT_TYPES.includes(type)) { throw new Error(`Unsupported agui-field input type: ${type}.`); }
      control.type = type;
    }
  }

  get checked() { return this.#checked; }
  /** @param {string | null | undefined} value */
  set checked(value) {
    this.#checked = value;
    let control = this.ref.control;
    if (control instanceof HTMLInputElement) { control.defaultChecked = value != null; }
  }

  /**
   * @param {string | DocumentFragment} [template]
   * @param {boolean} [shadow]
   */
  render(template, shadow) {
    super.render(template ?? (this.getAttribute('type') === 'textarea' ? TEXTAREA_TEMPLATE : FIELD_TEMPLATE), shadow);
  }

  renderCallback() {
    let control = this.ref.control;
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      throw new Error('agui-field requires its template control.');
    }
    bindControlAttributes(this, control, FIELD_ATTRIBUTES);
    this.sub('attribute-value', () => {
      control.defaultValue = this.getAttribute('value') ?? '';
      // Reused radios need their selected state reapplied after the native value changes.
      if (control instanceof HTMLInputElement && control.type === 'radio') { this.showValue(this.$.value); }
    });
    this.type = this.#type;
    this.checked = this.#checked;
    super.renderCallback();
    this.sub('indeterminate', (value) => {
      if (control instanceof HTMLInputElement) { control.indeterminate = !!value; }
    });
  }
}

Field.bindAttributes({
  ...CONTROL_ATTRIBUTE_BINDINGS,
  ...Object.fromEntries(FIELD_ATTRIBUTES.map((name) => [name, `attribute-${name}`])),
});

