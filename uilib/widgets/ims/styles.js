import { css } from '@symbiotejs/symbiote';

export default css`
  @layer components {
    agui-ims {
      display: grid;
      min-inline-size: 0;
      gap: .75rem;

      figure {
        display: grid;
        min-inline-size: 0;
        gap: .5rem;
        margin: 0;
      }

      .agui-ims-frame {
        isolation: isolate;
        min-inline-size: 0;
        block-size: var(--agui-ims-height, 24rem);
        border-radius: var(--agui-radius-inset);
        overflow: hidden;
      }

      ims-viewer {
        inline-size: 100%;
        block-size: 100%;
      }

      /* The scrollbar transition of the page replaces the fade that the viewer waits for. */
      ims-viewer > * {
        transition: opacity var(--ims-transition, .3s);
      }
    }
  }
`;
