import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <EmptyState emoji="🧭" title="We couldn't find that page">
      <p className="text-muted">The event or ticket may have been removed.</p>
      <ButtonLink href="/">See all events</ButtonLink>
    </EmptyState>
  );
}
