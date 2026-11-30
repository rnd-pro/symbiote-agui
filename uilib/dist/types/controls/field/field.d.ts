import { Control } from '../../shared/control.js';
export declare class Field extends Control {
    #private;
    static observedAttributes: string[];
    constructor();
    get type(): string | null | undefined;
    /** @param {string | null | undefined} value */
    set type(value: string | null | undefined);
    get checked(): string | null | undefined;
    /** @param {string | null | undefined} value */
    set checked(value: string | null | undefined);
    /**
     * @param {string | DocumentFragment} [template]
     * @param {boolean} [shadow]
     */
    render(template?: string | DocumentFragment, shadow?: boolean): void;
    renderCallback(): void;
}
