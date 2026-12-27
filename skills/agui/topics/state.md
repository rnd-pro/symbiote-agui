# State, bindings, and events

## Attributes and bindings

Never hardcode user-facing copy in uilib components. Supply labels, accessible names, hints, statuses, errors, and required markers through attributes or native bindings; keep shared application copy outside uilib. The page supplies common data-toolbar copy through native `AGUI_TEXT/dataToolbar`: use `bind="$: AGUI_TEXT/dataToolbar"`, or bind an application-owned `{ texts: { ... } }` state object for custom wording. Missing text keys render empty.

Use attributes for primitive values. A field needs no provider or JSON script:

```html
<agui-field label="Name" value="Alex" name="name" required required-mark="*"></agui-field>
<agui-field label="Unavailable" value="Saved record" name="disabled_value" disabled></agui-field>
<agui-field label="Connected" type="checkbox" checked name="connected"></agui-field>
<agui-state status="empty" message="No contacts yet."></agui-state>
```

Each primitive owns its local value by default, so sibling fields remain independent. Set `label`, `hint`, `error`, `disabled`, `readonly`, and `required` directly on the host. Text input, textarea, date, number, radio, and select values are strings; checkbox values are booleans and use `checked` for an attribute default. Boolean attributes use presence/absence. Always provide an accessible label.

For dynamic data, use standard Symbiote `bind` assignments through the native `$` state proxy, for example `bind="$.label: *nameLabel"`. For an object, use `bind="$: APP/componentState"`; Symbiote natively merges the supplied fields, adds missing keys, and preserves omitted fields and the existing state proxy. Do not add a JSON parser, provider, or initialization script per primitive. One common provider may hold shared task records, option arrays, and state objects:

```html
<sym-context id="app-data" ctx="APP">
  <script type="application/json">
    {"nameLabel":"Contact name","statusOptions":[{"value":"new","label":"New"}],"componentState":{"label":"Email","value":"alex@example.com","readonly":true}}
  </script>
  <agui-field bind="$.label: *nameLabel" value="Alex" name="name"></agui-field>
  <agui-select label="Status" value="new" name="status" bind="$.options: *statusOptions"></agui-select>
  <agui-field type="email" name="email" bind="$: APP/componentState"></agui-field>
</sym-context>
```

Control state properties are `value`, `label`, `hint`, `error`, `disabled`, `readonly`, `required`, and `requiredMark` (`required-mark` attribute). Selects also expose `options` and `placeholder`; state presentation exposes `status`, `message`, and `retryLabel`. Merge objects use flat native Symbiote keys, including native scope prefixes when needed. The native `$` setter also accepts assignments before connection; no component adapter or initialization handler is needed. Merges replace nested objects by reference and notify every supplied key, including unchanged primitives. Read reactive state through the existing `$` proxy. Supplied properties take precedence over attribute defaults. Native configuration such as `name`, `type`, `autocomplete`, and constraints stays on host attributes, which can also use standard bindings such as `bind="@placeholder: APP/searchHint"`.

Bindings use normal Symbiote scope: `*property` reads the owning component's named context, `APP/property` names the context explicitly, and `^property` uses pop-up lookup. Use explicit names across nested component boundaries. Property bindings pass data into a primitive; they do not create automatic two-way binding to the source. User input updates the control's own value and emits its normal events and `agui:action` notification.

Add `pub-to="CTX/prop"` to any value control to publish edits directly to an existing context property. This works for fields (including textarea, checkbox, and radio), selects, toggles, and theme toggles. Text/select/radio values are strings; checkbox/toggle values are booleans. User input and value-changing `set_value`/`clear_value` calls publish through Symbiote's native `$` proxy. Initialization, incoming bindings, `$` merges, and CLI state assignments do not publish through `pub-to`. Disabled and read-only controls cannot publish edits. Declare the target in your common provider; no context parser or event handler is needed. Pair incoming and outgoing bindings when both directions are needed:

```html
<agui-field label="Name" name="name" pub-to="APP/name" bind="$.value: APP/name"></agui-field>
<agui-select label="Status" name="status" pub-to="APP/status" bind="$.options: APP/statusOptions; $.value: APP/status"></agui-select>
<agui-toggle label="Notifications" name="notifications" pub-to="APP/notifications" bind="$.value: APP/notifications"></agui-toggle>
```

Component state is local, including on elements with `ctx`. The native `ctx`/CSS context name only selects a namespace for explicit `*property` bindings; it does not turn local properties into shared ones. Feed application state into controls with bindings such as `bind="$.value: APP/status"`. Several controls can receive the same application value; opt into publishing edits with `pub-to` to synchronize them without handlers. The theme toggle explicitly uses shared `*theme` and applies it to the document body.

