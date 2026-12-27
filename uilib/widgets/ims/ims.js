import { UiComponent } from '../../shared/component.js';
import { emitAction } from '../../shared/events.js';
import { IMS_ACTION_TEXT_CHARS, IMS_ATTRIBUTES, IMS_STILL } from './constants.js';
import { imsUrlTemplate, loadImsViewer } from './loader.js';
import { imsSourceIssue } from './source.js';
import { captureStill, stillAddress } from './still.js';
import { IMS_TEMPLATE } from './template.js';
import { imsTools } from './tools.js';
import styles from './styles.js';

export class Ims extends UiComponent {
  componentDescription = () => JSON.stringify({
    id: this.id,
    label: this.$.imsLabel,
  });
  /** @type {import('../../types/uilib-ims.js').ImsViewerElement | undefined} */
  viewer;
  /** Identifies the mounted sources, so equal state does not restart the media. */
  mountedKey = '';
  /** @type {string[]} */
  objectUrls = [];
  runtimeReady = false;
  loadFailed = false;
  mediaFailed = false;
  hotspotsFailed = false;
  /** A story that opened once stays visible after a failed step, so the user can go back. */
  opened = false;
  scheduled = false;
  still = '';
  stillTime = 0;
  stillFrame = 0;
  init$ = {
    value: null,
    hotspots: null,
    texts: {},
    ...Object.fromEntries(Object.keys(IMS_ATTRIBUTES).map((key) => [
      key,
      undefined,
    ])),
    imsLabel: '',
    imsDescription: '',
    imsReady: false,
    statusState: 'ready',
    statusMessage: '',
    busyText: 'false',
    frameHidden: true,
    ...imsTools(this),
  };

