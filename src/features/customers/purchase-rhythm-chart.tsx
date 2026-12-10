import { Text, View } from "react-native";
import Svg, { Circle, Rect, Text as SvgText } from "react-native-svg";

import { useTokens } from "@/styles/tokens";
import type { Rhythm } from "./rhythm-data";

const WIDTH = 320;
const HEIGHT = 112;
const PURCHASE_Y = 52;
const BOLETO_Y = 92;
const months = ["jun", "jul", "ago", "set", "out", "nov"] as const;

const legend = [
  { key: "buy", cls: "bg-azul", round: true, text: "compra (tamanho = valor)" },
  { key: "paid", cls: "bg-prata", round: false, text: "pago em dia" },
  { key: "late", cls: "bg-warn", round: false, text: "pago com atraso" },
  { key: "bad", cls: "bg-bad", round: false, text: "vencido" },
];

export function PurchaseRhythmChart({
  rhythm,
  label,
}: {
  rhythm: Rhythm;
  label: string;
}) {
  const tokens = useTokens();
  const biggest = Math.max(1, ...rhythm.purchases.map(({ amount }) => amount));
  const last = rhythm.purchases.at(-1);
  const boletoFill = {
    paid: tokens.prata,
    "late-paid": tokens.warn,
    overdue: tokens.bad,
  } as const;
  return (
    <View accessible accessibilityLabel={label} className="gap-2">
      <Svg
        aria-hidden
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        style={{ aspectRatio: WIDTH / HEIGHT }}
      >
        <SvgText x={0} y={10} fontSize={9} fill={tokens.inkMuted}>
          COMPRAS
        </SvgText>
        <SvgText x={0} y={76} fontSize={9} fill={tokens.inkMuted}>
          BOLETOS
        </SvgText>
        {rhythm.purchases.map((purchase, index) => {
          const isLast = purchase === last && rhythm.daysSincePurchase !== null;
          return (
            <Circle
              key={index}
              cx={purchase.position * WIDTH}
              cy={PURCHASE_Y}
              r={3 + 7 * Math.sqrt(purchase.amount / biggest)}
              fill={isLast ? tokens.warn : tokens.azul}
              opacity={isLast ? 1 : 0.8}
            />
          );
        })}
        {last && rhythm.daysSincePurchase ? (
          <SvgText
            x={WIDTH - 2}
            y={30}
            fontSize={9}
            textAnchor="end"
            fill={tokens.warn}
          >
            {`${rhythm.daysSincePurchase} dias sem compra`}
          </SvgText>
        ) : null}
        {rhythm.boletos.map((boleto, index) => (
          <Rect
            key={index}
            x={Math.min(WIDTH - 4, boleto.position * WIDTH - 2)}
            y={BOLETO_Y}
            width={4}
            height={boleto.state === "overdue" ? 18 : 14}
            rx={1}
            fill={boletoFill[boleto.state]}
          />
        ))}
      </Svg>
      <View testID="rhythm-months" className="flex-row">
        {months.map((month) => (
          <Text
            key={month}
            className="flex-1 text-center font-sans text-xs text-ink-muted"
          >
            {month}
          </Text>
        ))}
      </View>
      <View className="flex-row flex-wrap gap-x-3 gap-y-1">
        {legend.map(({ key, cls, round, text }) => (
          <View key={key} className="flex-row items-center gap-1.5">
            <View
              className={`size-2.5 ${round ? "rounded-full" : "rounded-sm"} ${cls}`}
            />
            <Text className="font-sans text-xs text-ink-muted">{text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
