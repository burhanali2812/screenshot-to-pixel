import { createFileRoute } from "@tanstack/react-router";
import { OffersPage } from "@/components/prontogo/workflow";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/offers")({
  head: () =>
    pageMeta(
      "Offers & Assignments",
      "Manage your ProntoGo offers & assignments in the provider workspace.",
    ),
  component: OffersPage,
});
