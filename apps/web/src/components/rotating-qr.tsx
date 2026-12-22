"use client";

import { generateToken, secondsUntilNextStep, STEP_SECONDS } from "@zutro/qr";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { demoTicketSecret } from "@/lib/demo-keys";

/**
 * The live ticket: a new QR code every STEP_SECONDS, so a screenshot stops working.
 * Time and crypto only run in the effect (never during render), as Next.js requires.
 */
export function RotatingQr({ eventId, ticketId }: { eventId: string; ticketId: string }) {
  const [token, setToken] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(STEP_SECONDS);

  useEffect(() => {
    let cancelled = false;
    let secret: Uint8Array | null = null;

    const tick = async () => {
      secret ??= await demoTicketSecret(eventId, ticketId); // TODO(api): ticket secret from the server
      const now = Date.now();
      const next = await generateToken(secret, eventId, ticketId, now);
      if (cancelled) return;
      setToken(next);
      setSecondsLeft(secondsUntilNextStep(now));
    };

    void tick();
    const timer = setInterval(() => void tick(), 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [eventId, ticketId]);

  const progress = secondsLeft / STEP_SECONDS;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Black on white: the most reliable contrast for phone cameras */}
      <div className="relative rounded-3xl bg-white p-5 shadow-[0_0_60px_-10px] shadow-accent/40">
        {token ? (
          <QRCodeSVG value={token} size={232} level="M" marginSize={0} aria-label="Your ticket QR code" />
        ) : (
          <div className="size-[232px] animate-pulse rounded-xl bg-zinc-200" aria-label="Loading ticket" />
        )}
      </div>
      <div className="w-full max-w-[272px] space-y-1.5">
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <p className="text-center text-sm text-muted" aria-live="polite">
          New code in {secondsLeft}s · screenshots won&apos;t work
        </p>
      </div>
    </div>
  );
}
