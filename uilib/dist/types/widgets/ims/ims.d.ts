import { UiComponent } from '../../shared/component.js';
import { imsSourceIssue } from './source.js';
import { IMS_TEMPLATE } from './template.js';
import styles from './styles.js';
export declare class Ims extends UiComponent {
    componentDescription: () => string;
    /** @type {import('../../types/uilib-ims.js').ImsViewerElement | undefined} */
    viewer: import('../../types/uilib-ims.js').ImsViewerElement | undefined;
    /** Identifies the mounted sources, so equal state does not restart the media. */
    mountedKey: string;
    /** @type {string[]} */
    objectUrls: string[];
    runtimeReady: boolean;
    loadFailed: boolean;
    mediaFailed: boolean;
    hotspotsFailed: boolean;
    /** A story that opened once stays visible after a failed step, so the user can go back. */
    opened: boolean;
    scheduled: boolean;
    still: string;
    stillTime: number;
    stillFrame: number;
    init$: {
        read_view: import("@symbiotejs/symbiote/webmcp").ToolDescriptor;
        value: null;
        hotspots: null;
        texts: {};
        imsLabel: string;
        imsDescription: string;
        imsReady: boolean;
        statusState: string;
        statusMessage: string;
        busyText: string;
        frameHidden: boolean;
    };
    renderCallback(): void;
    connectedCallback(): void;
    loadRuntime(): Promise<void>;
    /** @param {string} key */
    text(key: string): string;
    /** @returns {import('../../types/uilib-ims.js').UiImsState} */
    stateInput(): import('../../types/uilib-ims.js').UiImsState;
    refresh(): void;
    apply(): void;
    /**
     * @param {import('../../types/uilib-ims.js').UiImsState} state
     * @param {ReturnType<typeof imsSourceIssue>} issue
     */
    present(state: import('../../types/uilib-ims.js').UiImsState, issue: ReturnType<typeof imsSourceIssue>): void;
    /** @param {(unknown)[]} sources */
    mount([source, hotspots,]: (unknown)[]): void;
    /**
     * IMS reads its data only from URLs.
     *
     * @param {unknown} source
     */
    sourceUrl(source: unknown): string;
    unmount(): void;
    /** @returns {import('../../types/uilib-ims.js').ImsWidgetElement | undefined} */
    get widget(): import('../../types/uilib-ims.js').ImsWidgetElement | undefined;
    get mediaType(): string | null;
    onReady(): void;
    /** @param {CustomEvent<{ error?: unknown }>} event */
    onError(event: CustomEvent<{
        error?: unknown;
    }>): void;
    /** @param {import('../../types/uilib-ims.js').ImsHotspot} spot */
    onHotspot(spot: import('../../types/uilib-ims.js').ImsHotspot): void;
    /** @param {unknown} value */
    shorten(value: unknown): string | null;
    /**
     * @param {'ims-ready' | 'ims-error' | 'ims-hotspot-click'} action
     * @param {Record<string, string | null>} [detail]
     */
    report(action: 'ims-ready' | 'ims-error' | 'ims-hotspot-click', detail?: Record<string, string | null>): void;
    readView(): {
        type: string | null;
        source: string | null;
        view: {
            [x: string]: number;
        };
    };
    clearStill(): void;
    /**
     * A shared page asks for the picture on every snapshot. The new capture is ready for the next one.
     *
     * @returns {string} an image address, or an empty string
     */
    takeStill(): string;
    destroyCallback(): void;
}
export declare namespace Ims {
    export { IMS_TEMPLATE as template };
    export { styles as rootStyles };
}
