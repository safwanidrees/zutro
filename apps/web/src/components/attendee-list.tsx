"use client";

import { useMemo, useState } from "react";
import { formatTime } from "@/lib/format";
import type { Attendee, AttendeeStatus } from "@/lib/types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { cn } from "./ui/cn";
import { Input } from "./ui/field";

type Filter = "all" | AttendeeStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "checked_in", label: "Checked in" },
  { key: "confirmed", label: "Not yet" },
  { key: "waitlisted", label: "Waitlist" },
];

function toCsv(rows: Attendee[]) {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const header = ["Name", "Email", "Status", "Waitlist position", "Registered at", "Checked in at"];
  const lines = rows.map((a) =>
    [a.name, a.email, a.status, a.waitlistPosition?.toString() ?? "", a.registeredAt, a.checkedInAt ?? ""].map(esc).join(","),
  );
  return [header.map(esc).join(","), ...lines].join("\n");
}

export function AttendeeList({ attendees, eventSlug }: { attendees: Attendee[]; eventSlug: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: attendees.length, checked_in: 0, confirmed: 0, waitlisted: 0 };
    for (const a of attendees) c[a.status]++;
    return c;
  }, [attendees]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendees.filter(
      (a) => (filter === "all" || a.status === filter) && (!q || a.name.toLowerCase().includes(q) || a.email.includes(q)),
    );
  }, [attendees, filter, query]);

  function exportCsv() {
    const blob = new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${eventSlug}-attendees.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Attendees</h2>
        <Button variant="secondary" className="h-10 px-4 text-sm" onClick={exportCsv} disabled={shown.length === 0}>
          ⬇ Export CSV
        </Button>
      </div>

      <Input type="search" placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search attendees" />

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={cn(
              "h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition",
              filter === f.key ? "bg-fg text-ink" : "bg-surface-2 text-muted hover:text-fg",
            )}
          >
            {f.label} <span className="opacity-60">{counts[f.key]}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-line py-10 text-center text-muted">No one matches.</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
          {shown.map((a) => (
            <li key={a.ticketId} className="flex items-center gap-3 px-4 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-semibold" aria-hidden>
                {a.name.split(" ").map((p) => p[0]).join("")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{a.name}</p>
                <p className="truncate text-sm text-muted">{a.email}</p>
              </div>
              {a.status === "checked_in" ? (
                <Badge tone="success">✓ {a.checkedInAt ? formatTime(a.checkedInAt) : "In"}</Badge>
              ) : a.status === "waitlisted" ? (
                <Badge tone="warning">#{a.waitlistPosition}</Badge>
              ) : (
                <Badge>Not yet</Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
