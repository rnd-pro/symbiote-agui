# Filters, tables, and lists

## Components

- `agui-filter`: reusable search and typed AND filters over provider-bound `rows` and `fields`, independent of any view. `value` is the filter dictionary; pair it with `pub-to`, and optionally publish `query` through `query-pub-to`. `results-to` publishes matching IDs into an existing provider array, including initialization and incoming updates, without user-action notifications. Supply caller-owned `texts`, `label`, optional `locale`, and `id-key` (default `id`).
- `agui-table`: provider-bound `rows`, typed `columns`, and caller-owned `texts`, with sorting, ID selection, and local pagination. Optional `filteredIds` consumes a filter's matching IDs; `null` shows all rows and `[]` shows none. `value` is always a string ID array; `selection="none|single|multiple"` defaults to none. Pair selection with `pub-to` and sort with `sort-pub-to`. Supply `label`, optional `locale`, and `page-size` (default 20, maximum 100). Every source row needs a unique nonempty string ID. Disabled/read-only blocks changes; `loading` and `error` show caller-owned states. The table does not edit records.
- `agui-list`: provider-bound `items` rendered by default Itemize with an authored `<template>` or initial `item-template="#template-id"`. No slots, item wrappers, predefined controls, item styling, or keyboard targets are added. Shares `id-key`, `filteredIds`, and `selection="none|single|multiple"` contracts with the table; pair ID-array `value` with `pub-to`. Item state adds `_selected` and `_selectionDisabled`. Noninteractive clicks select through container delegation; optional template controls bind `onclick`/`onchange` to `^selectItem`. Supply `label` and caller-owned state/error `texts`. Apply layout classes to `agui-list`; its Itemize container uses `display: contents`. Host `data-state`, `data-message`, and `aria-busy` expose status; nonempty messages use `::before`. Keep rich feedback and live announcements in application markup.

## Filter and table example

```html
<sym-context ctx="LEADS">
  <script type="application/json">
    {
      "rows":[{"id":"lead-1","name":"Northstar Studio","amount":0,"status":"new"},{"id":"lead-2","name":"Orbit Works","amount":2400,"status":"qualified"}],
      "columns":[
        {"key":"name","label":"Company","type":"text","sortable":true,"filter":"contains"},
        {"key":"amount","label":"Opportunity","type":"number","sortable":true,"filter":"range"},
        {"key":"status","label":"Stage","type":"status","filter":"equals","options":[{"value":"new","label":"New","tone":"info"},{"value":"qualified","label":"Qualified","tone":"success"}]}
      ],
      "selected":[],"query":"","filters":{},"matchingIds":[],"sort":null,
      "texts":{"search":"Search leads","results":"Results","selected":"Selected","selection":"Selection","selectRow":"Select lead","selectAll":"Select filtered leads","page":"Page","pagination":"Lead pages","previous":"Previous page","next":"Next page","all":"All values","minimum":"Minimum","maximum":"Maximum","trueLabel":"Yes","falseLabel":"No","empty":"No matching leads.","loading":"Loading leads...","invalidRows":"Review lead IDs.","invalidColumns":"Review table columns.","invalidFields":"Review filter fields.","invalidState":"Review table state.","unavailable":"Table unavailable or read-only."}
    }
  </script>
  <agui-field label="External search" type="search" pub-to="LEADS/query" bind="$.value: LEADS/query"></agui-field>
  <agui-filter id="lead-filter" label="Lead filters" locale="en"
    pub-to="LEADS/filters" query-pub-to="LEADS/query" results-to="LEADS/matchingIds"
    bind="$.rows: LEADS/rows; $.fields: LEADS/columns; $.texts: LEADS/texts; $.value: LEADS/filters; $.query: LEADS/query"></agui-filter>
  <agui-table id="lead-table" label="Leads" selection="multiple" locale="en" page-size="20"
    pub-to="LEADS/selected" sort-pub-to="LEADS/sort"
    bind="$.rows: LEADS/rows; $.columns: LEADS/columns; $.texts: LEADS/texts; $.value: LEADS/selected; $.filteredIds: LEADS/matchingIds; $.sort: LEADS/sort"></agui-table>
</sym-context>
```