Inside components, declare defaults in native `init$` and use `$`, `add$()`, and `sub()` directly. Do not add wrappers for context selection, property initialization, subscriptions, or lifecycle cleanup.

Update common application data through CLI `update`, for example `{ "selector": "#app-data", "values": { "nameLabel": "Customer name" } }`; ordinary bindings propagate the change. For a local primitive, target its ID and public property, such as `{ "selector": "#name-control", "values": { "value": "Ada" } }`. Use `add$` for new properties. Native input interactions remain local and require no agent round trip.

## Outgoing property mappings

Use `pub-map="CTX/first: first; CTX/second: second"` on a library component or provider to mirror several local properties into context state without handlers. Each entry is `target: source`; sources must be declared local state keys, including declared computed keys such as `+summary`, rather than expressions or nested-object paths. Targets use native context keys; declare the destination context before publication. Duplicate targets and unknown sources are rejected.

Unlike edit-only `pub-to`, `pub-map` publishes initial defined values and subsequent state changes, including incoming assignments and derived outputs. Synchronous changes are coalesced in a microtask; equal references/values are skipped with `Object.is`. Replace objects and arrays when their contents change so mapped consumers are notified. `undefined` is skipped and `null` can clear a value. Changing or removing the attribute replaces its subscriptions; disconnecting cleans them up. These are state bindings, not Save actions or external synchronization. Use the existing edit guards and explicit persistence workflow for those operations.

For navigation, map `section`, `sectionName`, and `sectionIcon` to a provider, then bind the viewport header directly to those values. No menu-state script or repeated header Itemize template is needed; see the [app layout example](./layout.md#app-layout-example).

## State, events, and contexts

`update` reads JSON `{ "selector": "#counter", "values": { "count": 10 } }` from file or stdin. It selects components inside the content root and calls native Symbiote `set$()`. To add fields, use `"method":"add$"`; set `"rewrite":true` to overwrite existing fields too. State input has the same 1 MiB limit as markup. Functions belong in modules, not JSON state input.

Inside modules, use Symbiote's native `$`, `set$()`, `add$()`, and `sub()` APIs. Access scoped properties through the `$` proxy, such as `element.$['map/lat']` or `consumer.$['*lat']`; bulk `set$()` updates local keys. Avoid implementing replacement state APIs.

`emit(name, data)` sends a named JSON event, limited to 16 KiB. It returns `false` while disconnected and does not buffer in the page. `events` returns and clears the worker's most recent 100 events, with IDs, names, data, and timestamps; `dropped` reports overflow. The MCP tool `read_events` takes a cursor and leaves the events in place. Ordinary events are independent of feedback: they do not wake the agent or prove delivery or storage. Use them for notifications and the unsupported-harness fallback. This is a temporary queue, not a durable event log.

`sym-context` owns local state; with `ctx="APP"`, local fields and `APP/property` use the same native context. Declare one owner before sibling consumers. Use `^property` from descendants, `*property` with a matching `ctx`, or explicit named references. A direct `application/json` script supplies defaults. Native named owners are released when removed; do not register parallel stores.

Use `src="./_assets/data.json"` or `bind="@src: APP/dataUrl"` for JSON defaults. Incoming `$` fields, edits, and pending drafts take precedence over fetched defaults; untouched inline defaults can be replaced by a successful load. Native `+loading`, `+loadError`, and `+loadErrorMessage` report request state. Explicit `[load]APP` controls can deliberately replace data with `action-overwrite`; a normal source load protects edits. HTML-app applies bounded requests, normal CORS, same-origin credentials, and data-key validation. Loading does not commit AGUI data, deliver feedback, or write to the source.

Pair `bind="$: APP/contact"` with `pub-to="APP/contact"` to merge an object into a feature owner and publish edits back as fresh objects. Incoming merges do not echo; omitted fields remain under native shallow-merge semantics. The owner publishes its data fields, so keep feature-local application state in another owner if it must stay outside that object. Persist the source object on the application owner when it belongs in AGUI Save/Cancel.

HTML-app actions work on native controls inside any HTML-app or AGUI owner: `[toggle]`, `[set]`, debounced `[pub-to-200]`, record actions, load/sync, and routing. `sym-collection data="APP/records"` supplies native Itemize and immutable record edits; use `agui-list` when you need AGUI selection and filter presentation. Optional HTML-app browser `[persist]`/`[restore]` storage is separate from AGUI's worker-backed Save/Cancel; use the task's documented persistence contract rather than adding a second save destination.
