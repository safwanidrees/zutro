// Regenerates test-vectors.json from the TypeScript implementation.
// Run: node scripts/make-vectors.ts   (Node 22+). Python tests check the same file.
import { writeFileSync } from "node:fs";
import { deriveEventKey, deriveTicketSecret, generateToken, toBase64Url } from "../src/index.ts";

const master = new Uint8Array(32).map((_, i) => i); // fixed, NOT a real key
const cases = [
  { eventId: "evt-0001", ticketId: "tkt-0001", nowMs: 1_800_000_000_000 },
  { eventId: "evt-0001", ticketId: "tkt-0002", nowMs: 1_800_000_009_999 },
  { eventId: "3f1c2b9e-1a2b-4c3d-8e9f-0a1b2c3d4e5f", ticketId: "9b8a7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d", nowMs: 1_767_225_600_000 },
];

const vectors = [];
for (const c of cases) {
  const eventKey = await deriveEventKey(master, c.eventId);
  const ticketSecret = await deriveTicketSecret(eventKey, c.ticketId);
  vectors.push({
    ...c,
    eventKey: toBase64Url(eventKey),
    ticketSecret: toBase64Url(ticketSecret),
    token: await generateToken(ticketSecret, c.eventId, c.ticketId, c.nowMs),
  });
}
writeFileSync(
  new URL("../test-vectors.json", import.meta.url),
  JSON.stringify({ masterKey: toBase64Url(master), vectors }, null, 2) + "\n",
);
console.log(`wrote ${vectors.length} vectors`);
