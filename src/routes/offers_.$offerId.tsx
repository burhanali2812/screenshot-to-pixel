import { createFileRoute } from "@tanstack/react-router";
import { OfferDetail } from "@/components/prontogo/workflow";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/offers_/$offerId")({
  head: () => pageMeta("Offer Details", "Review your ProntoGo offer details."),
  component: Page,
});
function Page() {
  const { offerId } = Route.useParams();
  return <OfferDetail id={offerId} />;
}
