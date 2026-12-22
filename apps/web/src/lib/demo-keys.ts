// ⚠️ DEMO ONLY: lets the ticket page and scanner page work before the server exists.
// This "master key" is public (bytes 0..31, same as packages/qr/test-vectors.json).
// In the real app the master key NEVER leaves the server:
//   - the ticket page receives only its own ticket secret from the API
//   - the scanner receives only the event key (door staff, logged in)
import { deriveEventKey, deriveTicketSecret } from "@zutro/qr";

const DEMO_MASTER_KEY = new Uint8Array(32).map((_, i) => i);

export const demoEventKey = (eventId: string) => deriveEventKey(DEMO_MASTER_KEY, eventId);

export async function demoTicketSecret(eventId: string, ticketId: string) {
  return deriveTicketSecret(await demoEventKey(eventId), ticketId);
}
