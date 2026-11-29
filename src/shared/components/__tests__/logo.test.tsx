import type { ComponentType } from "react";
import { processColor, StyleSheet, View } from "react-native";

import { renderWithProviders, screen } from "@test/render";

import { colors } from "@/styles/tokens";

import { distrilux as artwork } from "../../../../.agents/skills/citi-distrilux-design/assets/logo-paths.json";

const { Logo } = jest.requireActual<{
  Logo?: ComponentType<{ width: number; withTagline?: boolean }>;
}>("@/shared/components");

const cases = [
  [120, true, "viewBox", "DistriLux, materiais elétricos"],
  [119, true, "viewBoxSemTagline", "DistriLux"],
  [120, false, "viewBoxSemTagline", "DistriLux"],
  [64, false, "viewBoxSemTagline", "DistriLux"],
  [63, false, "viewBoxSimbolo", "DistriLux"],
] as const;

describe.each(["light", "dark"] as const)("Logo in %s appearance", (scheme) => {
  it.each(cases)(
    "draws the correct artwork at %i px with tagline requested set to %s",
    async (width, withTagline, viewBox, name) => {
      await renderWithProviders(
        Logo ? <Logo width={width} withTagline={withTagline} /> : <View />,
        { scheme },
      );

      expect(screen.queryByRole("image", { name })).toBeOnTheScreen();
      const image = screen.getByRole("image", { name });
      const [minX, minY, vbWidth, vbHeight] = artwork[viewBox];
      expect(image.props).toMatchObject({ minX, minY, vbWidth, vbHeight });
      expect(Number(image.props.bbWidth)).toBe(width);
      expect(Number(image.props.bbHeight)).toBeCloseTo(
        (width * vbHeight!) / vbWidth!,
      );

      const { azul, ink, prataForte } = colors[scheme];
      const { simbolo, distri, lux, tagline, linhas } = artwork.parts;
      const paths = image.queryAll((node) => node.type === "RNSVGPath");
      const rects = image.queryAll((node) => node.type === "RNSVGRect");
      const expectedPaths = [[simbolo.d, azul]];

      if (viewBox !== "viewBoxSimbolo") {
        expectedPaths.push([distri.d, ink], [lux.d, azul]);
        expect(
          rects.map(({ props }) => [
            props.x,
            props.y,
            props.width,
            props.height,
            props.rx,
          ]),
        ).toEqual(linhas.rects);
        expect(rects[0]?.parent?.props.fill).toMatchObject({
          payload: processColor(prataForte),
        });
      } else {
        expect(rects).toHaveLength(0);
      }
      if (viewBox === "viewBox") expectedPaths.push([tagline.d, prataForte]);

      expect(paths.map(({ props }) => [props.d, props.fill?.payload])).toEqual(
        expectedPaths.map(([path, color]) => [path, processColor(color)]),
      );
      expect(paths[0]?.props.fillRule).toBe(0); // even-odd leaves the bolt open

      const padding = StyleSheet.flatten(image.parent?.props.style);
      const scale = width / artwork.viewBox[2]!;
      expect(padding?.paddingHorizontal).toBeCloseTo(24 * scale);
      expect(padding?.paddingVertical).toBeCloseTo(16 * scale);
    },
  );
});
