import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
      <span className="grid size-8 place-items-center rounded-xl bg-accent text-accent-fg" aria-hidden>
        Z
      </span>
      Zutro
    </Link>
  );
}
