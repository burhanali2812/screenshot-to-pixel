import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/components/prontogo/administration";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/notifications")({
  head: () =>
    pageMeta("Notifications", "Manage your ProntoGo notifications in the provider workspace."),
  component: NotificationsPage,
});
