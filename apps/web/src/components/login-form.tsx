"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { cn } from "./ui/cn";
import { Field, Input } from "./ui/field";

type Mode = "password" | "link";

/** Login screens only. The real login (Argon2 passwords, email links, roles) comes from the security lead. */
export function LoginForm() {
  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "done">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (mode === "password" && password.length < 8) return setError("Password must be at least 8 characters.");
    setStatus("loading");
    await new Promise((r) => setTimeout(r, 700)); // TODO(api): POST /auth/login or /auth/email-link
    setStatus(mode === "link" ? "sent" : "done");
  }

  if (status === "sent") {
    return (
      <Card className="text-center">
        <p className="text-4xl" aria-hidden>
          📬
        </p>
        <p className="mt-3 text-lg font-semibold">Check your inbox</p>
        <p className="mt-1 text-muted">
          We sent a login link to <span className="text-fg">{email}</span>. It works for 15 minutes.
        </p>
        <Button variant="ghost" className="mt-4" onClick={() => setStatus("idle")}>
          Use a different email
        </Button>
      </Card>
    );
  }

  if (status === "done") {
    return (
      <Card className="text-center">
        <p className="text-4xl" aria-hidden>
          👋
        </p>
        <p className="mt-3 text-lg font-semibold">You&apos;re logged in (demo)</p>
        <p className="mt-1 text-muted">Real login arrives when the server is ready.</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-surface-2 p-1" role="tablist">
        {(["password", "link"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={cn(
              "h-10 rounded-xl text-sm font-semibold transition",
              mode === m ? "bg-surface text-fg shadow" : "text-muted",
            )}
          >
            {m === "password" ? "Password" : "Email link"}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Email">
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@b-tu.de"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!error && error.includes("email")}
          />
        </Field>
        {mode === "password" ? (
          <Field label="Password" hint="At least 8 characters">
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error && error.includes("Password")}
            />
          </Field>
        ) : null}
        {error ? (
          <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={status === "loading"}>
          {status === "loading" ? "One moment…" : mode === "password" ? "Log in" : "Send me a login link"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">New here? Logging in creates your account.</p>
    </Card>
  );
}
