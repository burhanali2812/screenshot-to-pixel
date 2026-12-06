import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/prontogo/administration";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/settings")({
  head: () => pageMeta("Settings", "Manage your ProntoGo settings in the provider workspace."),
  component: SettingsPage,
});
