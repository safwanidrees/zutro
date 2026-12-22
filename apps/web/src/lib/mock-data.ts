// FAKE DATA for building pages before the API exists. Names are made up.
// Replace each export with a call to the API (src/lib/api.ts) as endpoints land.
import type { Attendee, Ticket, ZutroEvent } from "./types";

export const events: ZutroEvent[] = [
  {
    id: "evt-welcome",
    slug: "welcome-back-party",
    title: "Welcome Back Party",
    description:
      "Kick off the semester with music, snacks and new faces. Bring your student ID. Doors open at 19:30, the first 100 people get a free drink.",
    location: "Main Campus, Hall B (basement)",
    startsAt: "2027-02-12T19:30:00+01:00",
    endsAt: "2027-02-13T00:30:00+01:00",
    capacity: 300,
    registered: 287,
    waitlist: 0,
    checkedIn: 142,
    status: "published",
    organizer: "Student Association",
    emoji: "🎉",
  },
  {
    id: "evt-food",
    slug: "international-food-night",
    title: "International Food Night",
    description:
      "Students cook dishes from home and everyone tastes. Bring a dish to share, or just come hungry. Vegetarian options at every table.",
    location: "Student Center, Kitchen Hall",
    startsAt: "2027-02-19T18:00:00+01:00",
    endsAt: "2027-02-19T22:00:00+01:00",
    capacity: 120,
    registered: 120,
    waitlist: 14,
    checkedIn: 0,
    status: "published",
    organizer: "International Students Club",
    emoji: "🍜",
  },
  {
    id: "evt-career",
    slug: "career-talk-first-dev-job",
    title: "Career Talk: Your First Dev Job",
    description:
      "Three alumni talk about landing their first software job: CVs, interviews and side projects that got them hired. Q&A at the end.",
    location: "Lecture Hall 2",
    startsAt: "2027-03-03T17:00:00+01:00",
    endsAt: "2027-03-03T19:00:00+01:00",
    capacity: 80,
    registered: 41,
    waitlist: 0,
    checkedIn: 0,
    status: "published",
    organizer: "Computer Science Society",
    emoji: "💼",
  },
  {
    id: "evt-games",
    slug: "board-game-evening",
    title: "Board Game Evening",
    description: "Draft. Not visible to attendees yet.",
    location: "Library, Group Room 1",
    startsAt: "2027-03-10T18:30:00+01:00",
    endsAt: "2027-03-10T22:00:00+01:00",
    capacity: 40,
    registered: 0,
    waitlist: 0,
    checkedIn: 0,
    status: "draft",
    organizer: "Student Association",
    emoji: "🎲",
  },
];

export const publishedEvents = () => events.filter((e) => e.status === "published");
export const getEventBySlug = (slug: string) => events.find((e) => e.slug === slug);
export const getEventById = (id: string) => events.find((e) => e.id === id);

/** Tickets of the logged-in (fake) user */
export const myTickets: Ticket[] = [
  { id: "tkt-7f3a91", eventId: "evt-welcome", holderName: "Alex Morgan", status: "confirmed" },
  {
    id: "tkt-2c8d44",
    eventId: "evt-food",
    holderName: "Alex Morgan",
    status: "waitlisted",
    waitlistPosition: 3,
  },
];
export const getTicket = (id: string) => myTickets.find((t) => t.id === id);

const FIRST = ["Lena", "Jonas", "Amira", "Noah", "Sofia", "Elias", "Mia", "Luca", "Hannah", "Omar", "Clara", "Finn", "Yara", "Paul", "Zoe", "Karim", "Emma", "Ben", "Nora", "Felix", "Leila", "Tim", "Ida", "Sami"];
const LAST = ["Weber", "Schulz", "Haddad", "Becker", "Rossi", "Wagner", "Novak", "Fischer", "Kaya", "Meyer", "Hoffmann", "Ali", "Klein", "Wolf", "Petrov", "Lang"];

/** Fake attendee list for one event: mix of checked in, confirmed and waitlisted. */
export function getAttendees(eventId: string): Attendee[] {
  const event = getEventById(eventId);
  if (!event) return [];
  const list: Attendee[] = [];
  const shown = Math.min(event.registered, 36);
  const checkedInShown = Math.round((event.checkedIn / Math.max(event.registered, 1)) * shown);
  for (let i = 0; i < shown; i++) {
    const first = FIRST[i % FIRST.length]!;
    const last = LAST[(i * 7) % LAST.length]!;
    const minute = String(10 + (i % 50)).padStart(2, "0");
    list.push({
      ticketId: `tkt-${eventId.slice(4, 8)}${String(i).padStart(3, "0")}`,
      name: `${first} ${last}`,
      email: `${first}.${last}@example.edu`.toLowerCase(),
      status: i < checkedInShown ? "checked_in" : "confirmed",
      registeredAt: `2027-01-${String(5 + (i % 20)).padStart(2, "0")}T12:${minute}:00+01:00`,
      checkedInAt: i < checkedInShown ? `${event.startsAt.slice(0, 11)}19:${minute}:00+01:00` : undefined,
    });
  }
  for (let i = 0; i < Math.min(event.waitlist, 8); i++) {
    const first = FIRST[(i + 11) % FIRST.length]!;
    const last = LAST[(i * 3 + 5) % LAST.length]!;
    list.push({
      ticketId: `tkt-${eventId.slice(4, 8)}w${String(i).padStart(2, "0")}`,
      name: `${first} ${last}`,
      email: `${first}.${last}@example.edu`.toLowerCase(),
      status: "waitlisted",
      waitlistPosition: i + 1,
      registeredAt: `2027-01-28T09:${String(10 + i).padStart(2, "0")}:00+01:00`,
    });
  }
  return list;
}
