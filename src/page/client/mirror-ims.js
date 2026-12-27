import { MAX_PAGE_MESSAGE_BYTES } from '../../transport/constants.js';

/** Leaves room for the page itself in the snapshot message. */
const MAX_STILL_CHARS = MAX_PAGE_MESSAGE_BYTES / 2;

/**
 * IMS draws inside shadow roots that a snapshot cannot contain, so viewers see a picture or the label.
 *
 * @param {HTMLElement} root
 * @param {HTMLElement} copy
 */
export function mirrorIms(root, copy) {
  let originals = /** @type {NodeListOf<import('../../../uilib/widgets/ims/ims.js').Ims>} */ (root.querySelectorAll('agui-ims'));
  let copies = copy.querySelectorAll('agui-ims');
  let embedded = 0;
  originals.forEach((original, index) => {
    let frame = copies[index]?.querySelector('.agui-ims-frame');
    if (!frame || frame.hasAttribute('hidden')) { return; }
    let label = original.$.imsLabel;
    let still = original.takeStill();
    if (still.startsWith('data:')) {
      embedded += still.length;
      if (embedded > MAX_STILL_CHARS) { still = ''; }
    }
    if (!still) {
      let text = document.createElement('p');
      text.textContent = label;
      frame.replaceChildren(text);
      return;
    }
    let image = document.createElement('img');
    image.alt = label;
    image.decoding = 'sync';
    image.src = still;
    frame.replaceChildren(image);
  });
}
