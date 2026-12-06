import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/prontogo/dashboard";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/")({
  head: () =>
    pageMeta(
      "Dashboard",
      "An overview of your ProntoGo services, customer requests, and worker availability.",
    ),
  component: Dashboard,
});
