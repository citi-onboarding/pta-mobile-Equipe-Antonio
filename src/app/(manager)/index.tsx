import { useIsFocused, useRouter } from "expo-router";

import { ManagerHome } from "@/features/manager-home";
import { NoticesShortcut } from "@/features/notices";

// The route supplies the risk link to the screen.
export default function Index() {
  const router = useRouter();
  const focused = useIsFocused();

  return (
    <ManagerHome
      onOpenRiskList={() => router.push("/churn-risk")}
      noticesShortcut={
        <NoticesShortcut
          key={focused ? "focused" : "unfocused"}
          focused={focused}
          onPress={() => router.push("/notices")}
        />
      }
    />
  );
}
