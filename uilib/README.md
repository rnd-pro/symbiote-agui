# UI library

The library provides reusable presentation components and Symbiote HTML-app through one entry. Use it in an external project or in AGUI. Its browser graph includes no AGUI server, session connection, persistence, or feedback startup. Application copy stays with the page.

Try the [standalone HTML example](../docs/examples/standalone.html): editable shared state, selectable tasks, and palette/day-night controls using only HTML and JSON. Serve the package directory over HTTP and open `docs/examples/standalone.html`. It loads the adjacent prepared distribution, with no Tailwind script, AGUI worker, or automatic saving. Reload restores its initial data.

## Browser and CDN

Load the prepared module directly. Replace `VERSION` with your selected package version:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/symbiote-agui@VERSION/uilib/dist/index.js"></script>

<sym-context ctx="APP">
  <script type="application/json">{"name":"Example"}</script>
  <agui-field label="Name" pub-to="APP/name" bind="$.value: APP/name"></agui-field>
</sym-context>
```

The bootstrap registers components and connects `styles.css` relative to its own URL, reusing an existing matching link. Hosting the complete `uilib/dist/` folder yourself works the same way. Keep its directory structure: shared modules, widget runtimes, Leaflet CSS/images, and the Markdown sanitizer resolve against that location. Chart, map, diagram, Markdown/highlighting, and fallback sanitizer code load when needed.

Import from the same prepared entry when adding JavaScript components. It exports `Symbiote`, `html`, `css`, `PubSub`, HTML-app's foundation classes, WebMCP APIs, and uilib classes from the same runtime. Global automatic WebMCP remains disabled unless you enable it explicitly. Repeated imports preserve constructor and context identity; a conflicting registered component raises a native registration error.

For explicit registration, `uilib/dist/library.js` provides the same exports without bootstrapping. Connect the component stylesheet and call `registerUiLibComponents()`. `uilib/dist/foundation.js` exposes the shared foundation for explicit module mappings within that distribution.

## Source integration

Use `symbiote-agui/uilib` with your project's bundler and deduplicate `@symbiotejs/symbiote`. Serve a copy of the complete prepared distribution for deferred runtimes, or configure its CDN location before mounting widgets:

```js
import { registerUiLibComponents, Symbiote, html, PubSub } from 'symbiote-agui/uilib';
import 'symbiote-agui/uilib/styles.css';

