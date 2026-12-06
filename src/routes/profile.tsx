import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/prontogo/administration";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/profile")({
  head: () =>
    pageMeta(
      "Provider Profile",
      "Manage your ProntoGo provider profile in the provider workspace.",
    ),
  component: ProfilePage,
});
