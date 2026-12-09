import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Rect,
  Circle,
  Stop,
} from "react-native-svg";

import { useTokens } from "@/styles/tokens";

export function LoginScene() {
  const palette = useTokens();
  return (
    <Animated.View
      testID="login-scene"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}
      className="h-40 w-full overflow-hidden"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 156"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id="login-sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.surface} />
            <Stop offset="1" stopColor={palette.surfaceAlt} />
          </LinearGradient>
          <LinearGradient id="login-light" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={palette.energia} stopOpacity={0.65} />
            <Stop offset="1" stopColor={palette.energia} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={390} height={156} fill="url(#login-sky)" />
        <Path
          d="M0 107V87h17V67h21v40h13V78h19V50h22v57h21V79h17V57h25v50h15V71h27v36h19V47h19v60h15V57h24v50h17V79h27v28h14V65h26v42h18V82h14v25z"
          fill={palette.line}
        />
        <Path d="M0 107h390v49H0z" fill={palette.surfaceAlt} />
        <Path
          d="M0 139h390m-345-12h45m55 0h45m55 0h45m55 0h45"
          stroke={palette.prata}
          strokeWidth={1.5}
        />
        <Path d="M244 115l108-9v21l-108-9z" fill="url(#login-light)" />
        <Rect
          x={113}
          y={89}
          width={98}
          height={31}
          rx={3}
          fill={palette.azul}
        />
        <Path d="M213 97h19l16 14v10h-35z" fill={palette.prataForte} />
        <Path d="M220 99h10l10 10h-20z" fill={palette.surfaceRaised} />
        <Path d="M165 92l-12 14h12l-6 11 17-16h-12z" fill={palette.onAzul} />
        <Circle cx={134} cy={122} r={7} fill={palette.ink} />
        <Circle cx={226} cy={122} r={7} fill={palette.ink} />
      </Svg>
    </Animated.View>
  );
}
