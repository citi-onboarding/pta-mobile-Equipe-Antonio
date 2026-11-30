import { Platform, View } from "react-native";
import Svg, { G, Path, Rect } from "react-native-svg";

import artwork from "@/styles/brand/logo-paths.json";
import { useTokens } from "@/styles/tokens";

const minimumWordmarkWidth = 64;
const minimumTaglineWidth = 120;

export function Logo({
  width,
  withTagline = false,
}: {
  width: number;
  withTagline?: boolean;
}) {
  const { azul, ink, prataForte } = useTokens();
  const { parts } = artwork;
  const symbolOnly = width < minimumWordmarkWidth;
  const showTagline = withTagline && width >= minimumTaglineWidth;
  const name = showTagline ? "DistriLux, materiais elétricos" : "DistriLux";
  const accessibility =
    Platform.OS === "web"
      ? { role: "img" as const, "aria-label": name }
      : {
          accessible: true,
          accessibilityRole: "image" as const,
          accessibilityLabel: name,
        };

  let viewBox = artwork.viewBoxSemTagline;
  if (symbolOnly) viewBox = artwork.viewBoxSimbolo;
  if (showTagline) viewBox = artwork.viewBox;

  const [, , artworkWidth, artworkHeight] = viewBox;
  const clearSpaceScale = width / artwork.viewBox[2];

  return (
    <View
      className="self-start"
      style={{
        paddingHorizontal: 24 * clearSpaceScale,
        paddingVertical: 16 * clearSpaceScale,
      }}
    >
      <Svg
        {...accessibility}
        width={width}
        height={(width * artworkHeight) / artworkWidth}
        viewBox={viewBox.join(" ")}
      >
        {symbolOnly ? null : (
          <G fill={prataForte}>
            {parts.linhas.rects.map(([x, y, w, h, r]) => (
              <Rect key={y} x={x} y={y} width={w} height={h} rx={r} />
            ))}
          </G>
        )}
        <Path d={parts.simbolo.d} fill={azul} fillRule="evenodd" />
        {symbolOnly ? null : (
          <>
            <Path d={parts.distri.d} fill={ink} />
            <Path d={parts.lux.d} fill={azul} />
          </>
        )}
        {showTagline ? <Path d={parts.tagline.d} fill={prataForte} /> : null}
      </Svg>
    </View>
  );
}
