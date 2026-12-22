import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AttendeeList } from "@/components/attendee-list";
import { PageTitle } from "@/components/page-title";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { formatWhen } from "@/lib/format";
import { events, getAttendees, getEventById } from "@/lib/mock-data";

export function generateStaticParams() {
  return events.map((e) => ({ eventId: e.id }));
}

export default function EventAdminPage({ params }: PageProps<"/organizer/events/[eventId]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface" aria-label="Loading" />}>
      <EventAdmin params={params} />
    </Suspense>
  );
}

async function EventAdmin({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = getEventById(eventId); // TODO(api): GET /organizer/events/{id}
  if (!event) notFound();
  const attendees = getAttendees(event.id); // TODO(api): GET /organizer/events/{id}/attendees
  const pct = Math.round((event.checkedIn / Math.max(event.registered, 1)) * 100);

  return (
    <div className="space-y-6">
      <ButtonLink href="/organizer" variant="ghost" className="-ml-3 h-10 px-3 text-sm">
        ‹ All events
      </ButtonLink>
      <PageTitle
        title={event.title}
        subtitle={
          <>
            {formatWhen(event.startsAt)} · {event.location}{" "}
            {event.status === "draft" ? <Badge>Draft</Badge> : <Badge tone="success">Published</Badge>}
          </>
        }
      />

      {/* Live counter: checked in vs registered */}
      <div className="rounded-3xl border border-accent/30 bg-accent/5 p-5">
        <div className="flex items-center justify-between">
          <p className="font-semibold">Checked in</p>
          <span className="flex items-center gap-2 text-sm text-accent">
            <span className="size-2 animate-pulse rounded-full bg-accent" /> Live
          </span>
        </div>
        <p className="mt-2 text-5xl font-bold tabular-nums">
          {event.checkedIn}
          <span className="text-2xl text-muted"> / {event.registered}</span>
        </p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Capacity" value={event.capacity} />
        <Stat label="Registered" value={event.registered} />
        <Stat label="Waitlist" value={event.waitlist} />
      </div>

      <AttendeeList attendees={attendees} eventSlug={event.slug} />
    </div>
  );
}
