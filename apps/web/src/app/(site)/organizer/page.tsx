import type { Metadata } from "next";
import Link from "next/link";
import { DateBlock } from "@/components/event-card";
import { PageTitle } from "@/components/page-title";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { formatTime } from "@/lib/format";
import { events } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Organizer" };

// Organizer role only: the security lead adds the server-side check.
export default function OrganizerDashboard() {
  const all = events; // TODO(api): GET /organizer/events
  const published = all.filter((e) => e.status === "published");
  const totalRegistered = published.reduce((n, e) => n + e.registered, 0);
  const totalWaitlist = published.reduce((n, e) => n + e.waitlist, 0);

  return (
    <div className="space-y-8">
      <PageTitle
        title="Your events"
        subtitle="Create events, watch registrations and check-ins live."
        action={
          <ButtonLink href="/organizer/events/new" className="hidden sm:inline-flex">
            + New event
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Live events" value={published.length} />
        <Stat label="Registered" value={totalRegistered} />
        <Stat label="Waitlist" value={totalWaitlist} />
      </div>

      <ButtonLink href="/organizer/events/new" size="lg" className="sm:hidden">
        + New event
      </ButtonLink>

      <ul className="space-y-3">
        {all.map((event) => {
          const pct = Math.round((event.registered / event.capacity) * 100);
          return (
            <li key={event.id}>
              <Link
                href={`/organizer/events/${event.id}`}
                className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 transition hover:border-muted/50"
              >
                <DateBlock iso={event.startsAt} />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-lg font-semibold">{event.title}</p>
                    {event.status === "draft" ? <Badge>Draft</Badge> : null}
                  </div>
                  <p className="truncate text-sm text-muted">
                    {formatTime(event.startsAt)} · {event.registered}/{event.capacity} registered
                    {event.waitlist ? ` · ${event.waitlist} waiting` : ""}
                  </p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <span className="text-2xl text-muted" aria-hidden>
                  ›
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
