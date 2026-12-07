# Project instructions

Read [README.md](./README.md) for the project purpose and main workflows.

## Workflow

- When the user asks a question, answer it. Make code changes or perform a deeper investigation only when requested.
- Implement only the authorized scope. A direct request to implement a task or named stage authorizes that work. Proposed multi-stage plans need explicit approval before implementation; do not ask again for approval already given.
- Split large tasks into small, reviewable stages. Maintain the task's authoritative plan as a Markdown file in `planning/`, updating it in place. Do not create separate stage completion reports or duplicate planning documents.
- Do not add project dependencies without explicit user confirmation. Reuse existing dependencies and platform capabilities.
- Leave Git mutations, including staging, commits, merges, and pushes, to the user. Read-only Git inspection is allowed; the user performs the final Git review.
- Never add GIT identities, copyrights or co-authoring mentions except user's.
- At task completion, ask for review and suggest a commit message for any changes made. Use Conventional Commits 1.0.0 format.

## Code conventions

- Use modern JavaScript, ESM, `.js` file extensions. Do not use CommonJS or introduce a build phase for Node.js runtime code.
- Use JSDoc for JavaScript types, with `checkJs: true` and `noEmit: true`. Put shared or complex type definitions in `types/*.d.ts`. Put each JSDoc parameter on its own line.
- Define each shared data model and its types in one authoritative location. Keep definitions with a single consumer near that consumer. Reuse shared types, enums, and dictionaries instead of duplicating them across modules.
- NEVER reimplement existing components, behavior, or styles. Before adding markup, helpers, or CSS, search the library and shared utilities. Compose or extend the existing implementation, reuse its styles and design tokens, and add missing reusable capabilities there instead of creating parallel copies.
- Do not add unused DOM IDs, classes, `data-*` attributes, wrappers, or other speculative scaffolding. Each must serve a concrete current requirement. Prefer existing semantic and scoped selectors; add a DOM ID only for an actual element reference or a necessary, implemented CLI/test target. Symbiote bindings do not require DOM IDs. Hypothetical future tests, tooling, or features are not justification.
- Prefer good entity naming to comments. Do not comment obvious code parts and logic.
- Prefer single quotes.
- Use semicolons.
- Use nesting in CSS.
- Do not use BEM-like class names in HTML and CSS. Use cascade specificity instead.
- Split code by functional responsibility and keep the hierarchy easy to navigate. Keep source files, classes, and functions under 500 lines; split earlier when responsibilities or readability require it.
- Prefer `let`. Use `const` when preventing reassignment expresses an intentional invariant in the logic.
- Prefer object lookups for mapping known keys to values or handlers. Use `switch` only when it provides a demonstrated, noticeable performance benefit.
- Format array and object literals and destructuring patterns across multiple lines, even when short. Put each item or property on its own line and closing brackets/braces on separate lines. Import/export declarations are exempt from this rule; named import/export lists may stay on one line. Exported array and object values still follow the multiline rule.
- Format CSS rules across multiple lines, with each declaration and closing brace on its own line. Put declarations in inline style attributes on separate lines when there is more than one. JavaScript style objects follow the object formatting rule.
- Prefer clear names and function signatures. Use comments to explain non-obvious intent or constraints, and keep the implementation simple enough for a human developer to maintain. 
- Follow KISS and DRY.

## Symbiote and uilib

- Before implementing component behavior, consult `node_modules/@symbiotejs/symbiote/llms.txt` and the relevant documentation in that package. Prefer native Symbiote APIs. Before adding a helper or wrapper, verify that Symbiote does not already provide that capability. If the contract is unclear, inspect its implementation before proceeding.
- Never hardcode user-facing text in uilib components, including labels, accessible names, hints, statuses, errors, and fallback messages. Supply text through host attributes or native Symbiote bindings. Keep application copy outside uilib and preserve caller-provided text bindings.
- Pair the theme toggle and palette selector in application appearance toolbars by default.

## Validation

- Run existing checks that directly cover the changed behavior. For JavaScript or type changes, run `npm run types`. Keep validation proportional to the task; avoid unrelated or repeated checks without a new reason.
- Prefer user manual review for appearance, layout, animation, mobile behavior, and external browsers with active sessions. State what needs manual verification. Do not create automated style tests.
- Do not hardcode complete tool lists or global tool counts in tests. Discover fixture tools by owner or action key, verify their behavior and cleanup, and allow unrelated system or library tools. Derive protocol catalog expectations from the authoritative catalog instead of copying its tool names.
- Add automated tests for a concrete bug found during implementation or reported by the user, or for critical system behavior. Do not add tests for every routine change or follow TDD by default.
- Use Node.js's built-in test runner and the existing Puppeteer dependency for browser tests. Keep tests in `tests/node` and `tests/browser`; do not add another test library for capabilities already available.

## Documentation

- Keep project documentation and shared instructions concise and update them in place. Avoid duplicate explanations and routine progress notes so the project context stays compact for people and agents.
- Add a nested `README.md` when a folder needs navigation guidance, setup instructions, important settings, or an explanation of architectural decisions. File count alone is not a reason. Do not write a folder inventory or update log.
- Keep the root README abstract and focused on project purpose, benefits, and main user workflows. Do not include implementation details, API contracts, or inventories of evolving features such as uilib components. Describe their value briefly and link to dedicated docs or the skill for usage details.
- Keep distributed skills task-agnostic. Describe reusable tool capabilities, contracts, and how to discover the current task's requirements. Do not prescribe an individual AGUI's purpose, storage backend, source of truth, resource names, schema, or synchronization workflow, even through a fictionalized version of a local task. Use neutral placeholders only when needed to explain a tool contract.
- Put each AGUI's purpose, actual data sources, source of truth, storage/access choices, and saving/synchronization rules in its session description. Preserve these details when cloning or redesigning that AGUI; mirror appropriate non-secret references in session metadata. The skill should require agents to read and maintain this description, not contain the session's implementation decisions.
- Keep public project docs, distributed skills, and shared instructions focused on the reusable tool. Do not copy local task/session artifacts, user data, real external resource IDs, machine-specific paths, live session URLs, or local investigation results into them. Keep those details in local session artifacts; use fictional examples or explicit placeholders in public materials. Check this boundary when reviewing documentation changes.
- Prefer lists and short prose over Markdown tables for easier source review. Prefer standard keyboard punctuation; avoid decorative Unicode arrows, typographic dashes, or bullet symbols in project Markdown prose.
