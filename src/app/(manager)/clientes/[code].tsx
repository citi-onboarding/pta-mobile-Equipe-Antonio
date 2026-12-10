import { useLocalSearchParams, useRouter } from "expo-router";
import { CustomerSheet } from "@/features/customers";
export default function CustomerSheetRoute() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  return (
    <CustomerSheet
      code={code}
      onBack={() =>
        router.canGoBack() ? router.back() : router.replace("/clientes")
      }
    />
  );
}
