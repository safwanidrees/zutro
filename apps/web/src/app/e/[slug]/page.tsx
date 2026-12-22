import { Suspense } from "react";

// Public event page + register / join waitlist. Owner: frontend.
export default function EventPage({ params }: PageProps<"/e/[slug]">) {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Suspense fallback={<p className="text-zinc-500">Loading event…</p>}>
        <EventDetails params={params} />
      </Suspense>
    </main>
  );
}

async function EventDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <>
      <h1 className="text-2xl font-semibold">Event: {slug}</h1>
      <p className="mt-2 text-zinc-500">TODO: event details, Register button, waitlist state.</p>
    </>
  );
}
