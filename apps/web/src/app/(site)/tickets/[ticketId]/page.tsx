import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RotatingQr } from "@/components/rotating-qr";
import { TicketActions } from "@/components/ticket-actions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDay, formatTime } from "@/lib/format";
import { getEventById, getTicket, myTickets } from "@/lib/mock-data";

export function generateStaticParams() {
  return myTickets.map((t) => ({ ticketId: t.id }));
}

export default function TicketPage({ params }: PageProps<"/tickets/[ticketId]">) {
  return (
    <div className="mx-auto max-w-md">
      <Suspense fallback={<div className="h-[520px] animate-pulse rounded-3xl bg-surface" aria-label="Loading ticket" />}>
        <TicketView params={params} />
      </Suspense>
    </div>
  );
}

async function TicketView({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  const ticket = getTicket(ticketId); // TODO(api): GET /tickets/{id} (+ save for offline)
  const event = ticket && getEventById(ticket.eventId);
  if (!ticket || !event) notFound();

  return (
    <div className="space-y-5">
      {/* The ticket: a card with a perforated edge */}
      <Card className="overflow-hidden p-0">
        <div className="space-y-1 p-6 text-center">
          <p className="text-sm font-semibold text-accent">{event.organizer}</p>
          <h1 className="text-2xl font-bold tracking-tight">{event.title}</h1>
          <p className="text-muted">
            {formatDay(event.startsAt)} · {formatTime(event.startsAt)} · {event.location}
          </p>
        </div>
        <div className="relative border-t-2 border-dashed border-line">
          <span className="absolute -top-3 -left-3 size-6 rounded-full bg-ink" />
          <span className="absolute -top-3 -right-3 size-6 rounded-full bg-ink" />
        </div>
        <div className="p-6">
          {ticket.status === "confirmed" ? (
            <RotatingQr eventId={event.id} ticketId={ticket.id} />
          ) : (
            <div className="space-y-2 py-8 text-center">
              <p className="text-5xl" aria-hidden>
                ⏳
              </p>
              <p className="text-xl font-semibold">You&apos;re #{ticket.waitlistPosition} on the waitlist</p>
              <p className="text-muted">Your QR code appears here as soon as a spot opens up. We&apos;ll email you.</p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line px-6 py-4 text-sm">
          <span className="text-muted">{ticket.holderName}</span>
          {ticket.status === "confirmed" ? <Badge tone="success">Valid</Badge> : <Badge tone="warning">Waitlist</Badge>}
        </div>
      </Card>

      {ticket.status === "confirmed" ? (
        <p className="text-center text-sm text-muted">💡 Turn your screen brightness up at the door.</p>
      ) : null}

      <TicketActions isWaitlist={ticket.status === "waitlisted"} />
    </div>
  );
}
