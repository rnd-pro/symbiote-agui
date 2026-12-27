/**
 * Call it from an animation frame: a 3D canvas is empty after the browser has shown its frame.
 *
 * @param {import('../../types/uilib-ims.js').ImsWidgetElement} widget
 * @returns {string} empty when nothing is drawn yet, or pictures from another site block reading
 */
export declare function captureStill(widget: import('../../types/uilib-ims.js').ImsWidgetElement): string;
/**
 * The address of the shown picture, for media that cannot be captured.
 *
 * @param {import('../../types/uilib-ims.js').ImsWidgetElement} widget
 */
export declare function stillAddress(widget: import('../../types/uilib-ims.js').ImsWidgetElement): string;
