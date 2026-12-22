// Shapes the website uses. When Safwan's API is ready, these get replaced by the
// generated types (`npm run api:types`) and the fake data by real fetches.

export type EventStatus = "draft" | "published" | "cancelled" | "finished";

export interface ZutroEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  location: string;
  startsAt: string; // ISO date
  endsAt: string;
  capacity: number;
  registered: number; // confirmed seats taken
  waitlist: number;
  checkedIn: number;
  status: EventStatus;
  organizer: string;
  emoji: string;
}

export type TicketStatus = "confirmed" | "waitlisted" | "cancelled";

export interface Ticket {
  id: string;
  eventId: string;
  holderName: string;
  status: TicketStatus;
  waitlistPosition?: number;
}

export type AttendeeStatus = "confirmed" | "waitlisted" | "checked_in";

export interface Attendee {
  ticketId: string;
  name: string;
  email: string;
  status: AttendeeStatus;
  registeredAt: string;
  checkedInAt?: string;
  waitlistPosition?: number;
}