registerUiLibComponents({
  assetBaseUrl: new URL('./vendor/uilib/', document.baseURI),
});
```

Use one Symbiote runtime per page. An existing Symbiote application should use the source entry with its deduplicated dependency, or map its imports to the same prepared foundation. Loading a separately bundled foundation creates incompatible component classes and contexts.

Package exports include `symbiote-agui/uilib/browser` for the prepared bootstrap, `symbiote-agui/uilib/module` for explicit prepared registration, and `symbiote-agui/uilib/styles.css`, `/page.css`, and `/theme.css` for their respective stylesheets. Component declarations, public data models, and the dependency's foundation types are included. Installing the npm package installs its declared dependencies; the browser loads only the UI graph.

Component actions bubble as `agui:action` DOM events with bounded metadata. The AGUI page client uses `registerPageComponents()` to add its data toolbar, connector, and worker-backed theme subclasses; it forwards action events through the existing transport. The manager uses the generic library and its own preference storage.

Standalone theme controls apply immediately and can publish into the page's contexts, but do not save preferences themselves. Choose and implement storage in the host application if needed. `agui-data-toolbar`, `agui-connector`, AGUI feedback, and session persistence require the AGUI host; importing the standalone entry does not register or start them. An AGUI session already loads the library, so generated markup should not load another bootstrap.

AGUI pages and the manager load the prepared graph through the local `/uilib/` endpoint. Only packaged JavaScript, CSS, and image assets are public there; session data and manager controls keep their own access rules. For a host-configured CDN, set `AGUI_UILIB_URL` to an HTTPS URL ending in `/uilib/dist/library.js`, using a package version compatible with your AGUI installation. For example:

```sh
AGUI_UILIB_URL=https://cdn.jsdelivr.net/npm/symbiote-agui@VERSION/uilib/dist/library.js npx symbiote-agui manager
```

The value is selected when the worker starts. Restart existing workers to change it. AGUI uses the explicit-registration entry so its saving and feedback adapters share the selected runtime. The manager permits that CDN origin for its library scripts, styles, and asset fetches; control requests still require the manager's own origin and credential. Omit the setting to use the local graph without CDN JavaScript access.

Registration also connects the Material Symbols stylesheet from Google Fonts. Icons stay hidden until their font loads; controls and accessible names remain available if loading fails. See [icon loading and CSP requirements](./content/icon/README.md).

## Styles

When using explicit registration, load `uilib/dist/styles.css` alongside your library bundle:

```html
<link rel="stylesheet" href="./vendor/symbiote-agui/uilib/dist/styles.css">
```

This is browser-ready CSS with tokens, palettes, shared control styles, and the utilities used by library templates and component states. It requires no Tailwind compiler or script on the consuming page. Native CSS `@scope` limits resets, control rules, scrollbars, and included utilities to library elements and their contents. The host page keeps its body styling, text font, and unrelated native controls. Component-specific styles continue to load through Symbiote's native stylesheets.

Optionally load `uilib/dist/page.css` for a full AGUI page: it applies the global reset, Roboto font, page background, and light/dark body defaults. AGUI and the manager opt into these same defaults through `uilib/theme.css`, the Tailwind authoring entry. Do not link the uncompiled authoring CSS directly in a browser. Additional application utility classes remain the host's responsibility. See [contributing](../CONTRIBUTING.md#validate-your-changes) for regenerating the packaged styles.

## Components and data flow

Application behavior comes from [Symbiote HTML-app](https://github.com/symbiotejs/symbiote.js/blob/main/html-app/README.md), included by the library entry. Use `sym-component`, `sym-context`, `sym-collection`, `sym-conditional`, `sym-import`, and `sym-router` directly. AGUI components inherit its base class for JSON defaults, actions, `pub-map`, native Itemize, and lifecycle cleanup; this library adds presentation and widget interactions.

A named `sym-context` owns one native PubSub context. Use `$` object bindings and optional `pub-to` for feature writeback; incoming objects merge shallowly and omitted fields remain. Bind URL attributes with `@src`; loading/error outputs are native computed signals. See HTML-app's contracts rather than implementing separate loaders or state adapters.

Use `sym-import` for reviewed application fragments and `sym-conditional` for visibility or DOM mounting. Imports require HTML responses and validate executable markup; replaced content releases native subscriptions and tools. Keep persisted declarations in the main saved definition. AGUI `persist` and its data toolbar remain worker-backed Save/Cancel; HTML-app browser storage is a separate opt-in capability.

Use [`agui-sidebar-block`](./layouts/sidebar-block/README.md) to label and group related sidebar controls. Bind its boolean `active` state to applicability; inactive groups keep only a faded label visible while preserving mounted drafts.

Mark code-entry fields with `data-code` on `agui-field type="textarea"` or a native `textarea` to use the shared monospace font for the editable content.

Use native buttons with HTML-app `[toggle]` / `[set]` bindings for state actions. Use `agui-button` for native attribute forwarding, loading presentation, and scoped activation. See the [button contract](./controls/button/README.md).

Use `agui-theme-selector` for Graphite, Ocean, Forest, and Desert palettes, each compatible with the existing day/night toggle. A round palette button opens native color previews and publishes the selected value. In AGUI, the page integration saves trusted user choices to a declared persisted palette property. See the [theme selector contract](./controls/theme-selector/README.md).

Use `agui-preloader` for indeterminate loading, with caller-provided `label` or standard accessible-name attributes. Three animated dots are the default (`variant="dots"`); set `variant="ring"` for the rotating ring. Native `hidden` bindings control visibility; text color and size utilities customize appearance. Both variants use native progress semantics and slow their animation for reduced motion. Loading states and the data toolbar reuse it. The gallery's Bindings section includes both variants; the skill documents its bindings and CSS properties.

Use `agui-diagram` for provider-bound Mermaid source rendered as themed SVG. Pele and SVG sanitization load only when the element initializes, following the chart runtime pattern; viewers receive inert snapshots. See the [diagram contract](./widgets/diagram/README.md) for inputs, source fallback, and limits.

Use `agui-ims` for galleries, before/after comparisons, spinners, panoramas, 3D models, video, audio, and stories linked by hotspots. It wraps Interactive Media Spots, loads only the needed media type, and gives viewers still pictures. See the [media contract](./widgets/ims/README.md).

Use `agui-steps` for read-only process progress: ordered numbered stages, labels, a current marker, and completed check marks. Bind `items`, the current `value`, and optional `complete`; the application owns progression and persistence. See the [steps contract](./feedback/steps/README.md).

Use independent `agui-filter` for typed search/AND filtering and `agui-table` for stable sorting, ID-based selection, and local pagination. The filter publishes matching IDs through `results-to`; bind those to the table's `filteredIds` while retaining the full source rows. User-edit targets publish only edits; computed results also react to incoming data without actions. Table selection reuses `agui-field`; its `indeterminate` property represents a checkbox's mixed indicator independently of its boolean `value`. Widgets share `agui-state` for loading, empty, and error feedback. See the [filter contract](./widgets/filter/README.md) and [table contract](./widgets/table/README.md) for configuration, caller-owned copy, bounded tools, and snapshot constraints. The skill supplies the HTML-only composition example.

Use `agui-kanban` to edit record statuses through native card dragging, keyboard moves, and scoped tools. It publishes records through `pub-to`, keeps unsupported statuses visible, and shares provider records with tables without handlers. Moves remain drafts until the common data toolbar saves declared `persist` keys. See the [Kanban contract](./widgets/kanban/README.md).

Use `agui-list` for authored cards and other repeating content through native Itemize templates. It shares the table's ID selection and independent filter contract, publishes through `pub-to`, and requires no session JavaScript. See the [list contract](./widgets/list/README.md).

Use `agui-explorer` for hierarchical data with branch expansion, leaf selection and declarative lazy-load requests. It extends the list's selection and rendering; the host owns data access. See the [explorer contract](./widgets/explorer/README.md).

Use `agui-chart` for prepared line/bar/donut data, SVG output, ID-based selection, and a keyboard-accessible data table. Its ECharts adapter loads separately when the custom element initializes; the default bundle registers only lightweight chart code. The session server serves the exact packaged runtime path through JSDA. Shared viewers use snapshots without that runtime. See the [chart contract](./widgets/chart/README.md).

Use `agui-map` for prepared coordinates, shared ID selection, and explicit viewport publication. Leaflet, CSS, and local assets load on initialization. Configure raster tiles and attribution; the coordinate table provides keyboard access. Viewer snapshots preserve the user's viewport without a map runtime. See the [map contract](./widgets/map/README.md).

Use `agui-markdown` for provider-bound or URL-loaded documents. Its separate runtime calls JSDA's `md2html` for HTML, highlighting, and wrapper fallbacks, with sanitization before registered components enhance the document. Native/fallback sanitization, cancellation, source limits, and inert viewers share the [Markdown contract](./widgets/markdown/README.md).

Keep different-height blocks in separate rows or vertical groups, counting labels, hints, errors, and nested controls. Do not mix them in one toolbar or align them with spacers. Filter fields stack independently; table summaries and pagination occupy separate rows.

Use `agui-tabs` with direct authored `agui-tab` panels. Each panel supplies a unique string `value`, `label`, and optional `disabled` state through attributes or native bindings; the group supports `value`, `label`, `orientation`, `disabled`, and `readonly`. Pair incoming value with `pub-to` for explicit publication. Missing/unavailable selections fall back locally to the first enabled panel without writing shared state. The group uses the native slot processor for panels and keyed Itemize for internal `agui-tab-button` controls. Panels keep their DOM and subscriptions while hidden; mounted components can use native ResizeObserver for size changes on reveal. Do not emit a synthetic global resize or rebuild panel contents when switching.

Tab activation is manual, with roving focus, directional arrows, Home/End, Enter/Space, and independent nested groups. Group tools expose `set_value`/`read_value`; each enabled button exposes `select`. Native component descriptions identify the group ID and tab value for discovery. The panel observer tracks direct additions/removals only; panel state subscriptions notify their owning group. Group teardown disconnects that observer and keyboard listeners. The skill contains the authoring example and keyboard contract.

Use `agui-dialog` for authored modal contents. Boolean `value` synchronizes the internal native `<dialog>`; `open` supplies an initial attribute default. Supply `label` and `close-label`, plus optional `open-label` for a built-in opener; native property bindings use `label`, `closeLabel`, and `openLabel`. The native slot processor preserves mounted children and their bindings. Native focus management, Escape, the close control, and `method="dialog"` forms retain normal browser behavior. Closing changes presentation only, without saving, cancelling, or resetting fields. The dialog does not impose an edit policy on child controls.

The opener, close control, and scoped `open`/`close` tools share boolean publication through `pub-to`; `read_value` reports effective visibility. Incoming assignments and no-ops do not publish. Native close events publish only an actual dismissal, ignoring queued events after incoming closure or reopening. Teardown removes the listener and closes the surface. Keep dialog visibility transient and compose explicit persistence actions separately.

Use plain native `[popover]` elements with the `agui-popover` class and `popovertarget` buttons for non-modal contextual content; no popup component or popup-specific tools are added. Shared styling positions them near native invokers where CSS anchor positioning is available, otherwise using native centered positioning. Without native Popover support, content remains in the document. Viewer snapshots replace active native overlays with inert presentation surfaces, hoisted beyond clipping ancestors; popover toggle events schedule snapshots. Viewers never call modal or popover APIs. Dialog surfaces adapt to viewer dimensions; popup placement is clamped to the viewer viewport.

Use `agui-app` for a viewport-height shell: start/end `agui-sidebar` elements around one `agui-viewport`, and the data toolbar last as a direct child. Place `agui-header floating` and `agui-footer` inside the viewport by default. Direct app-level headers/footers or `slot="header"`/`slot="footer"` regions create fixed shell rows when needed. Existing dashboards compose inside the viewport. Sidebar bodies and the viewport scroll independently; narrow screens stack sidebars. Customize `--agui-app-height` and `--agui-sidebar-width` without replacing the layout. Floating headers report focus spacing to their containing viewport, or the existing dashboard when outside a viewport.

Use `agui-footer` for a consistent compact status row: shared surface, top border, muted small text, padding, and wrapping content with space between items. It processes authored bindings like the header and supplies no application copy.

Sidebar `value` is boolean expanded state, paired with `pub-to` for explicit publication. Without an explicit value, it defaults to collapsed below `64rem` and expanded from `64rem`, following breakpoint changes without publishing edits. The `collapsed` attribute keeps that default closed at every size. Bound values and explicit user/tool toggles override the responsive default and survive resizing. The media listener is removed on destruction. Supply `label`, `expand-label`, and `collapse-label`, or their native property bindings. Its toggle and `set_value`/`toggle` tools share one guarded edit path; `read_value` returns effective visibility. Incoming assignments and no-op requests do not publish. Disabled/read-only applies to toggling; authored fields retain their own policies. Closed panels hide, rather than destroy, their children. The sidebar uses Symbiote's native `slotProcessor` for its default content slot, before normal template processors; no custom projection or binding processor is needed.

Use `agui-icon` with a `name` attribute, a native `$.name` binding, or a `$` object merge. Registration requests its supported Material Symbols from Google Fonts; unavailable fonts leave the glyph hidden. Decorative icons need no text; informative icons take caller-provided accessible names. See the [icon guide](./content/icon/README.md) for supported names, loading, and CSP requirements.

Place one `agui-data-toolbar` last in the dashboard, or directly in `agui-app` when using the shell, with `bind="$: AGUI_TEXT/dataToolbar"` for page-supplied common copy, or bind an application-owned `{ texts: { ... } }` state object. It renders a floating status button and reuses native `popover`/`popovertarget` controls with shared popup styling. It defaults to all accepted `persist` declarations; optional `provider` and space-separated `keys` attributes select a subset. Set `form="FORM_ID"` when outside the form to validate it on Save. It shares a committed baseline across Save, Cancel, Import, and Export, and uses native subscriptions to track drafts. Save requires a real user event, awaits local cache publication, then delivers a bounded reference through feedback. New edits remain dirty. The reserved native `AGUI_SESSION` context supplies each page's own `role`, `connected`, and `userConnected`; viewers get their own status popup with data actions disabled outside the inert mirror, never the user's copied role label.

The popup also provides Description and Metadata buttons. Each opens a read-only `agui-dialog` and fetches the current saved files over the existing WebSocket. Descriptions use `agui-markdown` with component extensions disabled; metadata is formatted JSON rendered as text. Neither view saves data or sends feedback. These requests are unavailable to viewers and while disconnected. Supply the labels, loading/error messages, and `description.*` renderer copy through the toolbar's `texts` dictionary; the standard page copy includes them.

The component exposes scoped native tools `read_submission_status`, `read_saved_data`, and `acknowledge_submission`. Discover their actual names through the regular tools API. Saved reads require an exact retained worker receipt and matching baseline/data revision; path and pagination bound results to 8 KiB. External acknowledgements match commit ID, worker instance, markup revision, and data revision, and never reset dirty state. The same acknowledgement object can arrive through `bind="$.externalResult: APP/result"`. Missing/expired receipts and superseded data require reconciliation; this is not a durable submission history.

Internal `JsonTransfer` accepts one native file input, a getter for selected `persist` targets, a `report` callback for native component state, a caller-owned `texts` dictionary, and an optional JSON-file/manual export target from data-flow metadata. Its `pickImport()`, `importFile(file)`, `exportFile()`, and `dispose()` methods handle browser files without a worker or feedback handler. The toolbar selects a suitable manual export target from worker data-flow metadata. Metadata is loaded on startup and refreshed by Save; it does not authorize writes or reconfigure persistence bindings.

Portable files contain `{ "version": 1, "changes": [{ "provider": "APP", "values": { "records": [] } }] }`. Import requires exactly the selected providers/keys and plain bounded JSON, replaces those draft values through native contexts, and retains unrelated fields. It does not merge records, save a baseline, or send feedback. Export includes unsaved edits and reports download initiation only. Both use a 1 MiB limit. Results carry the selected bindings and an actual file-label endpoint for the toolbar's data-flow state; `initialSource` and private discovery metadata are not rewritten. Callers select an appropriate manual/JSON export destination; no local filesystem path is assumed.

Place the page-wide `agui-header` immediately before `agui-dashboard` under the same application provider. Its content uses the dashboard's maximum width and responsive gutters. A floating header reports its height to the following dashboard for focus scroll spacing.

Use `agui-popover` for floating surfaces with the shared translucent background and backdrop blur. Headers, select pickers, and data toolbars use it by default; message balloons keep a solid background.

Use `agui-message` for transient notifications. Supply `message`, `tone="info|success|warning|error"`, `timeout` in milliseconds (default 5000), and `close-label`, or bind `message`, `tone`, `timeout`, and `closeLabel` through native component state. Tones use the accent, success, warning, and danger theme colors with matching icons and foregrounds. Errors have assertive alert semantics; other tones use polite status announcements. The existing `alert` tone remains supported. A changed nonempty message opens automatically; clearing it dismisses it. Notifications stack above the floating data button, animate, expire, and dismiss independently. The data toolbar shows separate outcomes for local saves, delivery, external writes, transfers, and problems, including mixed results. Its popup retains those separate statuses and suppresses duplicate toasts while open; unchanged successes are not replayed on later failures. Text stays outside the shared message component.

Keep native rendering defaults in the shared base. Layouts process authored children through `processInnerHtml` or the sidebar's native slot processor; controls and feedback components render their own templates.

A component that leaves the page is torn down shortly afterwards and renders again when it returns. List extra template processors in the static `processors` property instead of adding them in a constructor, use the shared `semantics` for element internals, and reset timers, observers, and frame handles in `destroyCallback`.

Set `process-inner-html="false"` on an individual library element to skip parsing its existing children, or `process-inner-html="true"` to enable it. Omission preserves the component's default. This is an initialization option: set it before connecting the element; it does not undo bindings installed by an outer template or disable the component's own template. For layouts inside an Itemize template, disabling this extra parsing pass lets item fields bind locally, while parent handlers still use `^`.

Keep all user-facing copy outside uilib and pass it through host attributes or native bindings, including accessible names, statuses, errors, and fallback messages. Missing text renders empty. Theme toggles are round native buttons with a next-action sun/moon icon and boolean `aria-pressed` for dark mode. They accept `light-label`/`dark-label` attributes or `lightLabel`/`darkLabel` property bindings for the tooltip; plain `label` is the fallback accessible name. Text stays hidden unless `show-label` or boolean `showLabel` is enabled, which uses a regular text button. The shared control base supplies boolean tools, guards, and `pub-to`. Required markers use `required-mark` or `requiredMark`. Data toolbar `texts` is a string dictionary; its keys and standard page copy live in `src/page/client/page-text.js`, with no component defaults or per-component JSON parsing.

Use host attributes for primitive defaults, native `bind="$.label: APP/nameLabel"` assignments for dynamic state properties, and `bind="$: APP/componentState"` for objects. Components own local state by default. Share application data through one common provider when needed; do not add a provider or JSON parser for every field. Use explicit native bindings to pass shared application data into local component properties; `ctx` does not change their storage scope.

Declare state in `init$` and use native `$`, `add$()`, and `sub()` directly. Assigning an object to `$` merges supplied keys, adds missing keys, and preserves omitted fields and the existing proxy, including before connection. Nested objects are replaced by reference; every supplied key notifies, even unchanged primitives. Do not add state adapters, scope resolvers, subscription wrappers, property proxies, or separate default models. Native `sub()` owns subscription cleanup; native `sym-context` owns shared application state and its replacement lifecycle.

Controls own their native inputs in their templates. Configure them through host attributes and native bindings, without light DOM slots or a slot processor. Bound local properties take precedence over attribute defaults. Property bindings are incoming assignments; user edits update local control state and emit events. Add `pub-to="APP/name"` to explicitly publish changed values through the native `$` proxy to an existing context property. This is shared by fields, textareas, selects, checkboxes, radios, and toggles, including tool-driven edits. Pair it with `bind="$.value: APP/name"` for synchronization in both directions without handlers. Initialization and incoming assignments do not publish; disabled/read-only controls remain protected. The target attribute is read on each edit, so normal attribute bindings can change or remove it.

`Toggle` extends the common `Control` base for boolean values and a shared switch template. Specializations inherit its template, attributes, tools, and native input handling. `ThemeToggle` extends `Control` and explicitly reads and writes native shared `*theme`. Set its `ctx` to the application context; its native subscription applies that context's `theme` to `document.body.dataset.theme`. The document body owns the page background and color scheme; dashboards inherit them. No dashboard theme binding or session script is needed. The generic theme controls only apply and publish choices. In AGUI, page-owned subclasses save trusted user activations when `theme` is declared with `persist` on that provider; bind `$: AGUI_TEXT/themeToggle` for saving-error notifications. Otherwise the choice stays transient. Bindings, system changes, and tools do not save automatically. It follows the system preference until an explicit light/dark theme is selected. Native subscriptions track shared changes, and the media listener is removed on destruction.

Keep templates beside their component logic and collect them in `templates.js`. Tag HTML template literals with `html` imported from `@symbiotejs/symbiote/core/html.js`; JSDA's template minifier processes tagged literals, while `/* html */` comments alone do not enable minification. This standalone helper keeps the aggregate safe to import on the server, which includes template classes in Tailwind compilation. Export JavaScript-selected utility classes through `UILIB_STATE_CLASSES` from their authoritative component constants so all style compilers include them. Keep component-specific styles in colocated `styles.js` files and assign them through native `rootStyles`. Use the `css` helper with browser-valid CSS in the `components` layer; `@apply` is not processed in adopted stylesheets. Shared tokens stay in `uilib/tokens.css`. Common native control styles live in `shared/native-controls.css` and use the Tailwind pipeline. Describe each control's own states directly, without component ancestors or `:where()` selectors. Complete utilities on session markup can override component defaults. Shared viewers receive adopted root styles as inert snapshot CSS.

Selects use a padded decorative chevron driven by native `:open`, with rotation disabled for reduced motion. Use `appearance: base-select` where supported for a web-rendered picker; the native picker is the fallback and may pause animations while open. Do not add JavaScript trackers for dropdown state.

Shared scrollbars use `--agui-scrollbar-idle-opacity` (5%) and `--agui-scrollbar-active-opacity` (65%). Hovering the scrollbar track or scrolling increases thumb visibility; hovering the content does not. Delegated pointer tracking uses native gutter bounds, with a 10px edge hit area for overlay scrollbars. Scroll activity clears after 900 ms idle. The registered opacity property transitions only on elements whose scrollbar was used (`data-agui-scrollbar`), except with reduced motion: a transition on every element would delay the removal of Itemize rows; browsers without property registration switch immediately. Shared passive listeners handle each document, including viewer frames. Keep native high-contrast and touch behavior, and avoid transitioning `scrollbar-color` directly because WebKit can flicker.

`agui-nav` items may supply a `src` string alongside `value`, `label`, and `icon`. The effective selection exposes `sectionSrc`; publish it with `pub-map` and bind it to a `sym-import`'s `@src` for declarative section loading. Missing or disabled selections expose an empty source. The navigation itself does not fetch content.

For native routing, bind `$.routes: ROUTER/routes; $.value: ROUTER/route; onchange: [navigate]ROUTER`. The optional `routes` input derives navigation items from the router's map, using route keys as values and `title`, `icon`, `disabled`, and `src` as metadata; error routes are excluded. It takes precedence over `items`. Selection reflects the host's `value` attribute and emits a bubbling native `change` event for the action binding. Bind a single `sym-import` to `@src: ROUTER/+src`; `sym-router` handles direct links and Back/Forward. Use `action-data` when navigation must retain explicit URL parameters.

Use [`agui-connector`](../src/page/client/controls/connector/README.md) for headless, explicit local backend actions with bound input, `pub-to` results, pending/uncertain status, and receipt recovery. It composes existing controls and performs no cache/feedback submission. Backend source review and access management stay in the local manager and connector CLI.

Use the component reference and examples in the [skill topics](../skills/agui/SKILL.md#topics) for authoring. The packaged `src/page/gallery.html` is the HTML-only manual review fixture. Its sidebar selector owns global navigation, viewport tabs switch related data views, and sidebar filters and Markdown inputs stay beside the scrolling content. The end sidebar contains brief shared-contact identification and actions; notes and editing open in dialogs. Sidebars use their responsive defaults, and the header stays sticky inside the viewport.

One `sym-import` loads the selected viewport section from `gallery.assets/sections/`, binding its `src` to `ROUTER/+src`. The external context's router map drives `sym-router` and `agui-nav` from one source; native query routes support direct links and Back/Forward. Shared context values restore bound controls when returning to a section; unbound local DOM state is replaced. Shared data, sidebars, dialogs, header, and footer remain in `gallery.html`. Loading and request failures use native import state. `sections.css` supplies the imported chunks' Tailwind utilities; regenerate it with `npm run gallery:styles` after changing their utility classes.

`GALLERY` loads grouped defaults from `gallery.assets/context.json` through `src`. Native object bindings initialize the named navigation, layout, control, data-view, media, feedback, contact, and asset contexts before mounting the app. `APP` retains only the six persisted fields inline, as required by AGUI's Save contract. The external JSON excludes those fields so loading configuration cannot overwrite restored records or appearance preferences.

Publish all files from `gallery.assets/` alongside the gallery definition before opening it, preserving their relative paths. `agui.png` is an unmodified copy of the original project image used in the root README; `documents/brief.md` demonstrates relative media, and `documents/panel.html` demonstrates a reusable HTML fragment. Use `assets add` for each file, or copy the directory to `<ID>.assets/` in a project library. See [local assets](../docs/assets.md) for publication and sharing rules.

Use grayscale surfaces with color reserved for accents and alerts. Inputs are recessed, default buttons use a solid contrasting fill, and panels have a soft border and shadow. Text inputs, selects, and buttons share `--agui-control-height` for height and minimum width. Checkbox/radio inputs occupy that same height around their smaller native indicators, including without a wrapping label. Toggle labels provide the shared control height around tracks sized by `--agui-toggle-height`. Textareas retain multiline sizing. Compact density reduces spacing without shrinking control targets.
