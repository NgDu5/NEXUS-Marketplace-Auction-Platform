let token: string | null = null;
let onUnauthorized: (() => void) | undefined;
/** Session implementation owns persistence; the transport never stores credentials itself. */
export function setSessionToken(value: string | null) { token = value; }
export function getSessionToken() { return token; }
export function onSessionUnauthorized(handler?: () => void) { onUnauthorized = handler; }
export function notifySessionUnauthorized() { onUnauthorized?.(); }
