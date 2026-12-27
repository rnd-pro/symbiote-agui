# Tabs, dialogs, and conditional content

## Components

- `agui-tabs`: authored tab control with string active `value`, optional `pub-to`, caller-owned `label` for the tablist, and `orientation="horizontal"` (default) or `vertical`. Use direct `agui-tab` children with unique nonempty string `value` keys and caller-owned `label` text; labels, keys, and disabled state can use native property or `$` merge bindings. A disabled tab is unavailable for selection. Group `disabled`/`readonly` prevents switching without changing child fields' own edit policies. Panels stay mounted while hidden, preserving drafts and nested tab state. A missing, unknown, or disabled requested value displays the first enabled tab without publishing a correction; no enabled tabs means no visible panel and an effective value of `""`.
- `sym-conditional`: native conditional content with `when`, optional typed `is`, and `behavior="show|hide|dom-add|dom-remove"`. Use ordinary authored children or native `use-template`; use `@when`, `@is`, and `@behavior` for dynamic configuration. Show/hide retains drafts; DOM modes recreate children. Keep durable state outside the branch.
- `agui-dialog`: native modal with preserved authored contents and boolean `value` for visibility. Supply `label` and `close-label`; optional `open-label` adds a built-in opener. Native property bindings use `$.label`, `$.closeLabel`, and `$.openLabel`. The `open` attribute supplies an initially open default when no value is bound. Pair the value binding with `pub-to` for shared visibility. Closing never saves or discards fields; child controls keep their own edit policies. See the [dialog and popup example](#dialogs-and-popups-example).

## Conditional content example

Use context values as conditions rather than adding visibility handlers. These examples assume the application provides the referenced context keys.

```html
<sym-conditional when="APP/showHello" is="true">Hello!</sym-conditional>
<sym-conditional when="APP/currentTab" is="settings">Settings...</sym-conditional>
<sym-conditional when="APP/loading" is="true" behavior="hide">Ready content...</sym-conditional>
<sym-conditional when="ROUTER/currentRoute" is="dashboard" behavior="dom-add"><agui-panel>Dashboard...</agui-panel></sym-conditional>
<sym-conditional when="APP/loading" is="true" behavior="dom-remove"><agui-panel>Mounted when ready...</agui-panel></sym-conditional>
```

`show` displays matching content; `hide` conceals matching content. `dom-add` mounts matching content; `dom-remove` removes matching content. Nonmatches reverse these states. Show/hide preserve local drafts; DOM behaviors recreate descendants and their tools after removal, so bind durable values to an outside provider. Missing sources stay unmatched. Boolean comparison is strict: string `"true"` does not match boolean `true`. Content uses native named or `^` bindings. See [HTML-app conditions](https://github.com/symbiotejs/symbiote.js/blob/main/html-app/README.md#conditional-content).

## Tabs example

```html
<sym-context ctx="VIEWS">
  <script type="application/json">{"active":"overview","notes":""}</script>
  <agui-tabs id="task-views" label="Task views" pub-to="VIEWS/active" bind="$.value: VIEWS/active">
    <agui-tab value="overview" label="Overview"><p>Task overview</p></agui-tab>
    <agui-tab value="notes" label="Notes">
      <agui-field label="Notes" type="textarea" pub-to="VIEWS/notes" bind="$.value: VIEWS/notes"></agui-field>
    </agui-tab>
    <agui-tab value="history" label="History" disabled><p>Unavailable view</p></agui-tab>
  </agui-tabs>
</sym-context>
```

Arrow keys move focus without switching: Left/Right for horizontal tabs, Up/Down for vertical tabs, with horizontal direction matching RTL. Enter/Space activates the focused tab; Home/End focuses the first/last enabled tab. Leaving the tablist restores the active tab as its entry point. Incoming state changes never publish user actions. Visibility changes use native `hidden`; there is no routing, remounting, or synthetic window resize.

Discover the group's `set_value` and `read_value` tools by `ownerName="agui-tabs"`; component context includes the authored group ID and label. Each enabled tab has a scoped `select` tool under `agui-tab-button`, with group ID, tab value, and label in its component context. Use discovered names and refresh discovery after labels or availability change. Group reads return the effective active value, including fallback; selection responses contain only `value` and `changed`. Keep tab choice transient unless the task explicitly requires persistence.

## Dialogs and popups example

```html
<sym-context ctx="EDITOR">
  <script type="application/json">{"open":false,"name":"Morgan"}</script>
  <agui-dialog id="contact-editor" label="Edit contact" open-label="Open editor" close-label="Close editor"
    pub-to="EDITOR/open" bind="$.value: EDITOR/open">
    <agui-field label="Name" pub-to="EDITOR/name" bind="$.value: EDITOR/name"></agui-field>
    <form method="dialog"><button type="submit">Done</button></form>
  </agui-dialog>
  <button type="button" popovertarget="contact-help">About contacts</button>
  <div id="contact-help" popover class="agui-popover" aria-label="Contact help">
    <p>Keep contact details up to date.</p>
    <button type="button" popovertarget="contact-help" popovertargetaction="hide">Close help</button>
  </div>
</sym-context>
```

Dialog buttons, Escape dismissal, and `method="dialog"` forms publish the open state once. Incoming assignments and repeated actions do not publish. Native modal behavior handles focus, background inertness, and focus restoration; do not add a focus trap or block dismissal to force saving. Keep open state transient. Record edits remain drafts after closing; declare record keys in `persist` and use the common data toolbar for explicit Save/Cancel actions. `Done` above only closes the editor.

Discover scoped `open`, `close`, and `read_value` tools by `ownerName="agui-dialog"` and the authored ID in component context. Responses contain only `value` and, for mutations, `changed`. Popups use native `popover`/`popovertarget`, including light dismissal; `agui-popover` is a styling utility, not a registered component or a popup tool owner. No imports or handlers are required. Open dialogs and popups appear as inert presentation in viewer snapshots.