Fields support `text`, `number`, `date`, `boolean`, and `status`. The same descriptors can serve as filter `fields` and table `columns`; the table ignores filter settings. Text filters use `contains`; number/date filters use inclusive `range`; boolean filters use `equals` with `"true"`/`"false"`; text/status equality uses declared string options. Filter `value` maps keys to strings or `{ min?, max? }`; numeric bounds are numbers and dates are ISO strings. Search matches displayed values using the configured locale. The filter can supply matching IDs to any view; keep its full source records separate from its output.

Enable table selection with `selection="single"` or `selection="multiple"` (default `none`). Bind `$.value` to an ID-array property and set `pub-to` to the same property, as in the example; both modes publish stable IDs rather than row objects. Clicking a row or pressing Space/Enter on a focused row uses the same selection path as checkbox/radio controls. Multiple selection toggles that ID without clearing others; single selection replaces the previous ID and keeps an already selected row selected. Embedded controls and text selection do not activate rows. No custom row handlers or selection scripts are needed.

The table's `sort` is `null` or `{ key, direction: "ascending" | "descending" }`; header buttons cycle back to source order. Zero/false remain meaningful and invalid/null typed values sort last. Records render as text. Bind the table to the full source records and matching IDs so selections outside the filtered view survive. Select-all targets all matching rows across pages. Removed IDs are ignored without rewriting provider selection. Changed matching IDs and user sorting reset the local page to 1 without publishing a page correction. User-edit targets never echo incoming assignments; only the explicitly derived `results-to` output updates on incoming filter changes. Keep view state transient by default.

Discover tools by owner and authored ID in component context. `agui-filter` provides `set_value` (`value`), `set_query` (`query`), and `read_result`; `agui-filter-field` provides `set_filter` with filter ID and field key. `agui-table` provides `set_selection` (`ids`), `set_sort`, `set_page`, `previous_page`, `next_page`, `read_view`, and `read_selection`; internal table controls expose scoped sorting and selection. Mutations return bounded change/count metadata. Reads accept `offset` and `limit` (default 20, maximum 100), returning `items` and `nextOffset` within 8 KiB. Filter reads return matching IDs; table reads return effective selected IDs or visible-page formatted cells. Oversized rows are identified by `truncated: true`. Action notifications contain changed property and counts, without whole records or selections. See the [filter contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/filter/README.md) and [table contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/table/README.md) for limits, text keys, and viewer behavior.

## List example

Inside the preceding provider, this list shares the table's records, filter, and selection. Its button is optional template content. Use `selection="single"` for one selected ID; both modes publish arrays.

```html
<agui-list id="lead-cards" label="Lead cards" selection="multiple" pub-to="LEADS/selected" class="grid gap-4 md:grid-cols-2"
  bind="$.items: LEADS/rows; $.value: LEADS/selected; $.filteredIds: LEADS/matchingIds; $.texts: LEADS/texts">
  <template>
    <agui-panel selectable process-inner-html="false" role="listitem" class="grid gap-2"
      bind="@data-selected: _selected; ariaDisabled: _selectionDisabled">
      <h3>{{name}}</h3>
      <p>{{status}}</p>
      <button type="button" bind="onclick: ^selectItem; ariaPressed: _selected; disabled: _selectionDisabled">Select</button>
    </agui-panel>
  </template>
</agui-list>
```

Each native Itemize owner receives flat record fields plus reserved `_selected` and `_selectionDisabled`. The panel above disables its extra inner HTML parsing, so its content binds item fields locally. Author controls, labels, roles, and focus targets in the template; `selectable` reuses the panel's shared selected appearance. Native buttons bound to `^selectItem` provide keyboard activation; checkbox/radio `onchange` bindings use their checked state. Filtering preserves IDs outside the result, and incoming assignments do not publish. Discover `set_selection` by owner `agui-list` and authored ID. See the [list contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/list/README.md).
