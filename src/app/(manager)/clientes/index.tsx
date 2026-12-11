import { useRouter } from "expo-router";
import { CustomersScreen } from "@/features/customers";
export default function CustomersRoute() {
  const router = useRouter();
  return (
    <CustomersScreen
      onOpen={(code) =>
        router.push({ pathname: "/clientes/[code]", params: { code } })
      }
    />
  );
}
