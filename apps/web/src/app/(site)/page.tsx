import { EventCard } from "@/components/event-card";
import { ButtonLink } from "@/components/ui/button";
import { publishedEvents } from "@/lib/mock-data";

export default function Home() {
  const events = publishedEvents();
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-accent/20 blur-3xl" />
        <p className="text-sm font-semibold tracking-widest text-accent uppercase">Student events at BTU</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
          Scan. Zutro.
          <br />
          You&apos;re in.
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted">
          Register in seconds, get a QR ticket on your phone, and walk right in. No app to install.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="#events" className="sm:w-auto">
            Browse events
          </ButtonLink>
          <ButtonLink href="/organizer" variant="secondary">
            I&apos;m organizing
          </ButtonLink>
        </div>
      </section>

      <section id="events" className="scroll-mt-24">
        <h2 className="mb-4 text-2xl font-bold">Upcoming events</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>
    </div>
  );
}
