import { html } from '@symbiotejs/symbiote/core/html.js';

export let IMS_TEMPLATE = html`
  <agui-state bind="$.status: statusState; $.message: statusMessage; hidden: !statusMessage"></agui-state>
  <figure>
    <figcaption bind="textContent: imsLabel; hidden: !imsLabel"></figcaption>
    <p class="text-sm text-agui-muted" bind="textContent: imsDescription; hidden: !imsDescription"></p>
    <div ref="frame" class="agui-ims-frame" role="region"
      bind="@aria-label: imsLabel; @aria-busy: busyText; hidden: frameHidden"></div>
  </figure>
`;
