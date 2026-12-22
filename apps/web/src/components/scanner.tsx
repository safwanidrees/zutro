"use client";

import { generateToken, STEP_SECONDS, verifyToken } from "@zutro/qr";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { demoEventKey, demoTicketSecret } from "@/lib/demo-keys";
import { cn } from "./ui/cn";

type ScanAttendee = { ticketId: string; name: string; checkedIn: boolean };

type Result =
  | { kind: "welcome"; name: string }
  | { kind: "already"; name: string; at: string }
  | { kind: "invalid"; reason: string };

const REASONS: Record<string, string> = {
  expired: "Old code: looks like a screenshot",
  bad_signature: "Fake or edited code",
  wrong_event: "Ticket is for another event",
  malformed: "Not a Zutro ticket",
  unknown: "Ticket not on the list",
};

// --- online / offline, straight from the browser ---
function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}
const useOnline = () => useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);

const timeNow = () =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(new Date());

export function Scanner({
  event,
  attendees,
}: {
  event: { id: string; title: string; registered: number; checkedIn: number };
  attendees: ScanAttendee[];
}) {
  const online = useOnline();
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState(0); // scans waiting to sync
  // Local "already scanned" list: ticketId → time. TODO(week 4): persist in IndexedDB.
  const checkedIn = useRef(new Map(attendees.filter((a) => a.checkedIn).map((a) => [a.ticketId, "earlier"])));
  const [count, setCount] = useState(event.checkedIn); // TODO(api): live count from sync
  const lastAccepted = useRef<string | null>(null);
  const names = useRef(new Map(attendees.map((a) => [a.ticketId, a.name])));

  // Back online → push pending scans. TODO(api): POST /scanner/sync
  useEffect(() => {
    const flush = () => setTimeout(() => setPending(0), 1200);
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, []);

  // Hide the result after a moment so the next person can step up
  useEffect(() => {
    if (!result) return;
    const t = setTimeout(() => setResult(null), result.kind === "welcome" ? 1800 : 3000);
    return () => clearTimeout(t);
  }, [result]);

  /** The real check: signature + age (offline, @zutro/qr), then the local double-scan list. */
  const handleCode = useCallback(
    async (token: string) => {
      const verdict = await verifyToken(token, await demoEventKey(event.id), event.id);
      let next: Result;
      if (!verdict.ok) {
        next = { kind: "invalid", reason: REASONS[verdict.reason] ?? "Not valid" };
      } else {
        const name = names.current.get(verdict.ticketId);
        const seenAt = checkedIn.current.get(verdict.ticketId);
        if (!name) next = { kind: "invalid", reason: REASONS.unknown! };
        else if (seenAt) next = { kind: "already", name, at: seenAt };
        else {
          checkedIn.current.set(verdict.ticketId, timeNow());
          lastAccepted.current = verdict.ticketId;
          setCount((c) => c + 1);
          if (!navigator.onLine) setPending((p) => p + 1);
          next = { kind: "welcome", name };
        }
      }
      navigator.vibrate?.(next.kind === "welcome" ? 80 : [120, 60, 120]);
      setResult(next);
    },
    [event.id],
  );

  // --- DEMO: make codes like a real phone would, until the camera lands (week 3) ---
  async function demo(kind: "valid" | "screenshot" | "again" | "fake") {
    const fresh = attendees.find((a) => !checkedIn.current.has(a.ticketId));
    const ticketId = kind === "again" ? (lastAccepted.current ?? attendees[0]!.ticketId) : (fresh ?? attendees[0]!).ticketId;
    const secret = await demoTicketSecret(event.id, ticketId);
    const when = kind === "screenshot" ? Date.now() - 6 * STEP_SECONDS * 1000 : Date.now();
    let token = await generateToken(secret, event.id, ticketId, when);
    if (kind === "fake") token = token.slice(0, -4) + "AAAA";
    await handleCode(token);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-black text-white">
      {/* Status bar */}
      <header className="flex items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <Link href="/" className="text-sm text-muted" aria-label="Exit scanner">
          ✕
        </Link>
        <p className="truncate font-semibold">{event.title}</p>
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
            online ? "bg-success/15 text-success" : "bg-warning/15 text-warning",
          )}
        >
          <span className={cn("size-1.5 rounded-full", online ? "bg-success" : "bg-warning")} />
          {online ? "Online" : "Offline"}
        </span>
      </header>

      <div className="mx-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/5 px-4 py-3">
          <p className="text-xs text-muted">Checked in</p>
          <p className="text-2xl font-bold tabular-nums">
            {count} <span className="text-base text-muted">/ {event.registered}</span>
          </p>
        </div>
        <div className={cn("rounded-2xl px-4 py-3", pending ? "bg-warning/15" : "bg-white/5")}>
          <p className="text-xs text-muted">Waiting to sync</p>
          <p className={cn("text-2xl font-bold tabular-nums", pending > 0 && "text-warning")}>
            {pending ? `${pending} scans` : "All synced"}
          </p>
        </div>
      </div>

      {/* Camera viewfinder. TODO(week 3): live camera + QR reading */}
      <div className="relative mx-4 mt-4 flex flex-1 items-center justify-center overflow-hidden rounded-3xl bg-white/5">
        <div className="relative size-60">
          {["top-0 left-0 border-t-4 border-l-4 rounded-tl-3xl", "top-0 right-0 border-t-4 border-r-4 rounded-tr-3xl", "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-3xl"].map((c) => (
            <span key={c} className={cn("absolute size-12 border-accent", c)} />
          ))}
          <span className="absolute inset-x-4 top-1/2 h-0.5 animate-pulse bg-accent/70" />
        </div>
        <p className="absolute bottom-4 text-sm text-muted">Point the camera at the ticket</p>
      </div>

      {/* Demo controls */}
      <div className="pb-safe space-y-2 px-4 pt-4">
        <p className="text-center text-xs text-muted">Demo: real ticket checks, fake camera</p>
        <div className="grid grid-cols-2 gap-2">
          <DemoButton onClick={() => demo("valid")}>✅ Valid ticket</DemoButton>
          <DemoButton onClick={() => demo("again")}>🔁 Same again</DemoButton>
          <DemoButton onClick={() => demo("screenshot")}>📸 Screenshot</DemoButton>
          <DemoButton onClick={() => demo("fake")}>🚫 Fake code</DemoButton>
        </div>
      </div>

      {result ? <ResultOverlay result={result} onDismiss={() => setResult(null)} /> : null}
    </div>
  );
}

function DemoButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-12 rounded-2xl bg-white/10 text-sm font-semibold transition active:scale-95 active:bg-white/20"
    >
      {children}
    </button>
  );
}

/** Big and obvious: readable from a meter away, in a dark hall. */
function ResultOverlay({ result, onDismiss }: { result: Result; onDismiss: () => void }) {
  const ok = result.kind === "welcome";
  return (
    <button
      type="button"
      onClick={onDismiss}
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-8 text-center",
        ok ? "bg-success" : "bg-danger",
      )}
      role="alert"
    >
      <span className="text-8xl" aria-hidden>
        {ok ? "✓" : "✕"}
      </span>
      {result.kind === "welcome" ? (
        <>
          <p className="text-4xl font-bold">Welcome!</p>
          <p className="text-2xl font-semibold">{result.name}</p>
        </>
      ) : result.kind === "already" ? (
        <>
          <p className="text-4xl font-bold">Already scanned</p>
          <p className="text-xl">
            {result.name} · {result.at === "earlier" ? "earlier tonight" : `at ${result.at}`}
          </p>
        </>
      ) : (
        <>
          <p className="text-4xl font-bold">Not valid</p>
          <p className="text-xl">{result.reason}</p>
        </>
      )}
      <span className="mt-6 text-sm opacity-80">Tap to scan the next ticket</span>
    </button>
  );
}
