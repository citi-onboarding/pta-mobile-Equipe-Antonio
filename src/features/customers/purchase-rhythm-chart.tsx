import { Text, View } from "react-native";
import Svg, { Circle, Line, Rect, Text as SvgText } from "react-native-svg";

import { useTokens } from "@/styles/tokens";
import type { Rhythm } from "./rhythm-data";

const WIDTH = 320;
const HEIGHT = 140;
const X0 = 8;
const X1 = 310;
const AXIS_Y = 50;
const TICK_END = AXIS_Y + 14;
const BOLETO_CENTER = 122;
const SPAN = X1 - X0;
const MONTHS = 6;
// The window starts in June; ticks mark the start of the following months.
const months = ["jul", "ago", "set", "out", "nov"] as const;

const legend = [
  {
    key: "buy",
    cls: "bg-azul/55",
    round: true,
    text: "compra (tamanho = valor)",
  },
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
  const since = rhythm.daysSincePurchase;
  const radius = (amount: number) => 3 + 9 * Math.sqrt(amount / biggest);
  const boletoFill = {
    paid: tokens.prata,
    "late-paid": tokens.warn,
    overdue: tokens.bad,
  } as const;
  const lastX = last ? X0 + last.position * SPAN : X0;
  return (
    <View accessible accessibilityLabel={label} className="gap-3">
      <View>
        <Svg
          aria-hidden
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          style={{ aspectRatio: WIDTH / HEIGHT }}
        >
          <SvgText
            x={X0}
            y={12}
            fontSize={9}
            letterSpacing={2}
            fontWeight="700"
            fill={tokens.inkMuted}
          >
            COMPRAS
          </SvgText>
          <Line
            x1={X0}
            x2={X1}
            y1={AXIS_Y}
            y2={AXIS_Y}
            stroke={tokens.line}
            strokeWidth={1.5}
          />
          <Line
            x1={X1}
            x2={X1}
            y1={4}
            y2={HEIGHT - 4}
            stroke={tokens.inkMuted}
            strokeWidth={1}
          />
          {months.map((month, index) => (
            <Line
              key={month}
              x1={X0 + ((index + 1) / MONTHS) * SPAN}
              x2={X0 + ((index + 1) / MONTHS) * SPAN}
              y1={AXIS_Y + 8}
              y2={AXIS_Y + 14}
              stroke={tokens.inkMuted}
              strokeWidth={1}
            />
          ))}
          {rhythm.purchases.map((purchase, index) => (
            <Circle
              key={index}
              cx={X0 + purchase.position * SPAN}
              cy={AXIS_Y}
              r={radius(purchase.amount)}
              fill={tokens.azul}
              opacity={0.55}
            />
          ))}
          {last && since ? (
            <>
              <Line
                x1={lastX}
                x2={X1}
                y1={AXIS_Y}
                y2={AXIS_Y}
                stroke={tokens.warn}
                strokeWidth={2}
                strokeDasharray="1 4"
                strokeLinecap="round"
              />
              <Circle cx={X1} cy={AXIS_Y} r={6} fill={tokens.warn} />
              <SvgText
                x={X1 + 4}
                y={AXIS_Y - 14}
                fontSize={10}
                fontWeight="700"
                textAnchor="end"
                fill={tokens.warn}
              >
                {`${since} dias sem compra`}
              </SvgText>
            </>
          ) : null}
          <SvgText
            x={X0}
            y={BOLETO_CENTER - 24}
            fontSize={9}
            letterSpacing={2}
            fontWeight="700"
            fill={tokens.inkMuted}
          >
            BOLETOS
          </SvgText>
          {rhythm.boletos.map((boleto, index) => {
            const height = boleto.state === "overdue" ? 20 : 14;
            return (
              <Rect
                key={index}
                x={Math.min(X1 - 5, X0 + boleto.position * SPAN - 2.5)}
                y={BOLETO_CENTER - height / 2}
                width={5}
                height={height}
                rx={2.5}
                fill={boletoFill[boleto.state]}
              />
            );
          })}
        </Svg>
        <View
          testID="rhythm-months"
          pointerEvents="none"
          className="absolute inset-x-0"
          style={{ top: `${((TICK_END + 1) / HEIGHT) * 100}%` }}
        >
          {months.map((month, index) => (
            <Text
              key={month}
              className="absolute w-10 text-center font-sans text-xs text-ink-muted"
              style={{
                left: `${((X0 + ((index + 1) / MONTHS) * SPAN) / WIDTH) * 100}%`,
                marginLeft: -20,
              }}
            >
              {month}
            </Text>
          ))}
        </View>
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
        {legend.map(({ key, cls, round, text }) => (
          <View key={key} className="flex-row items-center gap-1.5">
            <View
              className={`${round ? "size-3 rounded-full" : "h-3.5 w-2 rounded-full"} ${cls}`}
            />
            <Text className="font-sans text-xs text-ink-muted">{text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
