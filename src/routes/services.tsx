import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/prontogo/services";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/services")({
  head: () =>
    pageMeta("Service Catalog", "Manage your ProntoGo service catalog in the provider workspace."),
  component: ServicesPage,
});
