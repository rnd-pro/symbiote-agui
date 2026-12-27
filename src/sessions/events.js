import { randomUUID } from 'node:crypto';
import { MAX_EVENTS } from '../transport/constants.js';

export class SessionEvents {
  /** @type {import('../../types/transport.js').SessionEvent[]} */
  items = [];
  #last = 0;
  #drained = 0;

  /** @param {Extract<import('../../types/transport.js').PageMessage, { type: 'event' }>} message */
  add(message) {
    if (this.items.length === MAX_EVENTS) { this.items.shift(); }
    this.items.push({ id: randomUUID(), name: message.name, data: message.data ?? null, time: new Date().toISOString() });
    this.#last += 1;
  }

  /**
   * Reads without removing, so every reader keeps its own position.
   * @param {number} position
   */
  after(position) {
    let unread = Math.max(0, this.#last - position);
    let events = unread ? this.items.slice(-unread) : [];
    return {
      events,
      dropped: unread - events.length,
      position: this.#last,
    };
  }

  /** Returns each event once, for readers without a position. */
  drain() {
    let { events, dropped, position } = this.after(this.#drained);
    this.#drained = position;
    return {
      events,
      dropped,
    };
  }
}
