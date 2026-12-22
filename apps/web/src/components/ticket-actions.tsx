"use client";

import { useState } from "react";
import { Button, ButtonLink } from "./ui/button";
import { Card } from "./ui/card";
import { ConfirmDialog } from "./ui/confirm-dialog";

export function TicketActions({ isWaitlist }: { isWaitlist: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  if (cancelled) {
    return (
      <Card className="text-center">
        <p className="text-lg font-semibold">{isWaitlist ? "You left the waitlist" : "Ticket cancelled"}</p>
        <p className="mt-1 text-muted">
          {isWaitlist ? "No problem." : "Thanks! Your spot went to the next person on the waitlist."}
        </p>
        <ButtonLink href="/" variant="secondary" className="mt-4">
          Find other events
        </ButtonLink>
      </Card>
    );
  }

  return (
    <>
      <Button variant="ghost" size="lg" onClick={() => setConfirming(true)}>
        {isWaitlist ? "Leave waitlist" : "Cancel my ticket"}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={isWaitlist ? "Leave the waitlist?" : "Cancel your ticket?"}
        body={
          isWaitlist
            ? "You'll lose your place in line."
            : "Your spot goes to the next person on the waitlist. You can't undo this."
        }
        confirmLabel={isWaitlist ? "Yes, leave" : "Yes, cancel ticket"}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          setCancelled(true); // TODO(api): POST /events/{id}/cancel
        }}
      />
    </>
  );
}
