import { createFileRoute } from "@tanstack/react-router";
import { PenaltiesPage } from "@/components/prontogo/administration";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/penalties")({
  head: () => pageMeta("Penalties", "Manage your ProntoGo penalties in the provider workspace."),
  component: PenaltiesPage,
});
