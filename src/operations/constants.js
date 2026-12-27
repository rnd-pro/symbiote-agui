/** The most an operation can do. Clients use it to decide when to ask the user. */
export const OPERATION_RISK = Object.freeze({
  READ: 'read',
  CHANGE: 'change',
  /** Makes an interface reachable from the internet. */
  PUBLIC: 'public',
  /** Deletes saved content or data. */
  DESTRUCTIVE: 'destructive',
});
