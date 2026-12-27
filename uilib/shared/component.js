import { BaseClass } from '@symbiotejs/symbiote/html-app';
import { emitAction } from './events.js';
import { MAX_ACTION_VALUE_CHARS } from './constants.js';

export class UiComponent extends BaseClass {
  /**
   * Template processors that run before the default ones.
   *
   * @type {readonly (typeof import('@symbiotejs/symbiote/core/slotProcessor.js').slotProcessor
   *   | typeof import('@symbiotejs/symbiote/core/itemizeProcessor-keyed.js').itemizeProcessor)[]}
   */
  static processors = [];
  processInnerHtml = false;
  allowCustomTemplate = false;
  disposed = false;
  /** @type {ElementInternals | undefined} */
  #semantics;

  /** The browser attaches internals once, while a component that returns to the page renders again. */
  get semantics() {
    this.#semantics ??= this.attachInternals();
    return this.#semantics;
  }

  // Runs before every render. A component that returns to the page after teardown renders again:
  // its processors were cleared, and slots must receive its authored content, not the old output.
  prepare() {
    this.disposed = false;
    this.restoreContent();
    for (let processor of /** @type {typeof UiComponent} */ (this.constructor).processors) {
      this.templateProcessors.add(/** @type {typeof import('@symbiotejs/symbiote/core/slotProcessor.js').slotProcessor} */ (processor));
    }
    super.prepare();
  }

  destroyCallback() {
    super.destroyCallback();
    this.disposed = true;
  }

  get actionId() {
    return this.id || this.getAttribute('ctx')?.trim() || this.localName;
  }

  /**
   * @param {import('../types/uilib.js').UiAction['action']} action
   * @param {import('../types/uilib.js').UiValue} [value]
   */
  announce(action, value) {
    let context = this.getAttribute('ctx')?.trim() || null;
    /** @type {import('../types/uilib.js').UiAction} */
    let data = { widgetId: this.actionId, context, action };
    if (typeof value === 'string' && value.length > MAX_ACTION_VALUE_CHARS) { data.valueLength = value.length; }
    else if (value !== undefined) { data.value = value; }
    return emitAction(this, data);
  }
}
