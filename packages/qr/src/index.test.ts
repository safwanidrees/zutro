import { describe, expect, it } from "vitest";
import { STEP_SECONDS, deriveEventKey, deriveTicketSecret, fromBase64Url, generateToken, toBase64Url, verifyToken } from "./index";

const master = crypto.getRandomValues(new Uint8Array(32));
const T0 = 1_800_000_000_000;

async function setup() {
  const eventKey = await deriveEventKey(master, "evt1");
  const ticketSecret = await deriveTicketSecret(eventKey, "tkt1");
  return { eventKey, ticketSecret };
}

describe("rotating QR tokens", () => {
  it("accepts a fresh token", async () => {
    const { eventKey, ticketSecret } = await setup();
    const token = await generateToken(ticketSecret, "evt1", "tkt1", T0);
    expect(await verifyToken(token, eventKey, "evt1", { nowMs: T0 })).toMatchObject({ ok: true, ticketId: "tkt1" });
  });

  it("tolerates one step of clock drift", async () => {
    const { eventKey, ticketSecret } = await setup();
    const token = await generateToken(ticketSecret, "evt1", "tkt1", T0);
    const r = await verifyToken(token, eventKey, "evt1", { nowMs: T0 + STEP_SECONDS * 1000 });
    expect(r.ok).toBe(true);
  });

  it("rejects an old screenshot", async () => {
    const { eventKey, ticketSecret } = await setup();
    const token = await generateToken(ticketSecret, "evt1", "tkt1", T0);
    const r = await verifyToken(token, eventKey, "evt1", { nowMs: T0 + 60_000 });
    expect(r).toEqual({ ok: false, reason: "expired" });
  });

  it("rejects a token re-pointed at another ticket", async () => {
    const { eventKey, ticketSecret } = await setup();
    const token = await generateToken(ticketSecret, "evt1", "tkt1", T0);
    const forged = token.replace(".tkt1.", ".tkt2.");
    expect(await verifyToken(forged, eventKey, "evt1", { nowMs: T0 })).toEqual({ ok: false, reason: "bad_signature" });
  });

  it("rejects tokens for another event", async () => {
    const { eventKey, ticketSecret } = await setup();
    const token = await generateToken(ticketSecret, "evt1", "tkt1", T0);
    expect(await verifyToken(token, eventKey, "evt2", { nowMs: T0 })).toEqual({ ok: false, reason: "wrong_event" });
  });

  it("rejects garbage", async () => {
    const { eventKey } = await setup();
    expect((await verifyToken("hello", eventKey, "evt1")).ok).toBe(false);
    expect((await verifyToken("Z1.evt1.tkt1.abc.xyz", eventKey, "evt1")).ok).toBe(false);
  });
});

import vectorsFile from "../test-vectors.json";

describe("shared test vectors (must match apps/api/app/security/qr.py)", () => {
  const master = fromBase64Url(vectorsFile.masterKey);
  for (const v of vectorsFile.vectors) {
    it(`${v.eventId} / ${v.ticketId}`, async () => {
      const eventKey = await deriveEventKey(master, v.eventId);
      const ticketSecret = await deriveTicketSecret(eventKey, v.ticketId);
      expect(toBase64Url(eventKey)).toBe(v.eventKey);
      expect(toBase64Url(ticketSecret)).toBe(v.ticketSecret);
      expect(await generateToken(ticketSecret, v.eventId, v.ticketId, v.nowMs)).toBe(v.token);
      expect((await verifyToken(v.token, eventKey, v.eventId, { nowMs: v.nowMs })).ok).toBe(true);
    });
  }
});
