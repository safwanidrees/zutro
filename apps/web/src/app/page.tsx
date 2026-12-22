import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-5xl font-bold tracking-tight">Zutro 🎟️</h1>
      <p className="text-xl text-zinc-500">Scan. Zutro. You&apos;re in.</p>
      <Link href="/organizer" className="rounded-full bg-black px-6 py-3 font-medium text-white dark:bg-white dark:text-black">
        Organizer dashboard
      </Link>
    </main>
  );
}
