import { Redirect } from "expo-router";

import { LoginScreen, SessionFeedback, SignOutFailed } from "@/features/auth";
import { useSession } from "@/providers";

export default function LoginRoute() {
  const { status, sessionExpired, signIn, signOut, retry } = useSession();

  if (status === "authenticated") return <Redirect href="/" />;
  if (status === "signed-out")
    return <LoginScreen onSignIn={signIn} sessionExpired={sessionExpired} />;

  if (status === "sign-out-failed")
    return <SignOutFailed onSignOut={signOut} />;

  return <SessionFeedback status={status} onRetry={retry} />;
}
