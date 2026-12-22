"use client";

import { useState } from "react";
import { Button, ButtonLink } from "./ui/button";
import { Card } from "./ui/card";
import { Field, Input, Textarea } from "./ui/field";

type Values = { title: string; date: string; start: string; end: string; location: string; capacity: string; description: string };
type Errors = Partial<Record<keyof Values, string>>;

const empty: Values = { title: "", date: "", start: "19:00", end: "22:00", location: "", capacity: "100", description: "" };

// Same rules as the server (apps/api/app/schemas.py EventCreate), so errors show before sending.
function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.title.trim().length < 3) e.title = "At least 3 characters.";
  if (!v.date) e.date = "Pick a date.";
  if (!v.location.trim()) e.location = "Where is it?";
  const cap = Number(v.capacity);
  if (!Number.isInteger(cap) || cap < 1 || cap > 10000) e.capacity = "A whole number from 1 to 10,000.";
  if (v.end && v.start && v.end <= v.start) e.end = "Must be after the start time (or the next day).";
  return e;
}

export function EventForm() {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setStatus("saving");
    await new Promise((r) => setTimeout(r, 800)); // TODO(api): POST /events
    setStatus("saved");
  }

  if (status === "saved") {
    return (
      <Card className="text-center">
        <p className="text-4xl" aria-hidden>
          🎉
        </p>
        <p className="mt-3 text-xl font-semibold">&ldquo;{values.title}&rdquo; is saved as a draft</p>
        <p className="mt-1 text-muted">Publish it when you&apos;re ready to open registration.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ButtonLink href="/organizer">Back to events</ButtonLink>
          <Button variant="secondary" onClick={() => { setValues(empty); setStatus("idle"); }}>
            Create another
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Card className="space-y-5">
        <Field label="Event name" error={errors.title}>
          <Input value={values.title} onChange={set("title")} placeholder="Welcome Back Party" aria-invalid={!!errors.title} />
        </Field>
        <Field label="Date" error={errors.date}>
          <Input type="date" value={values.date} onChange={set("date")} aria-invalid={!!errors.date} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts" error={errors.start}>
            <Input type="time" value={values.start} onChange={set("start")} />
          </Field>
          <Field label="Ends" error={errors.end}>
            <Input type="time" value={values.end} onChange={set("end")} aria-invalid={!!errors.end} />
          </Field>
        </div>
        <Field label="Place" error={errors.location}>
          <Input value={values.location} onChange={set("location")} placeholder="Main Campus, Hall B" aria-invalid={!!errors.location} />
        </Field>
        <Field label="Capacity" hint="Max people. When it's full, new people join the waitlist." error={errors.capacity}>
          <Input type="number" inputMode="numeric" min={1} value={values.capacity} onChange={set("capacity")} aria-invalid={!!errors.capacity} />
        </Field>
        <Field label="Description" hint="Optional. What should people know or bring?">
          <Textarea value={values.description} onChange={set("description")} maxLength={5000} />
        </Field>
      </Card>
      <Button type="submit" size="lg" disabled={status === "saving"}>
        {status === "saving" ? "Saving…" : "Save event"}
      </Button>
    </form>
  );
}
