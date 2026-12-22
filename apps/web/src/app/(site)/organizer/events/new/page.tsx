import type { Metadata } from "next";
import { EventForm } from "@/components/event-form";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "New event" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="New event" subtitle="Fill in the basics. You can edit everything later." />
      <EventForm />
    </div>
  );
}
