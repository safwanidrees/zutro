import { Suspense } from "react";

// Attendee list + live counter. Owner: web lead. Organizer role only.
export default function Page({ params }: PageProps<"/organizer/events/[eventId]">) {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <Attendees params={params} />
      </Suspense>
    </main>
  );
}

async function Attendees({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return (
    <>
      <h1 className="text-2xl font-semibold">Attendees</h1>
      <p className="mt-2 text-zinc-500">
        TODO: registered / waitlist / checked in for {eventId}, search by name, export CSV, live
        counter.
      </p>
    </>
  );
}
