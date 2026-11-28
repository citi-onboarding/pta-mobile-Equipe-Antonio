import { useRouter } from "expo-router";

import { ManagerHomeScreen } from "@/features/manager-home";

// The route supplies the risk link to the screen.
export default function Index() {
  const router = useRouter();

  return (
    <ManagerHomeScreen onOpenRiskList={() => router.push("/churn-risk")} />
  );
}
