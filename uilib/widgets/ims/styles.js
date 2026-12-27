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

        /* Only the copies of shared pages have these two. */
        > img {
          inline-size: 100%;
          block-size: 100%;
          object-fit: contain;
        }

        > p {
          display: grid;
          block-size: 100%;
          margin: 0;
          place-items: center;
          background: var(--agui-raised);
          color: var(--agui-muted);
        }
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
