# Markdown and diagrams

## Components

- `agui-markdown`: Markdown string in `value` or an external `src` URL, caller-owned accessible `label`, and `texts`. JSDA-Kit renders formatting, highlighted code, native HTML/media, and custom wrappers with readable Markdown/JSON fallbacks. Registered components can enhance wrappers; task checkboxes stay disabled. Dependencies load on initialization without session imports or scripts.

Use `agui-diagram` for Mermaid diagrams: `<agui-diagram label="Workflow" bind="$.value: APP/diagram; $.texts: APP/diagramTexts"></agui-diagram>`. The widget dynamically loads Pele only when initialized, renders sanitized SVG, inherits AGUI theme tokens, and shares inert output with viewers. Supply caller-owned status text and a source-disclosure label; use existing fields and provider persistence for editing/saving. No engine imports, callbacks, or custom JavaScript belong in session markup. Read the [diagram contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/diagram/README.md) for supported syntax, limits, and text keys.

## Markdown documents

Use the built-in renderer for notes, instructions, or reports. Keep the source in the common provider and bind it directly:

```html
<sym-context ctx="NOTES">
  <script type="application/json">
    {
      "document":"# Project notes\n\n## Next steps\n\n- [x] Review requirements\n- [ ] Prepare proposal\n\n[Reference](https://example.com/docs)",
      "texts":{"loading":"Loading document...","empty":"No document yet.","loadFailed":"Document renderer could not load. Reload to retry.","renderFailed":"Document could not be rendered.","invalidValue":"The document must be text.","inputTooLarge":"The source document is too large.","outputTooLarge":"The rendered document is too large.","invalidSrc":"The document URL is invalid.","fetchFailed":"The document could not be loaded."}
    }
  </script>
  <agui-markdown label="Project notes" bind="$.value: NOTES/document; $.texts: NOTES/texts"></agui-markdown>
</sym-context>
```

The same fields work through `bind="$: NOTES/documentState"`. Optional `loading` and `error` attributes or property bindings show external states. When embedding source containing script-closing tags in initial provider JSON, encode `<` as `\u003c` so the text stays inside the JSON script element. GFM headings, paragraphs, lists, blockquotes, emphasis, code, links, tables, and disabled task checkboxes are supported. Task checkboxes are document content, not editable shared state; use ordinary AGUI controls for real task editing.

For external files, use `src="https://example.com/notes.md"` or `bind="$.src: NOTES/documentUrl"`. Nonempty `src` overrides `value`; clearing it restores the bound text. Browser loads omit credentials/referrers, time out after 15 seconds, and abort on URL changes/removal. Direct URLs require normal CORS access; use the [asset proxy](./assets.md#public-asset-proxy) for configured public sources without it. A loaded URL is reused until changed, cleared, or reloaded. Fetching does not overwrite `value`.

Use native HTML and custom-element wrappers as described in [Extensible Markdown](https://rnd-pro.com/pulse/ext-md/). Put blank lines around wrapper tags, inner Markdown blocks, and fenced JSON. Fallback headings, images, links, and JSON remain readable when an implementation is unavailable. Use each registered component's existing attribute/state contract; extension implementations read and validate their documented JSON payloads. Fenced code remains text, with JSDA's Highlight.js colors generated for both themes. Raw scripts, event attributes, source RAT bindings, and inline styles are filtered. Literal template text is not evaluated by wrapper components.

HTTP/HTTPS and `mailto:` links are supported; local fragments target scoped document IDs. Relative links and media resolve against `src`, or the page for bound text. Web links open separately with `noopener noreferrer`; executable protocols and URL credentials are rejected. Source is limited to 64 KiB UTF-8, rendered HTML to 256 KiB, and output to 5,000 nodes/32 levels.

Do not add imports, parser options, registration scripts, highlighter setup, or `pub-to`. The widget dynamically loads JSDA's renderer; browsers without native sanitization load DOMPurify automatically. Read-only mirrors do not initialize document widgets or fetch their Markdown source, and cannot follow links; images/media may load normally. The parent viewer toolbar can load Markdown for its own Description popup. Use existing provider reads for bound source data, and the common Save workflow for declared persistent fields. See the [Markdown contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/markdown/README.md).
