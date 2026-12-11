import { formatCalendarDate } from "@/shared/utils";

import { countCustomers } from "../summary-text";
import type { ManagerRiskCustomers } from "../types";
import { IndicatorCard } from "./indicator-card";
import { RiskDots } from "./risk-dots";

const PROVISIONAL_NOTICE = "Nota provisória: dias sem comprar";

/**
 * The churn-risk indicator: the aggregates come from the portal (or the
 * stored figures), never from sample data. A failed request keeps the card
 * pressable so the manager can still open the list.
 */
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
      title="Risco de perda"
      value={risk ? countCustomers(risk.high + risk.medium) : "—"}
      detail={
        risk
          ? `${risk.high} alto · ${risk.medium} médio`
          : "não foi possível carregar"
      }
      caption={
        risk ? `calculado em ${formatCalendarDate(risk.scoredOn)}` : undefined
      }
      chart={
        risk ? <RiskDots high={risk.high} medium={risk.medium} /> : undefined
      }
      isSample={false}
      notice={risk?.source === "days_rule" ? PROVISIONAL_NOTICE : undefined}
      action="Ver lista"
      onPress={onPress}
      accessibilityHint={
        onPress ? "abre a lista de clientes em risco" : undefined
      }
    />
  );
}
