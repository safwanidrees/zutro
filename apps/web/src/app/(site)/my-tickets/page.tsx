import type { Metadata } from "next";
import Link from "next/link";
import { DateBlock } from "@/components/event-card";
import { PageTitle } from "@/components/page-title";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatTime } from "@/lib/format";
import { getEventById, myTickets } from "@/lib/mock-data";

export const metadata: Metadata = { title: "My tickets" };

export default function MyTicketsPage() {
  const tickets = myTickets; // TODO(api): GET /me/tickets (and cache for offline)

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="My tickets" subtitle="Open a ticket at the door and show the QR code." />
      {tickets.length === 0 ? (
        <EmptyState emoji="🎫" title="No tickets yet">
          <ButtonLink href="/">Find an event</ButtonLink>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {tickets.map((ticket) => {
            const event = getEventById(ticket.eventId);
            if (!event) return null;
            return (
              <li key={ticket.id}>
                <Link
                  href={`/tickets/${ticket.id}`}
                  className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 transition hover:border-muted/50"
                >
                  <DateBlock iso={event.startsAt} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="truncate text-lg font-semibold">{event.title}</p>
                    <p className="truncate text-sm text-muted">
                      {formatTime(event.startsAt)} · {event.location}
                    </p>
                    {ticket.status === "confirmed" ? (
                      <Badge tone="success">Ticket ready</Badge>
                    ) : (
                      <Badge tone="warning">Waitlist #{ticket.waitlistPosition}</Badge>
                    )}
                  </div>
                  <span className="text-2xl text-muted" aria-hidden>
                    ›
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
