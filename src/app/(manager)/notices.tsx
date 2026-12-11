import { useRouter } from "expo-router";

import { NoticesScreen } from "@/features/notices";

export default function NoticesRoute() {
  const router = useRouter();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return <NoticesScreen onBack={goBack} />;
}
