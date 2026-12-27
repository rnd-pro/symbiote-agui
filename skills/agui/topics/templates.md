# Reusable interfaces and starter templates

Over MCP, use `find_sessions`, `describe_session`, `list_templates`, `describe_template`, and `create_from_template`, which takes the `configuration` as an object. Then call `open_session`.

Before creating an interface for a recurring task, use `npx symbiote-agui list --query "task terms"` and `npx symbiote-agui describe <SESSION_ID>` to find an existing definition. Reuse and improve a matching AGUI instead of regenerating it.

## Starter templates

When no saved task interface fits, discover a starter before authoring shell HTML:

```sh
npx symbiote-agui templates list
npx symbiote-agui templates describe <TEMPLATE_ID>
npx symbiote-agui templates create <TEMPLATE_ID> <SESSION_ID> --config ./app-config.json
npx symbiote-agui start <SESSION_ID>
```

Use the concise catalog to choose a layout, then read only that template's contract, defaults, and asset names. Prepare JSON for the supported context fields using the established task's labels and data. Omit `--config` to keep the defaults. Do not copy preview records into a real task or read the full template catalog source to recreate an existing shell. See the [template guide](https://github.com/rnd-pro/symbiote-agui/blob/main/templates/README.md) for configuration and customization details.

Creation leaves the saved session stopped and returns its paths and next command. Read and complete its Markdown description with the actual purpose, data sources, source of truth, access method, and saving/synchronization rules. Retain template provenance in metadata. A starter grants no connector access, configures no feedback destination, and establishes no external saving behavior.

After starting, verify feedback for the current conversation or obtain acceptance of the existing fallback before further edits. Keep the materialized shell; use state updates and change only the needed owned HTML chunks through existing asset/sync workflows, preserving drafts and the session description. Generate a custom shell when the user requests it or no available starter fits the required behavior.

## Component gallery

For manual review, save or insert the packaged `src/page/gallery.html` into one gallery session. Publish the complete `src/page/gallery.assets/` directory under the project's `<ID>.assets/`, preserving relative paths, or add its files through `assets add`. The gallery's imported sections, local-file examples, and template previews depend on these assets. It uses declarative navigation, viewport subsection tabs, a `pub-map` header, contextual sidebar controls, and data-flow examples without executable scripts. Save commits only its `persist`-declared provider fields; presentation state remains transient. Review scrolling, keyboard focus, overlays, table/filter controls, narrow screens, file pickers, and viewer surfaces manually.
