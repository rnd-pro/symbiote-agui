import { BaseClass } from '@symbiotejs/symbiote/html-app';
export declare class UiComponent extends BaseClass {
    #private;
    /**
     * Template processors that run before the default ones.
     *
     * @type {readonly (typeof import('@symbiotejs/symbiote/core/slotProcessor.js').slotProcessor
     *   | typeof import('@symbiotejs/symbiote/core/itemizeProcessor-keyed.js').itemizeProcessor)[]}
     */
    static processors: readonly (typeof import('@symbiotejs/symbiote/core/slotProcessor.js').slotProcessor | typeof import('@symbiotejs/symbiote/core/itemizeProcessor-keyed.js').itemizeProcessor)[];
    processInnerHtml: boolean;
    allowCustomTemplate: boolean;
    disposed: boolean;
    /** The browser attaches internals once, while a component that returns to the page renders again. */
    get semantics(): ElementInternals;
    prepare(): void;
    destroyCallback(): void;
    get actionId(): string;
    /**
     * @param {import('../types/uilib.js').UiAction['action']} action
     * @param {import('../types/uilib.js').UiValue} [value]
     */
    announce(action: import('../types/uilib.js').UiAction['action'], value?: import('../types/uilib.js').UiValue): boolean;
}
