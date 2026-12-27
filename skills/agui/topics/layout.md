# Layout

Before generating a new app shell, follow the [starter template workflow](./templates.md#starter-templates) after checking for a reusable task interface.

## Components

- `agui-app`: viewport-height application shell. Direct children are one start sidebar, one `agui-viewport`, and an optional end sidebar. By default, place `agui-header` and optional `agui-footer` inside the viewport. Direct app-level headers/footers or `slot="header"`/`slot="footer"` regions are also supported when fixed rows outside the scroll regions are needed. Place the single `agui-data-toolbar` last as a direct child of the app so its reserved row keeps all scroll areas clear of the floating bar. Sidebars flank the viewport from 64rem upward and stack above/below it on narrower screens. Use `--agui-app-height` to embed a shorter shell; the default is `100dvh`.
- `agui-sidebar`: independently scrolling authored content with a built-in expand/collapse button. `side="start"` is the default; use `side="end"` for the other side. Without an explicit value, it defaults to collapsed below `64rem` and expanded from `64rem`; `collapsed` keeps that default closed at every size. Unset state follows breakpoint changes without publishing edits. A bound value or explicit user/tool toggle takes precedence and survives resizing. Supply `label`, `expand-label`, and `collapse-label`, or bind `$.label`, `$.expandLabel`, and `$.collapseLabel`. Boolean `$.value` is expanded state; pair its binding with `pub-to` to share visibility with other controls. Disabled/read-only state protects visibility changes, not the fields inside. Collapsing preserves mounted content and drafts. Desktop width uses `--agui-sidebar-width` (default `18rem`); collapsed panels keep their toggle visible. Set `collapse-empty` or boolean `$.collapseEmpty` to collapse and disable the toggle while no visible text, controls, or media remain. This preserves the visibility preference; normal bound/default behavior resumes when content returns.
- `agui-nav`: app-section menu with `items: [{ value, label, icon?, disabled? }]` and a string `value`. Supply an accessible `label`; values must be unique nonempty strings, and icons are optional supported collection names. Pair `$.value` with `pub-to` for explicit user/tool selection, or use `pub-map` for reactive outputs. It exposes `section`, `sectionName`, and `sectionIcon` for the effective enabled selection; missing, unknown, or disabled values give empty outputs; `pub-to` does not publish a fallback value. Current items receive `aria-current="page"`, accent text, and a square-ended right-side marker matching tab indicator thickness. Native buttons provide keyboard activation; group `disabled`/`readonly` blocks edits. Discover `set_value` and `read_value` by owner and authored ID.
- `agui-viewport`: independently scrolling central content. Give it an `aria-label` or `aria-labelledby`; it defaults to `role="main"` and `tabindex="0"`, preserving explicit overrides. Place existing headers, dashboards, and panels inside it. A floating header within the viewport supplies focus spacing to that scroll region; an app-level header occupies its own row and needs no `floating` flag.
- `agui-dashboard`: responsive workspace. `layout="single"` (default), `split`, `equal`, or `grid`; `density="comfortable"` (default) or `compact`. In split mode, direct children with `slot="main"` use two columns and `slot="side"` one. Toolbars and `slot="full"` span all columns. These layout slot attributes do not require Shadow DOM.
- `agui-panel`: content container; supply ordinary child markup and optional headings/actions. Opt into shared selectable-card appearance with `selectable`, `@data-selected`, and `ariaDisabled` bindings. This supplies hover, focus, and selected styling; selection behavior stays with the list or authored controls.
- `agui-sidebar-block`: compact sidebar control group with a small uppercase label and horizontal divider. Use a `grid gap-2` parent. Supply `label` and optional boolean `$.active` (default true), or `active="false"` for a folded, faded-label placeholder. Inactive contents stay mounted, hidden, inert and disabled through native grouping, preserving drafts and individual control states. Application state controls activation; no disclosure handler or saving is added. See the [sidebar block contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/layouts/sidebar-block/README.md).
- `agui-header`: header for an authored heading and controls; its contents align with the dashboard's width and responsive gutters. Place it immediately before `agui-dashboard` inside the viewport when using the app shell, or under the same application provider without a viewport. Author it with `floating` by default for sticky positioning within the scroll region; the component itself is static when the attribute is absent. Use `--agui-header-offset` if another sticky element is above it. Direct placement in `agui-app` creates an optional fixed header row that does not need `floating`.
- `agui-footer`: compact status/information row with muted small text, a surface background, top border, shared padding, and wrapping content with space between items. It processes authored child bindings and defaults to `role="contentinfo"`, preserving an explicit role. Place it after the main content inside the viewport by default, where it scrolls with the content; direct placement in `agui-app` uses the shell's fixed footer row. Supply all text and children; reuse these defaults instead of recreating footer styles.
- `agui-toolbar`: wrapping logical control group. Give it an `aria-label` or `label`. Place related fields, selects, and buttons inside it.

## Layout defaults

- With sidebars and a viewport, place `agui-header` and optional `agui-footer` inside the viewport's scrollable area by default. Use `<agui-header floating>` by default so the header stays sticky within that area while content scrolls.
- Use the left/start sidebar for primary common actions and top-level app navigation with `agui-nav`. Keep related subsections in viewport tabs; tabs are controls, not separate app sections. Do not duplicate global navigation in a section selector or another menu. Keep controls and filters in a sidebar beside their dependent content so they remain available while it scrolls.
- Let `agui-nav` manage the current section and its marker, and native tabs manage their own selected state. Use `pub-map` when the header also needs the section name or icon.
- Use the right/end sidebar for section-specific filters and selected-item controls, with only the brief identifying information needed to operate them. Use `collapse-empty` when conditional content can leave that sidebar empty. Open full details, Markdown descriptions, and other long content in a separate view, dialog, or popup instead of filling the sidebar with every field.
- Keep controls in a common toolbar or horizontal row the same total height, counting labels, hints, errors, and nested controls. Put different-height blocks in separate rows or vertical groups; do not compensate with `items-end`, spacers, dummy labels, or arbitrary padding. Group search fields, toggles, range filters, summaries, and action buttons by compatible height. An icon inside a button is part of that one control.
- Preserve uilib component styles and the common AGUI theme by default. Override them only for a concrete task requirement or a direct user request. Prefer existing variants and design tokens over custom colors, dimensions, fonts, or replacement component styles.
- Keep the interface minimal and focused on its task. Do not add decorative filler, repeated headings, slogans, or other elements without a useful task purpose unless the user directly requests or approves them.
- Do not add unused DOM IDs, classes, `data-*` attributes, wrappers, or speculative selector hooks. Each must have a concrete current purpose. Prefer existing semantic and scoped selectors; use DOM IDs only for actual element references or necessary, implemented CLI/test targets. Symbiote bindings do not require DOM IDs. Do not add scaffolding for hypothetical future tests, tooling, or features.
- Reuse the project's original assets, including logos. Do not redraw, imitate, or invent substitutes for existing assets. If an asset cannot be loaded through the available route, use a supported way to include the original or report the limitation.
- For lists of cards or other repeated items, set an explicit `gap-*` on their grid or flex container, such as `class="grid gap-4"`. Check the list container for spacing between items rather than relying on margins inside each item.
- In item blocks, align buttons and all other controls consistently to the block's left or right edge, with a clear gap from adjacent text. Keep placement consistent across repeated items so controls form stable vertical columns regardless of text length. Place checkboxes and radio buttons before (to the left of) their text labels by default; alternatively, keep labels on the left and align controls to the right edge with space between them. Preserve accessible names and label associations.

## App layout example

Provide both `agui-theme-toggle` and `agui-theme-selector` together in app appearance controls by default. Keep them in one toolbar and bind the selector to the app's declared palette state.

```html
<sym-context ctx="WORKSPACE">
  <script type="application/json">
    {
      "section": "notes",
      "sectionName": "Notes",
      "sectionIcon": "notes",
      "notes": "",
      "palette": "graphite",
      "sections": [
        {
          "value": "notes",
          "label": "Notes",
          "icon": "notes"
        },
        {
          "value": "appearance",
          "label": "Appearance",
          "icon": "palette"
        }
      ]
    }
  </script>
  <agui-app>
    <agui-sidebar label="Navigation" expand-label="Show navigation" collapse-label="Hide navigation">
      <agui-nav id="app-navigation" label="Main sections"
        pub-map="WORKSPACE/section: section; WORKSPACE/sectionName: sectionName; WORKSPACE/sectionIcon: sectionIcon"
        bind="$.items: WORKSPACE/sections; $.value: WORKSPACE/section"></agui-nav>
    </agui-sidebar>
    <agui-viewport aria-label="Workspace">
      <agui-header floating>
        <h1 class="flex items-center gap-2"><agui-icon bind="$.name: WORKSPACE/sectionIcon; hidden: !WORKSPACE/sectionIcon"></agui-icon>{{WORKSPACE/sectionName}}</h1>
      </agui-header>
      <agui-dashboard>
        <sym-conditional when="WORKSPACE/section" is="notes"><agui-field label="Notes" type="textarea" pub-to="WORKSPACE/notes" bind="$.value: WORKSPACE/notes"></agui-field></sym-conditional>
        <sym-conditional when="WORKSPACE/section" is="appearance">
          <agui-toolbar aria-label="Appearance">
            <agui-theme-toggle ctx="WORKSPACE" aria-label="Dark theme" light-label="Day" dark-label="Night"></agui-theme-toggle>
            <agui-theme-selector label="App theme" pub-to="WORKSPACE/palette"
              bind="$.value: WORKSPACE/palette; $: AGUI_TEXT/themeSelector"></agui-theme-selector>
          </agui-toolbar>
        </sym-conditional>
      </agui-dashboard>
    </agui-viewport>
  </agui-app>
</sym-context>
```

Sidebar clicks, keyboard input, and scoped `set_value` tools publish visibility changes; incoming assignments and repeated values emit no changes. Sidebar tools also include `read_value` and `toggle`; discover their exact names through CLI `tools`. Keep visibility transient by default. For record-editing workspaces, declare the record keys in `persist` and place the data toolbar directly in the app as described above.
