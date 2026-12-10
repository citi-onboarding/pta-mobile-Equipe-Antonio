/** The opening takes about six seconds, split into the parts below. */
export const INTRO_MS = 6_000;
export const ZOOM = 2.4;
/** Fractions of the opening, in order. */
export const NAME_IN = [0.05, 0.17] as const;
export const LOCKUP_IN = [0.2, 0.33] as const;
export const PULL_BACK = [0.3, 0.7] as const;
export const LOGO_RISE = [0.64, 0.84] as const;
export const FORM_IN = [0.82, 1] as const;

/** Eased progress of one part of the opening, from 0 to 1. */
export function part(progress: number, [from, to]: readonly [number, number]) {
  "worklet";
  const t = Math.min(1, Math.max(0, (progress - from) / (to - from)));
  return 1 - Math.pow(1 - t, 3);
}

/**
 * The opening plays once per app run: signing out or an expired session goes
 * straight to the form instead of six more seconds of animation.
 */
let openingShown = false;
export const hasShownOpening = () => openingShown;
export const markOpeningShown = () => {
  openingShown = true;
};
/** Lets a test suite watch the opening again. */
export const resetOpeningForTests = () => {
  openingShown = false;
};
