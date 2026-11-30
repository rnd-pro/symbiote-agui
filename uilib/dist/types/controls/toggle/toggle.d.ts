import { Control } from '../../shared/control.js';
import { TOGGLE_TEMPLATE } from './template.js';
export declare class Toggle extends Control {
    #private;
    static observedAttributes: string[];
    get checked(): string | null | undefined;
    /** @param {string | null | undefined} value */
    set checked(value: string | null | undefined);
    renderCallback(): void;
}
export declare namespace Toggle {
    export { TOGGLE_TEMPLATE as template };
}
