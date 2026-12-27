import { ToolDescriptor } from '@symbiotejs/symbiote/webmcp';

/** @param {import('./ims.js').Ims} ims */
export function imsTools(ims) {
  return {
    read_view: new ToolDescriptor({
      description: 'Read what the user sees now: the media type, its source URL (null for inline data), and the view, such as the image index, frame, camera direction, or playback time.',
      deps: [
        'imsReady',
        'imsLabel',
      ],
      when: () => !!ims.$.imsReady,
      execute: () => ims.readView(),
    }),
  };
}
