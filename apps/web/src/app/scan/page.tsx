import type { Metadata } from "next";
import { Scanner } from "@/components/scanner";
import { getAttendees, getEventById } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Scanner" };

// Door team only (security lead adds the role check). Full screen, no site navigation.
export default function ScanPage() {
  const event = getEventById("evt-welcome")!; // TODO(api): door staff picks from their assigned events
  // TODO(api): download before the event, store encrypted in IndexedDB (week 4)
  const attendees = getAttendees(event.id)
    .filter((a) => a.status !== "waitlisted")
    .map((a) => ({ ticketId: a.ticketId, name: a.name, checkedIn: a.status === "checked_in" }));

  return <Scanner event={{ id: event.id, title: event.title, registered: event.registered, checkedIn: event.checkedIn }} attendees={attendees} />;
}