  renderCallback() {
    for (let key of [
      'value',
      'hotspots',
      'texts',
      ...Object.keys(IMS_ATTRIBUTES),
      ...Object.values(IMS_ATTRIBUTES).map((attribute) => `attribute-${attribute}`),
    ]) { this.sub(key, () => this.refresh()); }
    this.ref.frame.addEventListener('ims-ready', () => this.onReady());
    this.ref.frame.addEventListener('ims-error', (/** @type {CustomEvent<{ error?: unknown }>} */ event) => this.onError(event));
    this.ref.frame.addEventListener('ims-hotspot-click', (/** @type {CustomEvent<import('../../types/uilib-ims.js').ImsHotspot>} */ event) => this.onHotspot(event.detail));
    this.loadRuntime();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.runtimeReady || this.loadFailed) { this.refresh(); }
  }

  async loadRuntime() {
    try {
      await loadImsViewer();
      if (this.disposed) { return; }
      this.runtimeReady = true;
    } catch {
      if (this.disposed) { return; }
      this.loadFailed = true;
    }
    this.refresh();
  }

  /** @param {string} key */
  text(key) {
    let texts = /** @type {import('../../types/uilib.js').UiTexts} */ (this.$.texts);
    return String(texts?.[key] ?? '');
  }

  /** @returns {import('../../types/uilib-ims.js').UiImsState} */
  stateInput() {
    /** @param {keyof typeof IMS_ATTRIBUTES} key */
    let get = (key) => String(this.$[key] ?? this.getAttribute(IMS_ATTRIBUTES[key]) ?? '');
    return {
      value: this.$.value ?? null,
      hotspots: this.$.hotspots ?? null,
      src: get('src'),
      hotspotsSrc: get('hotspotsSrc'),
      label: get('label'),
      description: get('description'),
      error: get('error'),
      poster: get('poster'),
      loading: !!(this.$.loading ?? this.hasAttribute('loading')),
    };
  }

  refresh() {
    if (this.disposed || !this.isConnected || this.scheduled) { return; }
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      if (!this.disposed && this.isConnected) { this.apply(); }
    });
  }

  apply() {
    let state = this.stateInput();
    let issue = imsSourceIssue(state);
    let sources = [
      state.value ?? state.src,
      state.hotspots ?? state.hotspotsSrc,
    ];
    let canShow = !issue && !state.error && !state.loading && this.runtimeReady;
    let key = canShow ? JSON.stringify(sources) : '';
    let changed = key !== this.mountedKey;
    if (changed) { this.unmount(); }
    this.present(state, issue);
    if (canShow && changed) {
      this.mountedKey = key;
      this.mount(sources);
    }
  }

  /**
   * @param {import('../../types/uilib-ims.js').UiImsState} state
   * @param {ReturnType<typeof imsSourceIssue>} issue
   */
  present(state, issue) {
    let failure = issue
      || this.loadFailed && 'loadFailed'
      || this.mediaFailed && 'mediaFailed'
      || this.hotspotsFailed && 'hotspotsFailed'
      || '';
    let loading = !state.error && (state.loading || !failure && !this.runtimeReady);
    this.set$({
      imsLabel: state.label,
      imsDescription: state.description,
      busyText: String(loading),
      statusState: loading ? 'loading' : state.error || failure && failure !== 'empty' ? 'error' : failure || 'ready',
      statusMessage: state.error || this.text(loading ? 'loading' : failure),
      frameHidden: !!state.error || loading || !!issue || this.loadFailed || this.mediaFailed && !this.opened,
    });
  }

  /** @param {(unknown)[]} sources */
  mount([
    source,
    hotspots,
  ]) {
    let viewer = /** @type {import('../../types/uilib-ims.js').ImsViewerElement} */ (document.createElement('ims-viewer'));
    viewer.setAttribute('url-template', imsUrlTemplate());
    if (hotspots) { viewer.setAttribute('hotspots', this.sourceUrl(hotspots)); }
    viewer.setAttribute('src-data', this.sourceUrl(source));
    // The viewer passes the attributes after cast-next to the widget, so both report their events.
    viewer.setAttribute('cast-next', '');
    viewer.setAttribute('dispatch-events', '');
    this.viewer = viewer;
    this.ref.frame.replaceChildren(viewer);
  }

  /**
   * IMS reads its data only from URLs.
   *
   * @param {unknown} source
   */
  sourceUrl(source) {
    if (typeof source === 'string') { return source; }
    let url = URL.createObjectURL(new Blob([
      JSON.stringify(source),
    ], {
      type: 'application/json',
    }));
    this.objectUrls.push(url);
    return url;
  }

  unmount() {
    this.viewer?.remove();
    this.viewer = undefined;
    this.mountedKey = '';
    // The viewer reads its first source again when the user returns to it.
    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
    this.objectUrls = [];
    this.mediaFailed = false;
    this.hotspotsFailed = false;
    this.opened = false;
    this.$.imsReady = false;
    this.clearStill();
  }

  /** @returns {import('../../types/uilib-ims.js').ImsWidgetElement | undefined} */
  get widget() {
    return /** @type {import('../../types/uilib-ims.js').ImsWidgetElement | null} */ (this.viewer?.firstElementChild) ?? undefined;
  }

  get mediaType() {
    return this.widget?.localName.replace(/^ims-/, '') ?? null;
  }

  onReady() {
    this.opened = true;
    this.mediaFailed = false;
    this.$.imsReady = true;
    this.clearStill();
    this.refresh();
    this.report('ims-ready');
  }

  /** @param {CustomEvent<{ error?: unknown }>} event */
  onError(event) {
    let target = /** @type {Element} */ (event.target);
    if (target.localName === 'ims-hotspots') { this.hotspotsFailed = true; }
    else {
      this.mediaFailed = true;
      this.$.imsReady = false;
    }
    this.refresh();
    let error = event.detail?.error;
    this.report('ims-error', {
      message: this.shorten(error instanceof Error ? error.message : error),
    });
  }

  /** @param {import('../../types/uilib-ims.js').ImsHotspot} spot */
  onHotspot(spot) {
    if (spot.targetSrcData) { this.hotspotsFailed = false; }
    this.report('ims-hotspot-click', {
      spotId: this.shorten(spot.id),
      label: this.shorten(spot.label),
      target: this.shorten(spot.targetSrcData || spot.url),
    });
  }

  /** @param {unknown} value */
  shorten(value) {
    return value === undefined ? null : String(value).slice(0, IMS_ACTION_TEXT_CHARS);
  }

  /**
   * @param {'ims-ready' | 'ims-error' | 'ims-hotspot-click'} action
   * @param {Record<string, string | null>} [detail]
   */
  report(action, detail = {}) {
    emitAction(this, {
      widgetId: this.actionId,
      context: this.getAttribute('ctx')?.trim() || null,
      action,
      type: this.mediaType,
      ...detail,
    });
  }

  readView() {
    let source = this.viewer?.$.srcData ?? '';
    return {
      type: this.mediaType,
      source: source.startsWith('blob:') ? null : source,
      view: {
        ...this.widget?.hotspotState,
      },
    };
  }

  clearStill() {
    cancelAnimationFrame(this.stillFrame);
    this.stillFrame = 0;
    this.stillTime = 0;
    this.still = '';
  }

  /**
   * A shared page asks for the picture on every snapshot. The new capture is ready for the next one.
   *
   * @returns {string} an image address, or an empty string
   */
  takeStill() {
    let poster = this.stateInput().poster;
    let widget = this.widget;
    if (poster || !widget || !this.$.imsReady) { return poster; }
    if (!this.stillFrame && (!this.stillTime || performance.now() - this.stillTime >= IMS_STILL.intervalMs)) {
      this.stillFrame = requestAnimationFrame(() => {
        this.stillFrame = 0;
        this.stillTime = performance.now();
        this.still = captureStill(widget);
      });
    }
    return this.still || stillAddress(widget);
  }

  destroyCallback() {
    super.destroyCallback();
    this.unmount();
  }
}

Ims.bindAttributes(Object.fromEntries(Object.values(IMS_ATTRIBUTES).map((attribute) => [
  attribute,
  `attribute-${attribute}`,
])));
Ims.template = IMS_TEMPLATE;
Ims.rootStyles = styles;
