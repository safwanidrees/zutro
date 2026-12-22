import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm space-y-6 pt-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Welcome to Zutro</h1>
        <p className="mt-2 text-muted">Log in or create an account with your email.</p>
      </div>
      <LoginForm />
    </div>
  );
}
