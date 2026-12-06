import { createFileRoute } from "@tanstack/react-router";
import { RequestDetail } from "@/components/prontogo/workflow";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/requests_/$requestId")({
  head: () => pageMeta("Request Details", "Review your ProntoGo request details."),
  component: Page,
});
function Page() {
  const { requestId } = Route.useParams();
  return <RequestDetail id={requestId} />;
}
