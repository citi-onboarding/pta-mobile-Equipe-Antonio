import { useRouter } from "expo-router";

import { ManagerHome } from "@/features/manager-home";

// The route supplies the risk link to the screen.
export default function Index() {
  const router = useRouter();

  return <ManagerHome onOpenRiskList={() => router.push("/churn-risk")} />;
}
