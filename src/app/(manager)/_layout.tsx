import { Redirect, Stack } from "expo-router";

import { SessionFeedback, SignOutBar } from "@/features/auth";
import { useSession } from "@/providers";

export default function ManagerLayout() {
  const { status, retry, signOut } = useSession();

  if (status === "signed-out") return <Redirect href="/login" />;
  // A stack keeps home mounted under the list, so coming back does not read the
  // numbers again nor move "atualizado às".
  if (status === "authenticated") {
    return (
      <SignOutBar onSignOut={signOut}>
        <Stack screenOptions={{ headerShown: false }} />
      </SignOutBar>
    );
  }

  return <SessionFeedback status={status} onRetry={retry} />;
}
