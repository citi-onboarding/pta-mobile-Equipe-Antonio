import { Redirect, Stack } from "expo-router";

import { SessionFeedback, ManagerShell, SignOutFailed } from "@/features/auth";
import { OfflineFigures } from "@/features/manager-home";
import { NoticesProvider } from "@/features/notices";
import { useSession } from "@/providers";

export default function ManagerLayout() {
  const { status, retry, signOut } = useSession();

  if (status === "signed-out") return <Redirect href="/login" />;
  // A stack keeps home mounted under the list, so coming back does not read the
  // numbers again nor move "atualizado às".
  if (status === "authenticated") {
    return (
      <ManagerShell onSignOut={signOut}>
        <NoticesProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </NoticesProvider>
      </ManagerShell>
    );
  }

  if (status === "sign-out-failed")
    return <SignOutFailed onSignOut={signOut} />;

  if (status === "offline") {
    return (
      <OfflineFigures
        onRetry={retry}
        fallback={<SessionFeedback status={status} onRetry={retry} />}
      />
    );
  }
  return <SessionFeedback status={status} onRetry={retry} />;
}
