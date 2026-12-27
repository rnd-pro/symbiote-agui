# Boards, trees, and repeated items

## Components

- `agui-kanban`: status editor over a provider-bound records array in `value`, with `columns: [{ value, label, disabled?, tone? }]`. Pair `pub-to` with the same provider binding; cards move between columns through native drag-and-drop or Alt+Left/Right while focused. Configure `id-key`, `status-key`, `title-key`, and optional `description-key`. Unknown statuses remain in a caller-labeled unassigned group. Provide `label` and caller-owned `texts`; disabled/read-only, loading, and errors block edits. Declare records in `persist` and use the data toolbar for Save/Cancel.
- `agui-explorer`: hierarchical `items` with unique `id`, caller-owned `label`, optional `parentId` and boolean `branch`. Leaf ID-array `value` publishes through `pub-to`; branch IDs publish through `expanded-pub-to`. Selection defaults to single, with optional multiple/none modes. Lazy branches use `loaded: false` and `request-pub-to` to publish `{id, action}` for the host to supply children; the widget does not access files or execute backend code. Supply `label` and caller-owned `texts`. See the [explorer contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/explorer/README.md).

## Kanban example

```html
<sym-context ctx="WORK" persist="records">
  <script type="application/json">
    {
      "records":[{"id":"task-1","title":"Prepare proposal","description":"Review the client notes.","status":"todo"},{"id":"task-2","title":"Confirm delivery","status":"review"}],
      "columns":[{"value":"todo","label":"To do","tone":"info"},{"value":"done","label":"Done","tone":"success"}],
      "texts":{"items":"Tasks","moveHint":"Drag cards between columns, or focus a card and use Alt+Left or Alt+Right.","unassigned":"Unassigned","untitled":"Untitled task","empty":"No tasks.","emptyColumn":"No tasks in this column.","loading":"Loading tasks...","invalidRows":"Review task IDs.","invalidColumns":"Review status columns.","invalidState":"Review board settings.","unavailable":"Board unavailable or read-only."}
    }
  </script>
  <agui-dashboard>
    <agui-panel>
      <agui-kanban id="task-board" label="Task workflow"
        pub-to="WORK/records" bind="$.value: WORK/records; $.columns: WORK/columns; $.texts: WORK/texts"></agui-kanban>
    </agui-panel>
    <agui-data-toolbar bind="$: AGUI_TEXT/dataToolbar"></agui-data-toolbar>
  </agui-dashboard>
</sym-context>
```

Cards use native drag-and-drop. Keyboard users focus a card and press Alt+Left/Right to move between enabled columns; direction follows RTL layouts, and focus follows the card. Supply `texts.moveHint` for visible instructions and accessible descriptions. Native drag support on touch devices depends on the browser; keep the keyboard and scoped tool paths available. Counters precede column labels, and columns share equal height. A change publishes one new array, copies only the changed record, and preserves record order and other fields. Incoming data, column changes, and equivalent moves emit no edit actions. Unknown/missing statuses are displayed without rewriting their records; users can move them to a declared enabled column. Empty columns remain visible. Values `0` and `false` render as text. Cards use text content, never arbitrary HTML or formatters. Dragging changes status only; reordering within a column is outside this component's contract.

Bind `agui-table`'s `rows` to the same records for a synchronized view; keep table selection in a separate ID array. Moving a card creates a local draft. Declare records in `persist` and use the existing data toolbar to Save or Cancel; do not add a move handler or extra feedback call. Shared viewers see inert cards and selected statuses.

Discover `move_item` (`id`, `status`) and `read_view` by `ownerName="agui-kanban"` and the authored ID. Each card exposes `set_status` (`status`) under `agui-kanban-card`, with board ID and record ID in component context. Mutations return only `changed`, `recordId`, applied `status`, and `totalCount`. `read_view` accepts optional `status` (empty string for unassigned), `offset`, and `limit` (default 20, maximum 100). It returns only card fields within 8 KiB, with `nextOffset` and `truncated: true` for oversized cards. Notifications use `action: "kanban-change"`, record ID, status, and count. Rediscover after card moves or availability changes. See the [Kanban contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/kanban/README.md) for limits and text keys.

## Repeating items with Itemize

Use native Itemize for repeated markup and `sym-collection` for immutable record actions. Supply a template or a declared `item-tag`; do not generate rows or per-record handler functions in a module. Collection records are JSON objects with stable nonempty string IDs. Render its `items` view and use HTML-app record actions for edits.

```html
<sym-component reg="task-row">
  <template>
    <label class="flex min-h-11 items-center gap-3">
      <input type="checkbox" bind="checked: done; onchange: [item-toggle]done">
      <span>{{title}}</span>
    </label>
  </template>
</sym-component>
<sym-context ctx="TASKS">
  <script type="application/json">
    {
      "items": [
        {"id":"brief","title":"Review the brief","done":false},
        {"id":"preview","title":"Share a preview","done":false}
      ]
    }
  </script>
  <sym-collection data="TASKS/items">
    <div class="grid gap-2" itemize="items" item-tag="task-row"></div>
  </sym-collection>
</sym-context>
```

Rows share one automatic tool per action, and its `item` input selects the row by record ID. Discover current names and items through `npx symbiote-agui tools <SESSION_ID>` and verify the targeted record after invocation; do not cache them across changes. When an ID says little, give row controls a label that includes the record's text, such as `aria-label`. Native `[item-pub]`, `[item-toggle]`, and `[item-remove]` actions publish fresh source arrays without custom handlers. For ordinary Itemize outside a collection, use local row fields and `^handler` for parent-owned behavior. Keep complete Tailwind classes in the saved template for compilation. AGUI selection/filter widgets remain available when the task needs their visual and interaction contracts.
