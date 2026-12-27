# Feedback

## Waiting agents

`FeedbackInbox` keeps submissions for agents that wait over MCP. It opens with the first wait and closes on disable, clear, or stop.

- Reading does not remove a submission; `complete` does. A cursor names the last position a reader has seen, so a lost response is repeated by asking with the previous cursor.
- A submission counts as delivered when a reader receives it. Until then the page shows it as queued and asks for its receipt again instead of giving up.
- A waiting reader comes before a registered command. The command receives submissions only while nobody waits, and one submission never takes both routes.
- A cancelled call closes its request to the worker, so an abandoned wait takes nothing.
- The inbox lives in worker memory. It holds 16 undelivered submissions and reports `QUEUE_FULL` beyond that.

Observed on 2026-12-27 with a call that stays open: Codex 0.178 cancels it after 300 seconds. Interactive Claude Code 2.1.358 moves it to the background after two minutes and wakes the idle agent with the result. Scripted Claude Code waited 170 seconds in the foreground. Other clients can end a call after 60 seconds, which sets the default wait.

## Private feedback handlers

The agent registers a trusted command through the authenticated worker control server after verifying native delivery to its originating conversation. Registration validates configuration and executable access; it does not prove the command's routing semantics. No harness-specific adapter runs inside AGUI.

`SessionFeedback` owns in-memory registration, ordered submissions, and bounded receipts. Its internal `submit` operation returns a receipt and emits `delivery` when execution finishes; `status` reports availability and queue changes. `PageFeedback` connects explicit submissions and receipt reads over the existing WebSocket, excluding viewers and submissions during agent commands. Never accept configuration through the generated page's socket or persist registration in session records or definitions.

The local manager's Feedback command dialog reads private configuration through authenticated `GET /feedback/settings` and reuses the existing configure/disable control operations. Settings never join ordinary snapshots or page status. Manager writes require the displayed worker instance, preserve conversation ownership, and serialize with session lifecycle operations. Saving configuration validates it without executing the handler. Older workers must be restarted explicitly before editing their settings; the manager does not restart them or discard browser drafts.

The authenticated `POST /feedback/check` control operation validates session/instance identity and compares a supplied conversation ID with the private binding. It returns only readiness, a binding category, and a recommended next action; it does not execute the handler, reveal its route, or alter registration. Disable retains conversation ownership, so a different chat still requires a fresh worker. The CLI's `feedback check` exits 1 when setup is required. This operation is not exposed through the page WebSocket or public status.

Keep limits and public failure messages in `constants.js` and contracts in `types/feedback.d.ts`. See the [feedback reference](../../docs/reference.md#private-feedback-handlers) for command configuration, delivery states, and lifecycle boundaries.
