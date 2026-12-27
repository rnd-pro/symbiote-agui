import { IMS_STILL } from './constants.js';

/**
 * @param {import('../../types/uilib-ims.js').ImsWidgetElement} widget
 * @returns {{ source: HTMLVideoElement | HTMLCanvasElement; width: number; height: number } | undefined}
 */
function drawnMedia(widget) {
  let video = widget.shadowRoot?.querySelector('video');
  if (video) {
    return video.currentTime > 0 && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ? {
      source: video,
      width: video.videoWidth,
      height: video.videoHeight,
    } : undefined;
  }
  // The canvas of an audio widget is only its waveform.
  if (widget.localName === 'ims-audio' && widget.srcData?.coverUrl) { return; }
  let canvas = widget.shadowRoot?.querySelector('canvas');
  return canvas ? {
    source: canvas,
    width: canvas.width,
    height: canvas.height,
  } : undefined;
}

/**
 * Call it from an animation frame: a 3D canvas is empty after the browser has shown its frame.
 *
 * @param {import('../../types/uilib-ims.js').ImsWidgetElement} widget
 * @returns {string} empty when nothing is drawn yet, or pictures from another site block reading
 */
export function captureStill(widget) {
  let media = drawnMedia(widget);
  if (!media?.width || !media.height) { return ''; }
  let scale = Math.min(1, IMS_STILL.size / Math.max(media.width, media.height));
  let canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(media.width * scale));
  canvas.height = Math.max(1, Math.round(media.height * scale));
  try {
    canvas.getContext('2d')?.drawImage(media.source, 0, 0, canvas.width, canvas.height);
    let still = canvas.toDataURL('image/webp', IMS_STILL.quality);
    // Browsers that cannot write WebP return a much larger PNG.
    return still.startsWith('data:image/webp') ? still : canvas.toDataURL('image/jpeg', IMS_STILL.quality);
  } catch { return ''; }
}

/**
 * The address of the shown picture, for media that cannot be captured.
 *
 * @param {import('../../types/uilib-ims.js').ImsWidgetElement} widget
 */
export function stillAddress(widget) {
  let {
    coverUrl,
    srcList,
  } = widget.srcData ?? {};
  if (coverUrl) { return coverUrl; }
  let {
    image,
    frame,
    share,
  } = widget.hotspotState;
  let index = image ?? frame ?? (share === undefined ? undefined : 0);
  return index === undefined ? '' : srcList?.[index] ?? '';
}
