import { useRouter } from "expo-router";

import { ChurnRiskScreen } from "@/features/churn-risk";

// The route renders the screen and supplies the back navigation (R1). Opened
// directly, with nothing to go back to (a link on the web), back leads home.
export default function ChurnRiskRoute() {
  const router = useRouter();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <ChurnRiskScreen
      onBack={goBack}
      onOpenExample={(code) =>
        router.push({ pathname: "/clientes/[code]", params: { code } })
      }
    />
  );
}
