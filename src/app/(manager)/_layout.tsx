import { Redirect, Slot } from "expo-router";

import { SessionFeedback } from "@/features/auth";
import { useSession } from "@/providers";

export default function ManagerLayout() {
  const { status, retry } = useSession();

  if (status === "signed-out") return <Redirect href="/login" />;
  if (status === "authenticated") return <Slot />;

  return <SessionFeedback status={status} onRetry={retry} />;
}
