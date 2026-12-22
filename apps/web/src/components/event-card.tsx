import Link from "next/link";
import { formatDayNum, formatMonth, formatTime, spotsLeft } from "@/lib/format";
import type { ZutroEvent } from "@/lib/types";
import { Badge } from "./ui/badge";

export function SpotsBadge({ event }: { event: ZutroEvent }) {
  const left = spotsLeft(event);
  if (left === 0) return <Badge tone="warning">Full · waitlist open</Badge>;
  if (left <= 20) return <Badge tone="danger">Only {left} spots left</Badge>;
  return <Badge tone="success">{left} spots left</Badge>;
}

export function DateBlock({ iso }: { iso: string }) {
  return (
    <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-surface-2">
      <span className="text-xs font-semibold text-accent">{formatMonth(iso)}</span>
      <span className="text-2xl font-bold leading-none">{formatDayNum(iso)}</span>
    </div>
  );
}

export function EventCard({ event, href }: { event: ZutroEvent; href?: string }) {
  return (
    <Link
      href={href ?? `/e/${event.slug}`}
      className="flex gap-4 rounded-3xl border border-line bg-surface p-4 transition hover:border-muted/50 active:scale-[0.99]"
    >
      <DateBlock iso={event.startsAt} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="truncate text-lg font-semibold">
          <span aria-hidden>{event.emoji} </span>
          {event.title}
        </p>
        <p className="truncate text-sm text-muted">
          {formatTime(event.startsAt)} · {event.location}
        </p>
        <SpotsBadge event={event} />
      </div>
    </Link>
  );
}
