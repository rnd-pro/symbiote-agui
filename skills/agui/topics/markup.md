# Markup and handlers

## Foundation

AGUI already loads the UI library and Symbiote HTML-app; do not add a second bootstrap or foundation runtime to generated markup. For an external project, use the [standalone library guide](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/README.md) to choose source imports or prepared browser/CDN modules and optional page styling. Prepared components need no Tailwind script. AGUI's data toolbar, connectors, feedback, and session persistence remain host features; standalone theme changes are transient unless the consumer supplies storage.

The default page bundle includes Symbiote HTML-app and AGUI visual components. Use `sym-component`, `sym-context`, `sym-collection`, `sym-conditional`, `sym-import`, and `sym-router` for application behavior; compose styled AGUI controls and widgets around them without additional imports or initialization. Prefer declarative HTML-app actions before writing modules. Read the [HTML-app API](https://github.com/symbiotejs/symbiote.js/blob/main/html-app/README.md) for state, actions, collections, templates, sources, imports, storage, and routing contracts.

Library elements accept `process-inner-html="false"` or `"true"` before initialization to disable or enable parsing of their existing children; omission keeps the component default. This does not disable their own templates or undo bindings created by an outer template. Disable it on nested layouts when the surrounding template should own their content bindings. Layouts such as `agui-header` and `agui-panel` already process authored markup; reuse that owner instead of adding `sym-component` solely for bindings or Itemize.

- `sym-import`: native trusted HTML composition: `<sym-import src="./_assets/fragments/details.html"></sym-import>`. Bind `@src` to replace sources; `pub-map` can publish `+loading`, `+loadError`, and `+loadErrorMessage`. The response must be HTML; stale loads are cancelled and failed replacements retain prior content. Relative fragment URLs resolve from the fragment URL. Keep persisted owners and compiled utilities in the main saved definition. Imports reject executable scripts, inline event attributes, and unsafe URLs; bindings and registered components still execute trusted application behavior. Use Markdown with extensions disabled for untrusted documents.

## Fragments and modules

Design generated interfaces as practical utilities focused on the user's task. Keep relevant data and actions easy to reach, with concise labels and only the headings or explanations needed to use them. Avoid slogans, promotional copy, hero sections, and excessive subheadings unless the user explicitly requests that style or content.

When writing or reviewing Symbiote components, consult the [code examples](https://raw.githubusercontent.com/symbiotejs/symbiote.js/refs/heads/main/docs/examples.md) and [common mistakes](https://raw.githubusercontent.com/symbiotejs/symbiote.js/refs/heads/main/docs/common-mistakes.md) guides.

Pass a UTF-8 HTML fragment through `--file`, limited to 1 MiB. The CLI also supports stdin. An empty fragment clears content. Each insertion replaces the generated content and resets its state and handlers. For small state changes, use `update` instead.

Use standard HTML and complete Tailwind class names, including responsive and arbitrary-value utilities. Classes are compiled from markup, including nested templates; classes added later by JavaScript are not collected. Wait separately for external images or asynchronous widgets when necessary.

Use `<sym-component>` for inline RAT markup. One direct child `<script type="application/json">` initializes an object with plain state keys. Use `{{prop}}` for text and `bind="onclick: handler"` for events.

Ordinary inserted executable scripts remain inert. Opt into inline handler modules using `<script type="module" data-agui>`. Place modules outside templates. Module-scope code runs before mounting for class registration; its default export receives `(root, { emit, submitFeedback })` after mounting and may return a cleanup function for timers or global listeners. See a [form that submits](./feedback.md#form-that-submits). Modules execute from Blob URLs. Use fully resolved imports such as `await import(new URL('/client/index.js', location.href).href)`; root-relative imports alone cannot resolve against Blob URLs. That entry exports `SymComponent`, `SymContext`, Symbiote's APIs, `emit`, and `submitFeedback`.

## Interactive example

Save this fragment as `counter.html`:

```html
<sym-component id="counter">
  <script type="application/json">{"count":0,"increment":null}</script>
  <agui-panel process-inner-html="false">
    <button type="button" bind="onclick: increment">Count: {{count}}</button>
  </agui-panel>
</sym-component>
<script type="module" data-agui>
export default (root, { emit }) => {
  let counter = root.querySelector('#counter');
  counter.set$({
    increment: () => {
      counter.$.count += 1;
      emit('count', { count: counter.$.count });
    },
  });
};
</script>
```

After starting `demo`, insert the file. Clicking increments the count and sends a `count` event:

```sh
npx symbiote-agui insert demo --file ./counter.html
npx symbiote-agui events demo
```

To update the count, save this command as `state.json`:

```json
{ "selector": "#counter", "values": { "count": 10 } }
```

```sh
npx symbiote-agui update demo --file ./state.json
```

## Lists

A `{{key}}` token takes exactly one state key: no spaces, dots, conditions, loops, or calculations. Repeat items with `itemize`. Its value is the key of an array of objects, and its child `<template>` renders one item, where `{{title}}` is a field of that item. A handler of the surrounding component needs the `^` prefix there.

Declare every key and handler that the markup binds in the component's JSON, with `null` for handlers. Values set for undeclared keys can be ignored.

`bind="value: title"` only displays a value. To receive what the user types, write `bind="value: title; oninput: [pub-to]title"` on a native field, or add `pub-to="^title"` to `agui-field`. The `^` is required.

`agui-panel`, `agui-toolbar`, and the other layouts take over the bindings inside them. Add `process-inner-html="false"` to each layout between the component and its bindings.

Write a dollar sign before a token as `&#36;{{price}}`. If you send the markup from JavaScript code, `${` inside a template literal is evaluated and breaks the call.

To filter, sort, or total a list, keep all records in one key. Let a handler calculate the visible array and the total, and publish both with `set$`:

```html
<sym-component id="stock">
  <script type="application/json">{"records":[{"name":"Bolts","amount":12},{"name":"Nuts","amount":0}],"visible":[],"total":0,"showAll":null,"showMissing":null}</script>
  <agui-button bind="onclick: showAll">All</agui-button>
  <agui-button bind="onclick: showMissing">Missing</agui-button>
  <ul itemize="visible"><template><li>{{name}}: {{amount}}</li></template></ul>
  <p>Shown: {{total}}</p>
</sym-component>
<script type="module" data-agui>
export default (root) => {
  let stock = root.querySelector('#stock');
  let show = (visible) => stock.set$({ visible, total: visible.length });
  stock.set$({
    showAll: () => show(stock.$.records),
    showMissing: () => show(stock.$.records.filter((record) => !record.amount)),
  });
  show(stock.$.records);
};
</script>
```

For records that the user edits, use [collections](./collections.md#repeating-items-with-itemize). For sorting, filters, and selection without a module, use `agui-table` and `agui-filter` from the [tables topic](./tables.md).

## Warnings

`show` and `insert` return `warnings` when the markup contains scripts that never run, attributes of other frameworks, or tokens that show no value, layouts that take over bindings, undeclared keys, or fields that do not return the user's input. The interface is published but does not work yet, so `show` reports an error. Fix every warning and publish again before you report success.

## Reusable features with use-template

Attach `use-template="#contact-feature"` to `sym-context` or another Symbiote owner that enables `allowCustomTemplate`. The owner supplies state and behavior; the template supplies reusable presentation, including complete layouts and nested controls. Each instance renders its own copy. `sym-context`, `sym-component`, and declared HTML-app components enable this native feature. Custom classes opt in with `allowCustomTemplate = true`.

Define the template and its instances in the same insertion. Supply instance data through a direct JSON script or a native `$` object binding. Inside nested components, use pop-up `^property` bindings and `pub-to="^property"` to read and edit the nearest owning ancestor. Avoid hardcoded named contexts in a reusable template when instances should stay independent:

```html
<template id="contact-feature">
  <agui-panel class="grid gap-4">
    <h3>{{^featureTitle}}</h3>
    <agui-field label="Contact name" name="contact_name"
      pub-to="^contactName" bind="$.value: ^contactName"></agui-field>
    <sym-component>Draft contact: {{^contactName}}</sym-component>
  </agui-panel>
</template>

<sym-context ctx="CONTACTS">
  <script type="application/json">
    {
      "design":{"featureTitle":"Design contact","contactName":"Avery"},
      "engineering":{"featureTitle":"Engineering contact","contactName":"Morgan"}
    }
  </script>
  <sym-context use-template="#contact-feature"
    pub-to="CONTACTS/design" bind="$: CONTACTS/design"></sym-context>
  <sym-context use-template="#contact-feature"
    pub-to="CONTACTS/engineering" bind="$: CONTACTS/engineering"></sym-context>
</sym-context>
```

Editing either instance updates its preview and publishes the corresponding contact object to `CONTACTS`. The provider becomes a reusable feature owner without a new class, registration, event handler, or session module; the layout and controls retain their existing behavior. Keep repeated template markup free of fixed DOM IDs, or supply unique IDs through native bindings. To save these contacts, add `persist="design engineering"` to the application provider; feature instances need no persistence declarations.

Create reusable tags with native `<sym-component reg="contact-feature" use-template="#contact-feature"></sym-component>`, then use `<contact-feature>`. A declaration can instead contain a direct `<template>`. Definitions are static for the page lifetime; conflicting declarations fail explicitly. For custom JavaScript behavior, register a native subclass through `YourComponent.reg('your-component')`.
