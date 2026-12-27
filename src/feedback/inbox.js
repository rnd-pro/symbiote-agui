import { formatCursor, parseCursor } from '../sessions/cursor.js';
import { DELIVERY_STATE, FEEDBACK_LIMITS, WAIT_STATE } from './constants.js';

/**
 * Keeps submissions for agents that wait for them.
 * Reading does not remove an entry, so a lost response can be read again.
 */
export class FeedbackInbox {
  /** @type {{ position: number; delivered: boolean; submission: import('../../types/feedback.js').FeedbackSubmission }[]} */
  #entries = [];
  /** @type {Set<() => void>} */
  #waiting = new Set();
  #last = 0;
  open = false;

  /**
   * @param {string} instanceId
   * @param {(submission: import('../../types/feedback.js').FeedbackSubmission, state: 'accepted' | 'rejected') => void} settle
   */
  constructor(instanceId, settle) {
    this.instanceId = instanceId;
    this.settle = settle;
  }

  get waiting() { return this.#waiting.size > 0; }

  get pending() { return this.#entries.filter((entry) => !entry.delivered).length; }

  /** @param {import('../../types/feedback.js').FeedbackSubmission} submission */
  add(submission) {
    if (this.pending >= FEEDBACK_LIMITS.pending) { return false; }
    if (this.#entries.length >= FEEDBACK_LIMITS.receipts) {
      this.#entries.splice(this.#entries.findIndex((entry) => entry.delivered), 1);
    }
    this.#entries.push({
      position: ++this.#last,
      delivered: false,
      submission,
    });
    return true;
  }

  wake() {
    for (let resume of [...this.#waiting]) { resume(); }
  }

  /**
   * @param {string | undefined} cursor
   * @param {number} timeoutMs
   * @param {AbortSignal} signal
   * @returns {Promise<import('../../types/feedback.js').FeedbackBatch>}
   */
  async wait(cursor, timeoutMs, signal) {
    let position = parseCursor(cursor, this.instanceId);
    this.open = true;
    if (!this.#after(position).length && timeoutMs && !signal.aborted) {
      await new Promise((resolve) => {
        let finish = () => {
          clearTimeout(timer);
          signal.removeEventListener('abort', finish);
          this.#waiting.delete(finish);
          resolve(undefined);
        };
        let timer = setTimeout(finish, timeoutMs);
        signal.addEventListener('abort', finish);
        this.#waiting.add(finish);
      });
    }
    let entries = signal.aborted ? [] : this.#after(position);
    for (let entry of entries.filter(({ delivered }) => !delivered)) {
      entry.delivered = true;
      this.settle(entry.submission, DELIVERY_STATE.ACCEPTED);
    }
    return {
      state: entries.length ? WAIT_STATE.SUBMITTED : this.open ? WAIT_STATE.WAITING : WAIT_STATE.CLOSED,
      cursor: formatCursor(this.instanceId, entries.at(-1)?.position ?? position),
      submissions: entries.map(({ submission }) => structuredClone(submission)),
    };
  }

  /** @param {string} submissionId */
  complete(submissionId) {
    let index = this.#entries.findIndex(({ submission }) => submission.submissionId === submissionId);
    if (index < 0) { return false; }
    let [entry] = this.#entries.splice(index, 1);
    if (!entry.delivered) { this.settle(entry.submission, DELIVERY_STATE.ACCEPTED); }
    return true;
  }

  close() {
    this.open = false;
    for (let entry of this.#entries.splice(0)) {
      if (!entry.delivered) { this.settle(entry.submission, DELIVERY_STATE.REJECTED); }
    }
    this.wake();
  }

  /** @param {number} position */
  #after(position) { return this.#entries.filter((entry) => entry.position > position); }
}
