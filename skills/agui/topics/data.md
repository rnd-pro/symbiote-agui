# Saving data

- `agui-data-toolbar`: common floating Save, Cancel changes, Import JSON, and Export JSON actions with edit/submission statuses, errors, User/Viewer marker, and Connected/Disconnected indicator. Use one last in the dashboard for data manipulation tasks, or last directly in `agui-app` when using the shell. It owns its controls and lifecycle; no session-specific handlers or initialization are needed. See the complete contract under [Local data commits](#local-data-commits).

## Local data commits

For data that must survive reload and stop/start, declare JSON-backed properties on one named provider. Use space-separated plain keys in `persist`; every key must exist in its direct JSON script. Keep handlers, credentials, filters, and other transient values outside this declaration. Providers inside reusable templates cannot declare persistence.

```html
<sym-context ctx="APP" persist="records">
  <script type="application/json">{"records":[],"filter":""}</script>
  <agui-dashboard>
    <!-- Native APP/records bindings and controls. -->
    <agui-data-toolbar id="data-actions" bind="$: AGUI_TEXT/dataToolbar"></agui-data-toolbar>
  </agui-dashboard>
</sym-context>
```

Use the toolbar by default for data manipulation. It targets all accepted `persist` declarations; optional `provider="APP" keys="records"` selects a subset. When outside a form, set `form="FORM_ID"` to validate that form on Save. Save captures the draft, awaits local publication, then invokes feedback with the original native event and only a bounded commit reference. Do not add another Save handler or feedback call. Cancel restores the local baseline without undoing previous saves or external writes. Import validates and replaces the selected draft without merging, saving, or notifying; Export includes unsaved edits. Both remain usable while disconnected. Portable JSON is `{ "version": 1, "changes": [{ "provider": "APP", "values": { "records": [] } }] }`, up to 1 MiB. Metadata is excluded; actual file labels do not replace initial-source metadata.

The toolbar renders one floating icon-only status button that opens actions and detailed statuses through the existing native popover pattern. Its icon, color, accessible name, and tooltip reflect unsaved edits, progress, failures, or uncertainty; green requires verified external persistence. Use this packaged behavior without per-session toggle scripts or a permanent action bar.

The toolbar separately tracks unsaved edits, local persistence, agent delivery, and external verification. A successful save retains newer edits as dirty; an older acknowledgement cannot verify a newer submission. Missing feedback still permits local Save. Failed cache writes retain edits and send no feedback. Uncertain persistence offers Check save status, which queries a receipt without replaying or automatically forwarding the operation. Viewers can open their own status popup with data actions disabled, using role and connection indicators from that page's native `AGUI_SESSION` context. A connected socket does not prove external synchronization.

After receiving `agui.data.submitted`, use its `data.commit` reference. Provider bindings appear in `data.targets` when they fit within 4 KiB; otherwise `targetCount` directs you to `read_submission_status` for them. Discover the toolbar's scoped native `read_submission_status`, `read_saved_data`, and `acknowledge_submission` tools through normal `tools` discovery. Saved reads require the exact commit ID, worker instance, markup revision, data revision, provider, and key; use `path`, `offset`, and `limit` to return at most 8 KiB. Expired receipts and superseded snapshots require reconciliation. Verify the submitted external operation before acknowledging the same four reference fields with `state: verified`, or report `failed`/`unknown` and an optional message (512 characters maximum). This acknowledges the submission as a whole; use application domain tools for record-level results. Native `bind="$.externalResult: APP/result"` accepts the same acknowledgement object.

For specialized flows, marked modules receive `commitData`; it is also exported from the fully resolved `/client/index.js` URL. An explicit Save handler can await `commitData([{ provider: 'APP', keys: ['records'] }])` after validation. This captures context values synchronously and resolves after private cache publication without rerendering or overwriting newer edits. A custom handler must arrange separate feedback with the original native event and retain the submitted snapshot; never substitute newer values after awaiting Save.

Results identify `commitId`, `instanceId`, `markupRevision`, `state`, and a successful data `revision`; failures include `failure.code` and `message`. Treat `unknown` as uncertain and reconcile saved data before retrying. Use `readDataCommit({ commitId, instanceId, markupRevision })` to query a prior outcome without replay. Optional `{ commitId }` supplies a UUID. Reconnect recovers retained receipts without resubmission; reload loses recovery references, and restart retains data but loses receipts.

Treat native `AGUI_DATA` as read-only. It exposes `connected`, `current` (revisions, declared targets, and available data-flow metadata), `baseRevision`, `stale`, `pending`, and latest `result`; `getDataState()` returns a snapshot. The toolbar owns its baseline and dirty state; use native bindings for other status consumers. `AGUI_DATA`, `AGUI_FEEDBACK`, `AGUI_SESSION`, and `AGUI_TEXT` are reserved provider names. Limits: 1 MiB per message/final HTML, JSON depth 32, 32 providers, 64 keys each, 16 pending commits, 100 worker receipts, 20-second browser wait.

Ordinary edits and state/tool updates do not save automatically. Restoration and pending agent commands reject commits with `PAGE_BUSY`; do not save from module initialization or subscriptions. Stale tabs, replaced markup, and changed workers cannot overwrite newer data. Reload restores committed values; an unchanged local reconnect preserves the current draft. Modules must not replace restored values with fresh defaults. Viewers cannot save or query receipts.

Private snapshots remain outside shared source definitions and are scoped to this session/library. Compatible insert/sync retains saved values and initializes added keys from source. Removing/renaming persisted declarations or changing a non-null top-level type causes `DATA_CONFLICT`; reconcile before replacing. An incompatible source at startup restores the previous interface with a warning and blocks Save. After backing up needed data, `sync <SESSION_ID> --reset-data` explicitly loads source defaults and discards the snapshot. Clear deletes saved data; stop preserves it. Data-flow metadata alone does not enable persistence. Existing workers need a deliberate restart to load upgraded code; do not restart a user's active worker silently.
