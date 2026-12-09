import { formatCalendarDate } from "@/shared/utils";

import type { ManagerRiskCustomers } from "../types";
import { IndicatorCard } from "./indicator-card";

const PROVISIONAL_NOTICE = "Nota provisória: dias sem comprar";

export function RiskCard({
  risk,
  onPress,
}: {
  risk: ManagerRiskCustomers | null;
  onPress?: () => void;
}) {
  return (
    <IndicatorCard
      testID="card-risk"
      title="Clientes em risco"
      value={risk ? `${risk.high} alto · ${risk.medium} médio` : "—"}
      detail={
        risk
          ? `calculado em ${formatCalendarDate(risk.scoredOn)}`
          : "não foi possível carregar"
      }
      isSample={false}
      notice={risk?.source === "days_rule" ? PROVISIONAL_NOTICE : undefined}
      onPress={onPress}
      accessibilityHint={
        onPress ? "abre a lista de clientes em risco" : undefined
      }
    />
  );
}
