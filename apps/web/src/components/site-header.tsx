import { Suspense } from "react";
import { Logo } from "./logo";
import { DesktopNav, DesktopNavLinks, MobileTabBar, MobileTabBarLinks } from "./nav";
import { ButtonLink } from "./ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ink/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Logo />
        <Suspense fallback={<DesktopNavLinks pathname={null} />}>
          <DesktopNav />
        </Suspense>
        <ButtonLink href="/login" variant="secondary" className="h-10 px-4 text-sm">
          Log in
        </ButtonLink>
      </div>
    </header>
  );
}

export function SiteTabBar() {
  return (
    <Suspense fallback={<MobileTabBarLinks pathname={null} />}>
      <MobileTabBar />
    </Suspense>
  );
}
