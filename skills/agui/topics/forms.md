# Forms, buttons, and status

## Components

- `agui-button`: native button with forwarded attributes and shared loading presentation. Use boolean `loading` or `$.loading` to replace icons with the preloader and block activation. Use native `<button>` elements with `[toggle]` / `[set]` event bindings for state actions; both reuse the shared button styles. See the [button example](#button-example).
- `agui-field`: renders its own native input and supplies a visible label, required marker, hints, errors, context synchronization, and tools. Set `type` to text (default), search, email, url, tel, number, date, checkbox, or radio; use `type="textarea"` for multiline text. Put native attributes such as `name`, `placeholder`, `autocomplete`, `min`, `max`, `step`, `minlength`, `maxlength`, `pattern`, `rows`, and `cols` on the field. Attribute changes propagate to the internal control; recreate the field to switch between input and textarea. Checkboxes accept `bind="$.indeterminate: APP/mixed"` for a mixed indicator independent of their boolean value. Do not supply child inputs, light DOM slots, or a slot processor. Use `agui-select` for options.
- `agui-select`: native single-select driven by an `options` property binding; provide `name` on the component. Each option is `{ "value": "new", "label": "New", "disabled": false }`; value/label are strings, disabled is optional. Use `placeholder` for a clear/empty option; reserve the empty value for it. No HTML option generation or modules are needed.
- `agui-toggle`: reusable boolean control with a native checkbox styled as a 24px-high on/off switch inside a standard 40px-high clickable label. Use `label`, `name`, `checked`, `disabled`, `readonly`, `hint`, and `error` attributes or the same native `$.value` and `$` merge bindings as fields. Values are booleans, with local state and the usual control tools/change action. Example: `<agui-toggle label="Notifications" name="notifications" checked></agui-toggle>`.
- `agui-preloader`: native indeterminate progress indicator with three animated dots by default (`variant="dots"`). Set `variant="ring"` for the rotating ring; native `bind="@variant: APP/loadingVariant"` can change it dynamically. Supply an accessible name through `label`, `$.label`, a `$` merge object with `label`, or standard `aria-label`/`aria-labelledby` attributes. Control visibility with native `hidden`, for example `<agui-preloader label="Loading results" bind="hidden: !APP/loading"></agui-preloader>`. It inherits text color; use Tailwind color and size utilities, or `--agui-preloader-size` (default `1.5rem`) and `--agui-preloader-thickness` (ring only, default `2px`). Motion slows under reduced-motion preferences. It does not publish state or expose actions. Use `aria-hidden="true"` when a parent control already supplies the accessible loading status.
- `agui-state`: attribute/property `status` is `ready` (hidden), `loading`, `empty`, or `error`; `message` supplies the visible text, with no built-in fallback. Loading includes the shared preloader. A nonempty `retryLabel` shows a Retry action only in error state. Retry emits intent; it does not perform or confirm an external operation.
- `agui-message`: transient notification with `tone="info|success|warning|error"`, using the corresponding theme color, readable foreground, and status icon. Errors use alert semantics; other tones use polite status announcements. The existing `alert` tone remains supported. Supply `message`, `timeout` in milliseconds (default 5000), and `close-label` for its dismiss action. Use attributes, `bind="$.message: APP/notification"`, or `bind="$: APP/notificationState"` with `message`, `tone`, `timeout`, and `closeLabel`. Changing a nonempty message opens it; clearing it dismisses it. Messages animate, expire, stack, and dismiss independently. Keep different outcomes in separate messages instead of combining success, warnings, and failures under one tone. The data toolbar already separates its outcomes; no custom notification handlers are needed.

Use `agui-steps` for process-stage feedback: bind ordered `$.items` (`{ value, label }`), the current stage ID in `$.value`, and optional boolean `$.complete`. Earlier steps show completed check marks; the current step has `aria-current="step"`; later steps stay pending. Supply an accessible `label` and caller-owned `texts` for current/completed/pending status and validation. It is read-only, with no navigation, auto-advance, or saving; control the provider with existing components. See the [steps contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/feedback/steps/README.md).

## Button example

```html
<sym-context ctx="UI">
  <script type="application/json">{"showModal":false,"currentSection":"overview"}</script>
  <button type="button"  bind="onclick: [toggle]UI/showModal">Toggle modal</button>
  <button type="button"  value="true" bind="onclick: [set]UI/showModal">Open modal</button>
  <button type="button"  value="false" bind="onclick: [set]UI/showModal">Close</button>
  <button type="button"  value="settings" bind="onclick: [set]UI/currentSection">Settings</button>
  <agui-dialog label="Settings" close-label="Close" pub-to="UI/showModal" bind="$.value: UI/showModal">
    <p>Application settings</p>
  </agui-dialog>
</sym-context>
```

Set `type="button"` on native state-action buttons and `type="submit"` for form submission. HTML-app owns action validation, typed values, and event tools; incoming bindings do not activate actions.

Use `agui-button` when loading presentation or native attribute forwarding is needed. Its type defaults to `button`; boolean `loading` or `$.loading` replaces icons with the shared preloader, retains the label, sets `aria-busy`, and blocks handlers and form/popover activation. The application owns completion. Supplied IDs identify the inner native button; discover the wrapper's `activate` tool by that ID. See the [button contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/controls/button/README.md).

## Control tools and events

Field, select, and toggle descriptors expose `set_value` with `{ "value": "..." }` (boolean for checkboxes and toggles), `clear_value`, and `read_value`. Discover exact names using CLI `tools`; responses contain just the value and change flag. Disabled/read-only controls reject changes. Repeating an already applied value emits no extra change event. `agui-state` exposes `retry` only when its Retry control is available.

Meaningful interactions emit `agui:action` with `{ "widgetId": "...", "context": "...", "action": "change", "value": "..." }` or action `retry`. Give interactive components IDs. Values longer than 2048 characters are represented by `valueLength` in the event; use `read_value` or provider state for the actual value. Events are notifications, not storage. State resets on sync/replacement/restart follow ordinary AGUI semantics; components do not save to a database automatically.
