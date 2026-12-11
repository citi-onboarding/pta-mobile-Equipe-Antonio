import { renderWithProviders, screen } from "@test/render";

import {
  DRAWER_ORBITS,
  DrawerBackground,
  orbitAt,
} from "../components/drawer-background";

const HIDDEN = { includeHiddenElements: true };

describe("drawer background orbits", () => {
  it("draws one light per contour and no route between them", async () => {
    await renderWithProviders(<DrawerBackground scheme="light" />);

    expect(screen.queryByTestId("drawer-route", HIDDEN)).toBeNull();
    expect(screen.getAllByTestId(/^drawer-light-\d$/, HIDDEN)).toHaveLength(3);
  });

  it("keeps each light on its own closed contour", () => {
    expect(DRAWER_ORBITS).toHaveLength(3);
    for (const orbit of DRAWER_ORBITS) {
      const start = orbit[0]![0];
      const end = orbit[orbit.length - 1]![3];
      expect(end).toEqual(start);
      expect(orbitAt(orbit, 0)).toEqual({ x: start[0], y: start[1] });
      const nearlyDone = orbitAt(orbit, 0.9999);
      expect(nearlyDone.x).toBeCloseTo(start[0], 1);
      expect(nearlyDone.y).toBeCloseTo(start[1], 1);
    }
  });

  it("moves the lights together, a quarter turn at a time", () => {
    const tops = DRAWER_ORBITS.map((orbit) => orbitAt(orbit, 0.25));
    const firstLegEnds = DRAWER_ORBITS.map((orbit) => orbit[0]![3]);
    tops.forEach((top, index) => {
      expect(top.x).toBeCloseTo(firstLegEnds[index]![0], 6);
      expect(top.y).toBeCloseTo(firstLegEnds[index]![1], 6);
    });
  });
});
