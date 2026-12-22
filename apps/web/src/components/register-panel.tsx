"use client";

import { useState } from "react";
import { Button, ButtonLink } from "./ui/button";
import { Card } from "./ui/card";

type State = "idle" | "loading" | "registered" | "waitlisted";

/** Register / Join waitlist. Sticks to the bottom of the screen on phones so it's always in reach. */
export function RegisterPanel({ isFull, waitlistLength }: { isFull: boolean; waitlistLength: number }) {
  const [state, setState] = useState<State>("idle");

  async function register() {
    setState("loading");
    // TODO(api): POST /events/{id}/register (needs login). Fake a network delay for now.
    await new Promise((r) => setTimeout(r, 700));
    setState(isFull ? "waitlisted" : "registered");
  }

  if (state === "registered") {
    return (
      <Card className="border-success/40 bg-success/10 text-center">
        <p className="text-3xl" aria-hidden>
          ✅
        </p>
        <p className="mt-2 text-xl font-semibold">You&apos;re registered!</p>
        <p className="mt-1 text-muted">Your ticket is ready. We also emailed you.</p>
        <ButtonLink href="/my-tickets" size="lg" className="mt-5">
          Open my ticket
        </ButtonLink>
      </Card>
    );
  }

  if (state === "waitlisted") {
    return (
      <Card className="border-warning/40 bg-warning/10 text-center">
        <p className="text-3xl" aria-hidden>
          ⏳
        </p>
        <p className="mt-2 text-xl font-semibold">You&apos;re #{waitlistLength + 1} on the waitlist</p>
        <p className="mt-1 text-muted">
          If someone cancels, you get their spot automatically and we email you.
        </p>
      </Card>
    );
  }

  return (
    <div className="pb-safe fixed inset-x-0 bottom-[4.25rem] z-10 border-t border-line bg-ink/95 p-4 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:p-0">
      <div className="mx-auto max-w-2xl">
        <Button size="lg" onClick={register} disabled={state === "loading"}>
          {state === "loading" ? "One moment…" : isFull ? "Join waitlist" : "Register for free"}
        </Button>
        {isFull ? (
          <p className="mt-2 text-center text-sm text-muted">{waitlistLength} people are waiting</p>
        ) : null}
      </div>
    </div>
  );
}
