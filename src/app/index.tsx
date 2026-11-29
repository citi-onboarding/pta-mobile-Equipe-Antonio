import { useRouter } from "expo-router";

import { ManagerHomeScreen } from "@/features/manager-home";

// The route imports the screen through the feature's public API (R3) and
// renders it, supplying where the risk indicator leads. Nothing else belongs
// here.
export default function Index() {
  const router = useRouter();

  return (
    <ManagerHomeScreen onOpenRiskList={() => router.push("/churn-risk")} />
  );
}
