/**
 * The drawing of the sign-in city, as paths in scene units. It follows the
 * web portal's city so that the two read as one place; every shape is built
 * from numbers, so the city is the same at each visit.
 */

/** The scene is drawn on a strip this high, from the sky to the near lane. */
export const SCENE_HEIGHT = 432;
/** Where the buildings stand and the road starts. */
export const GROUND = 335;
/** One tile of the city and of the lane marks, before they repeat. */
export const CITY_TILE = 1708;
export const LANE_TILE = 128;

/** A tiny 32-bit generator, so that the lights never come from Math.random. */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function box(x: number, y: number, width: number, height: number) {
  return `M${x.toFixed(1)} ${y.toFixed(1)}h${width}v${height}h${-width}z`;
}

export type Building = {
  x: number;
  width: number;
  top: number;
  facade: "wall" | "glass";
  side: number;
  penthouse?: { x: number; width: number; height: number };
  antenna?: { x: number; height: number };
};

export const BUILDINGS: Building[] = [
  { x: 0, width: 112, top: 113, facade: "glass", side: 23 },
  {
    x: 145,
    width: 96,
    top: 159,
    facade: "wall",
    side: 21,
    penthouse: { x: 14, width: 68, height: 23 },
  },
  { x: 293, width: 111, top: 98, facade: "wall", side: 19 },
  { x: 435, width: 74, top: 124, facade: "glass", side: 22 },
  {
    x: 563,
    width: 111,
    top: 64,
    facade: "wall",
    side: 21,
    penthouse: { x: 14, width: 82, height: 23 },
    antenna: { x: 55, height: 37 },
  },
  {
    x: 717,
    width: 97,
    top: 84,
    facade: "wall",
    side: 15,
    antenna: { x: 49, height: 37 },
  },
  {
    x: 848,
    width: 111,
    top: 65,
    facade: "glass",
    side: 17,
    antenna: { x: 55, height: 37 },
  },
  {
    x: 1006,
    width: 80,
    top: 171,
    facade: "wall",
    side: 18,
    penthouse: { x: 14, width: 50, height: 23 },
  },
  {
    x: 1136,
    width: 97,
    top: 102,
    facade: "wall",
    side: 19,
    antenna: { x: 49, height: 37 },
  },
  { x: 1272, width: 74, top: 134, facade: "glass", side: 21 },
  {
    x: 1380,
    width: 84,
    top: 178,
    facade: "wall",
    side: 14,
    penthouse: { x: 14, width: 56, height: 23 },
  },
  { x: 1543, width: 111, top: 170, facade: "wall", side: 21 },
];

const WINDOW_COLUMN = 12.75;
const WINDOW_ROW = 15.6;

/** The windows of every building, joined in one path per kind of light. */
function drawWindows() {
  const lights = { off: "", pale: "", bright: "", warm: "" };

  BUILDINGS.forEach(({ x, width, top, facade }, index) => {
    const random = randomFrom(index * 97 + 5);
    const columns = Math.floor((width - 8) / WINDOW_COLUMN);
    const lit = facade === "wall" ? 0.21 : 0.08;
    const dark = facade === "wall" ? 0.34 : 0;

    for (let y = top + 11; y < GROUND - 8; y += WINDOW_ROW) {
      for (let column = 0; column < columns; column += 1) {
        const left = x + 7 + column * WINDOW_COLUMN;
        const chance = random();
        if (chance < lit) {
          const isWide = random() < 0.38 && column + 1 < columns;
          const color = random();
          const light = color < 0.4 ? "bright" : color < 0.75 ? "pale" : "warm";
          lights[light] += box(left, y, isWide ? 17.5 : 7.5, 5);
          if (isWide) column += 1;
        } else if (chance < lit + dark) {
          lights.off += box(left, y, 7, 5);
        }
      }
    }
  });
  return lights;
}

/** The joints between the panes of the glass buildings. */
function drawPanes() {
  let columns = "";
  let floors = "";
  for (const { x, width, top, facade } of BUILDINGS) {
    if (facade !== "glass") continue;
    for (let left = x + WINDOW_COLUMN; left < x + width; left += WINDOW_COLUMN)
      columns += `M${left.toFixed(1)} ${top + 2}V${GROUND}`;
    for (let y = top + 13.5; y < GROUND; y += WINDOW_ROW)
      floors += `M${x} ${y.toFixed(1)}h${width}`;
  }
  return { columns, floors };
}

export const WINDOWS = drawWindows();
export const PANES = drawPanes();

/** x, width and top of each distant block. */
const DISTANT_BLOCKS = [
  [-12, 20, 102],
  [96, 49, 76],
  [134, 11, 186],
  [204, 92, 81],
  [262, 32, 170],
  [418, 18, 212],
  [531, 20, 167],
  [550, 14, 199],
  [690, 28, 183],
  [829, 20, 197],
  [976, 31, 213],
  [1003, 60, 79],
  [1080, 62, 190],
  [1180, 70, 92],
  [1246, 30, 200],
  [1330, 54, 84],
  [1440, 70, 130],
  [1510, 12, 82],
  [1521, 24, 179],
  [1640, 44, 120],
  [1676, 34, 190],
] as const;

export const DISTANT_CITY = DISTANT_BLOCKS.map(([x, width, top]) =>
  box(x, top, width, GROUND - top),
).join("");

export const WAREHOUSES = [
  { x: -5, width: 124 },
  { x: 340, width: 140 },
  { x: 804, width: 197 },
  { x: 1230, width: 140 },
] as const;

/** The loading doors and the ribbed wall of a warehouse. */
export function warehouseParts(x: number, width: number) {
  const eave = 265;
  const doors = Array.from(
    { length: Math.round((width - 20) / 57) },
    (_, door) => x + 20 + door * 56.5,
  );
  let ribs = "";
  for (let left = x + 4; left < x + width; left += 4.3)
    ribs += `M${left.toFixed(1)} ${eave}V${GROUND}`;
  return { eave, doors, ribs };
}
