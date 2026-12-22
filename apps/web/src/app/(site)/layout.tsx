import { SiteHeader, SiteTabBar } from "@/components/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* pb-28 leaves room for the phone tab bar */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:pb-12">{children}</main>
      <SiteTabBar />
    </>
  );
}
