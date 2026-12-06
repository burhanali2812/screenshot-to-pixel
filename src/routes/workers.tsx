import { createFileRoute } from "@tanstack/react-router";
import { WorkersPage } from "@/components/prontogo/workflow";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/workers")({
  head: () =>
    pageMeta(
      "Worker Management",
      "Manage your ProntoGo worker management in the provider workspace.",
    ),
  component: WorkersPage,
});
