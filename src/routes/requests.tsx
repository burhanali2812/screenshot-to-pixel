import { createFileRoute } from "@tanstack/react-router";
import { RequestsPage } from "@/components/prontogo/workflow";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/requests")({
  head: () =>
    pageMeta(
      "Incoming Requests",
      "Manage your ProntoGo incoming requests in the provider workspace.",
    ),
  component: RequestsPage,
});
