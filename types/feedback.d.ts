import type { SessionRecord } from './session.js';
import type { DELIVERY_STATE, FEEDBACK_STATE, FEEDBACK_FAILURES, WAIT_STATE } from '../src/feedback/constants.js';

export type FeedbackJson = import('./json.js').JsonValue;

export type FeedbackSessionIdentity = Pick<SessionRecord, 'sessionId' | 'instanceId'>;
export type FeedbackRevision = string | number;

export interface FeedbackEvent {
  type: string;
  source: string;
  data: FeedbackJson;
}

export interface FeedbackReference {
  submissionId: string;
  instanceId: string;
  revision?: FeedbackRevision;
}

export interface FeedbackSubmission extends FeedbackReference {
  event: FeedbackEvent;
}

export interface FeedbackSubmitOptions {
  userEvent: Event;
  submissionId?: string;
  revision?: FeedbackRevision;
}

export interface FeedbackUiState {
  connected: boolean;
  availability: FeedbackStatus['state'];
  pending: number;
  delivery: FeedbackDelivery | null;
  status: import('../uilib/types/uilib.js').UiStatus;
  message: string;
}

export interface FeedbackClientRequest {
  reference: FeedbackReference;
  message: string;
  promise: Promise<FeedbackDelivery>;
  resolve(result: FeedbackDelivery): void;
  timer: number;
}

/** Worker-owned routing; never accepted from the page. */
export interface FeedbackEnvelope extends FeedbackSubmission {
  sessionId: string;
  conversationId: string;
}

export type FeedbackPayloadInput =
  | { channel: 'stdin' }
  | { channel: 'argument'; index: number };

/** Private configuration, not part of saved definitions or public status. */
export interface FeedbackCommand {
  executable: string;
  args: string[];
  cwd?: string;
  input: FeedbackPayloadInput;
}

export interface FeedbackRegistration extends FeedbackSessionIdentity {
  conversationId: string;
  command: FeedbackCommand;
}

/** Private manager editor state; never included in public status or page messages. */
export interface FeedbackSettings extends FeedbackSessionIdentity {
  conversationId: string;
  command: FeedbackCommand | null;
  status: FeedbackStatus;
}

export interface FeedbackFailure {
  code: keyof typeof FEEDBACK_FAILURES;
  /** AGUI-owned explanation, never raw command output. */
  message: string;
}

/** One JSON object on stdout; acknowledgement of native delivery only. */
export type FeedbackHandlerResult =
  | { state: 'accepted'; receiptId?: string }
  | { state: 'unavailable' | 'rejected' | 'unknown' };

export type FeedbackExecution = FeedbackHandlerResult & { failure?: FeedbackFailure };

export interface FeedbackReceipt {
  fingerprint: string;
  delivery: FeedbackDelivery;
}

/** One answer to a waiting agent. Submissions stay available until they are completed. */
export interface FeedbackBatch {
  state: typeof WAIT_STATE[keyof typeof WAIT_STATE];
  cursor: string;
  submissions: FeedbackSubmission[];
}

export interface FeedbackDelivery extends FeedbackReference {
  state: typeof DELIVERY_STATE[keyof typeof DELIVERY_STATE];
  receiptId?: string;
  failure?: FeedbackFailure;
}

/** Application-owned; only verified external writes may become persisted. */
export interface FeedbackPersistence extends FeedbackReference {
  state: 'pending' | 'persisted' | 'failed' | 'unknown';
  failure?: FeedbackFailure;
}

/** Safe for CLI status and page transport. Contains no handler or routing data. */
export interface FeedbackStatus {
  instanceId: string;
  state: typeof FEEDBACK_STATE[keyof typeof FEEDBACK_STATE];
  pending: number;
  lastDelivery?: FeedbackDelivery;
  failure?: FeedbackFailure;
}

/** Private control check; never exposes the bound conversation or handler. */
export interface FeedbackCheck extends Pick<FeedbackStatus, 'instanceId' | 'state'> {
  binding: 'unbound' | 'matching' | 'different';
  ready: boolean;
  action: 'none' | 'configure' | 'reconnect' | 'restart';
}
