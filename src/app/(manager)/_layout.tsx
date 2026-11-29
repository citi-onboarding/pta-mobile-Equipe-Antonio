import { Redirect, Stack } from "expo-router";

import { SessionFeedback } from "@/features/auth";
import { useSession } from "@/providers";

export default function ManagerLayout() {
  const { status, retry } = useSession();

  if (status === "signed-out") return <Redirect href="/login" />;
  // A stack keeps home mounted under the list, so coming back does not read the
  // numbers again nor move "atualizado às".
  if (status === "authenticated") {
    return <Stack screenOptions={{ headerShown: false }} />;
  }

  return <SessionFeedback status={status} onRetry={retry} />;
}
