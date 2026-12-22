import { Suspense } from "react";

// Attendee ticket: rotating QR (uses @zutro/qr generateToken every STEP_SECONDS). Owner: frontend, with security review.
export default function TicketPage({ params }: PageProps<"/tickets/[ticketId]">) {
  return (
    <main className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-semibold">Your ticket</h1>
      <Suspense fallback={<p className="mt-2 text-zinc-500">Loading ticket…</p>}>
        <Ticket params={params} />
      </Suspense>
    </main>
  );
}

async function Ticket({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  return <p className="mt-2 text-zinc-500">TODO: rotating QR for ticket {ticketId}</p>;
}
