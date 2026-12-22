import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SpotsBadge } from "@/components/event-card";
import { RegisterPanel } from "@/components/register-panel";
import { Card } from "@/components/ui/card";
import { formatDay, formatTime, spotsLeft } from "@/lib/format";
import { events, getEventBySlug } from "@/lib/mock-data";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export default function EventPage({ params }: PageProps<"/e/[slug]">) {
  return (
    <Suspense fallback={<EventSkeleton />}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = getEventBySlug(slug); // TODO(api): GET /events/{slug}
  if (!event || event.status !== "published") notFound();

  const left = spotsLeft(event);
  const filled = Math.min(100, (event.registered / event.capacity) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-24 sm:pb-0">
      <div className="space-y-3">
        <p className="text-6xl" aria-hidden>
          {event.emoji}
        </p>
        <p className="text-sm font-semibold text-accent">{event.organizer}</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{event.title}</h1>
        <SpotsBadge event={event} />
      </div>

      <Card className="grid gap-4 sm:grid-cols-2">
        <Info icon="📅" label="When">
          {formatDay(event.startsAt)}, {formatTime(event.startsAt)}–{formatTime(event.endsAt)}
        </Info>
        <Info icon="📍" label="Where">
          {event.location}
        </Info>
      </Card>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted">
            {event.registered} / {event.capacity} registered
          </span>
          <span className="font-medium">{left === 0 ? `${event.waitlist} on waitlist` : `${left} left`}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-2">
          <div className={left === 0 ? "h-full bg-warning" : "h-full bg-accent"} style={{ width: `${filled}%` }} />
        </div>
      </div>

      <p className="leading-relaxed text-muted">{event.description}</p>

      <RegisterPanel isFull={left === 0} waitlistLength={event.waitlist} />
    </div>
  );
}

function Info({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="text-2xl" aria-hidden>
        {icon}
      </span>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="font-medium">{children}</p>
      </div>
    </div>
  );
}

function EventSkeleton() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse space-y-6" aria-label="Loading event">
      <div className="size-16 rounded-2xl bg-surface" />
      <div className="h-10 w-3/4 rounded-xl bg-surface" />
      <div className="h-24 rounded-3xl bg-surface" />
      <div className="h-32 rounded-3xl bg-surface" />
    </div>
  );
}
