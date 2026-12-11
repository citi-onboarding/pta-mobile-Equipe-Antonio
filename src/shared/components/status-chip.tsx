import { Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useTokens } from "@/styles/tokens";

type StatusTone = "ok" | "warn" | "bad" | "neutral";

const circle = "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z";
const tones = {
  neutral: {
    fill: "bg-surface-alt",
    text: "text-ink-muted",
    outline: circle,
    mark: "M12 12h0",
  },
  ok: {
    fill: "bg-ok-bg",
    text: "text-ok",
    outline: circle,
    mark: "M8 12l2.5 2.5L16 9",
  },
  warn: {
    fill: "bg-warn-bg",
    text: "text-warn",
    outline: circle,
    mark: "M12 7.5v5M12 16.5h0",
  },
  bad: {
    fill: "bg-bad-bg",
    text: "text-bad",
    outline: "M12 3 22 20.5H2Z",
    mark: "M12 9.5v4.5M12 17.5h0",
  },
};

/** Icon shapes a status can use in place of its tone's default one. */
export const statusGlyphs = {
  pencil: "M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z",
  send: "m22 2-7 20-4-9-9-4Z M22 2 11 13",
  lock: "M5 11h14v10H5z M7 11V7a5 5 0 0 1 10 0v4",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2",
} as const;
export type StatusGlyph = keyof typeof statusGlyphs;

export function StatusIcon({
  tone,
  glyph,
}: {
  tone: StatusTone;
  glyph?: StatusGlyph;
}) {
  const tokens = useTokens();
  const { outline, mark } = tones[tone];

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        testID={`status-chip-icon-${tone}`}
        width={14}
        height={14}
        viewBox="0 0 24 24"
        color={tone === "neutral" ? tokens.inkMuted : tokens[tone]}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {glyph ? (
          <Path d={statusGlyphs[glyph]} />
        ) : (
          <>
            <Path d={outline} />
            <Path d={mark} />
          </>
        )}
      </Svg>
    </View>
  );
}

export function StatusChip({
  tone,
  label,
  glyph,
  testID,
}: {
  tone: StatusTone;
  label: string;
  /** An icon of its own for the status, instead of the tone's. */
  glyph?: StatusGlyph;
  testID?: string;
}) {
  const { fill, text } = tones[tone];

  return (
    <View
      accessible
      accessibilityLabel={label}
      testID={testID}
      className={`min-h-[26px] flex-row items-center gap-1.5 rounded-full px-2.5 ${fill}`}
    >
      <StatusIcon tone={tone} glyph={glyph} />
      <Text
        className={`shrink font-display-semibold text-[13px] leading-4 ${text}`}
      >
        {label}
      </Text>
    </View>
  );
}
