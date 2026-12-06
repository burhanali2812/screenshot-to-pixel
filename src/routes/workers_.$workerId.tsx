import { createFileRoute } from "@tanstack/react-router";
import { WorkerDetail } from "@/components/prontogo/workflow";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/workers_/$workerId")({
  head: () => pageMeta("Worker Details", "Review your ProntoGo worker details."),
  component: Page,
});
function Page() {
  const { workerId } = Route.useParams();
  return <WorkerDetail id={workerId} />;
}
