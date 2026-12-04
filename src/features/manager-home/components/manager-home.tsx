import { getSampleRiskCustomers } from "../sample-data";
import { useManagerNumbers } from "../hooks/use-manager-numbers";
import { ManagerHomeScreen } from "./manager-home-screen";

/** Connects the presentational overview to portal readings. */
export function ManagerHome({
  onOpenRiskList,
}: {
  onOpenRiskList?: () => void;
}) {
  const { numbers, loading, refreshing, error, retry, refresh } =
    useManagerNumbers();
  const overview = numbers
    ? { ...numbers, riskCustomers: getSampleRiskCustomers(), isSample: false }
    : undefined;

  return (
    <ManagerHomeScreen
      overview={overview}
      loading={loading}
      refreshing={refreshing}
      error={error}
      onRetry={retry}
      onRefresh={refresh}
      onOpenRiskList={onOpenRiskList}
    />
  );
}
