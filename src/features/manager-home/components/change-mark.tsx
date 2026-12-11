import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useTokens } from "@/styles/tokens";

import { DECORATIVE } from "./decorative";

/** An arrow beside the revenue comparison; the sentence already says it. */
export function ChangeMark({ direction }: { direction: "up" | "down" }) {
  const tokens = useTokens();

  return (
    <View testID={`change-${direction}`} {...DECORATIVE}>
      <Svg
        width={14}
        height={14}
        viewBox="0 0 24 24"
        color={tokens.inkMuted}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path
          d={
            direction === "up"
              ? "M12 20V4M5 11l7-7 7 7"
              : "M12 4v16M5 13l7 7 7-7"
          }
        />
      </Svg>
    </View>
  );
}
