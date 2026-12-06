import { createFileRoute } from "@tanstack/react-router";
import { VerificationPage } from "@/components/prontogo/administration";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/verification")({
  head: () =>
    pageMeta(
      "Verification & Documents",
      "Manage your ProntoGo verification & documents in the provider workspace.",
    ),
  component: VerificationPage,
});
