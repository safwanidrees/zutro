"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "./ui/cn";

export const NAV_ITEMS = [
  { href: "/", label: "Events", icon: "🎟️" },
  { href: "/my-tickets", label: "Tickets", icon: "🎫" },
  { href: "/organizer", label: "Organize", icon: "📋" },
  { href: "/scan", label: "Scan", icon: "📷" },
] as const;

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/" || pathname.startsWith("/e/");
  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/my-tickets" && pathname.startsWith("/tickets/"));
}

/** Top links on laptop. Needs <Suspense> around it (reads the URL). */
export function DesktopNav() {
  const pathname = usePathname();
  return <DesktopNavLinks pathname={pathname} />;
}

export function DesktopNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="hidden items-center gap-1 sm:flex">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "rounded-xl px-3 py-2 text-sm font-medium transition",
            isActive(pathname, item.href) ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Bottom tab bar on phones. Needs <Suspense> around it (reads the URL). */
export function MobileTabBar() {
  const pathname = usePathname();
  return <MobileTabBarLinks pathname={pathname} />;
}

export function MobileTabBarLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink/90 backdrop-blur sm:hidden">
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 pt-2 pb-1 text-xs font-medium",
                  active ? "text-accent" : "text-muted",
                )}
                aria-current={active ? "page" : undefined}
              >
                <span className="text-xl" aria-hidden>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
