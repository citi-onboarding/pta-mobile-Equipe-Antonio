import { Redirect } from "expo-router";

import { LoginScreen, SessionFeedback } from "@/features/auth";
import { useSession } from "@/providers";

export default function LoginRoute() {
  const { status, sessionExpired, signIn, retry } = useSession();

  if (status === "authenticated") return <Redirect href="/" />;
  if (status === "signed-out")
    return <LoginScreen onSignIn={signIn} sessionExpired={sessionExpired} />;

  return <SessionFeedback status={status} onRetry={retry} />;
}
