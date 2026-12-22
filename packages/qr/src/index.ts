/**
 * Zutro rotating QR tokens. Owner: security.
 *
 * Key hierarchy (all HMAC-SHA256, Web Crypto, so it runs in Node, Vercel, browsers):
 *
 *   QR_MASTER_KEY  (server env only, never leaves the backend)
 *     └─ eventKey   = HMAC(master, "zutro:event:" + eventId)
 *          │          sent ONLY to authenticated door-staff scanners before the event,
 *          │          so they can verify offline
 *          └─ ticketSecret = HMAC(eventKey, "zutro:ticket:" + ticketId)
 *                     sent ONLY to the ticket holder's device
 *
 * The attendee's phone shows a new QR every STEP_SECONDS:
 *   Z1.<eventId>.<ticketId>.<step>.<mac>
 *   mac = first 16 bytes of HMAC(ticketSecret, "<eventId>.<ticketId>.<step>"), base64url
 *
 * A screenshot is useless once its time step is outside the allowed window.
 * The scanner re-derives ticketSecret from eventKey, so it needs no network.
 */

export const TOKEN_VERSION = "Z1";
export const STEP_SECONDS = 10;
/** Accept tokens this many steps old or new, to allow for clock drift between devices. */
export const DEFAULT_WINDOW = 1;
const MAC_BYTES = 16;

const enc = new TextEncoder();

export function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmac(key: Uint8Array, message: string): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", key as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(message)));
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

export function deriveEventKey(masterKey: Uint8Array, eventId: string): Promise<Uint8Array> {
  return hmac(masterKey, `zutro:event:${eventId}`);
}

export function deriveTicketSecret(eventKey: Uint8Array, ticketId: string): Promise<Uint8Array> {
  return hmac(eventKey, `zutro:ticket:${ticketId}`);
}

export function currentStep(nowMs: number = Date.now()): number {
  return Math.floor(nowMs / 1000 / STEP_SECONDS);
}

/** Seconds until the QR on screen should refresh. */
export function secondsUntilNextStep(nowMs: number = Date.now()): number {
  return STEP_SECONDS - (Math.floor(nowMs / 1000) % STEP_SECONDS);
}

async function macFor(ticketSecret: Uint8Array, eventId: string, ticketId: string, step: number) {
  return (await hmac(ticketSecret, `${eventId}.${ticketId}.${step}`)).slice(0, MAC_BYTES);
}

/** Runs on the attendee's device. */
export async function generateToken(
  ticketSecret: Uint8Array,
  eventId: string,
  ticketId: string,
  nowMs: number = Date.now(),
): Promise<string> {
  const step = currentStep(nowMs);
  const mac = await macFor(ticketSecret, eventId, ticketId, step);
  return [TOKEN_VERSION, eventId, ticketId, step, toBase64Url(mac)].join(".");
}

export type VerifyResult =
  | { ok: true; eventId: string; ticketId: string; step: number }
  | { ok: false; reason: "malformed" | "wrong_event" | "expired" | "bad_signature" };

/** Runs on the scanner (offline) or the server. Does NOT check double-scans: that's the check-in log's job. */
export async function verifyToken(
  token: string,
  eventKey: Uint8Array,
  expectedEventId: string,
  opts: { nowMs?: number; window?: number } = {},
): Promise<VerifyResult> {
  const parts = token.split(".");
  if (parts.length !== 5 || parts[0] !== TOKEN_VERSION) return { ok: false, reason: "malformed" };
  const [, eventId, ticketId, stepStr, macStr] = parts as [string, string, string, string, string];
  if (!eventId || !ticketId || !/^\d+$/.test(stepStr)) return { ok: false, reason: "malformed" };
  if (eventId !== expectedEventId) return { ok: false, reason: "wrong_event" };

  const step = Number(stepStr);
  const window = opts.window ?? DEFAULT_WINDOW;
  if (Math.abs(currentStep(opts.nowMs) - step) > window) return { ok: false, reason: "expired" };

  let given: Uint8Array;
  try {
    given = fromBase64Url(macStr);
  } catch {
    return { ok: false, reason: "malformed" };
  }
  const secret = await deriveTicketSecret(eventKey, ticketId);
  const expected = await macFor(secret, eventId, ticketId, step);
  if (!constantTimeEqual(given, expected)) return { ok: false, reason: "bad_signature" };

  return { ok: true, eventId, ticketId, step };
}
