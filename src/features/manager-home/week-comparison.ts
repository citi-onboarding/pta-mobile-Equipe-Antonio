/**
 * Percentage change from the previous week's revenue to the last closed
 * week's, rounded to a whole number with halves away from zero
 * (+12.5% → +13%, -12.5% → -13%). Returns null when the previous week has
 * no revenue, or a negative one (cancellations larger than the week's
 * sales): there is nothing to compare against, and the division below
 * assumes a positive divisor (a rise from -100 to 100 would read "-199%").
 *
 * The arithmetic stays in integers. With decimals, an exact 57.5% change
 * (R$ 40.000,00 → R$ 63.000,00) computes as 57.49999999999999 and would
 * round to 57. Here the change is an integer division with a remainder:
 * the result rounds up when the remainder is at least half the divisor.
 * Exact for any revenue below about R$ 900 billion.
 */
export function weekOverWeekPercent(
  currentCents: number,
  previousCents: number,
): number | null {
  if (previousCents <= 0) return null;

  const difference = currentCents - previousCents;
  const scaled = Math.abs(difference) * 100;
  const remainder = scaled % previousCents;
  const whole = (scaled - remainder) / previousCents;
  const rounded = remainder * 2 >= previousCents ? whole + 1 : whole;

  return difference < 0 ? -rounded : rounded;
}

/**
 * "+12%", "0%" or "-13%". A fall below half a percent rounds to -0, and a
 * template literal prints -0 as "0", so it shows "0%", never "-0%"
 * (`Intl.NumberFormat` would print "-0"; a test guards this).
 */
export function formatPercent(percent: number): string {
  return percent > 0 ? `+${percent}%` : `${percent}%`;
}

/** Signed percentage rounded to one decimal, represented in tenths. */
export function weekOverWeekTenths(
  currentCents: number,
  previousCents: number,
): number | null {
  if (previousCents <= 0) return null;
  const difference = currentCents - previousCents;
  const scaled = Math.abs(difference) * 1_000;
  const remainder = scaled % previousCents;
  const whole = (scaled - remainder) / previousCents;
  const rounded = remainder * 2 >= previousCents ? whole + 1 : whole;
  return difference < 0 ? -rounded : rounded;
}

export function formatPercentTenths(tenths: number): string {
  const absolute = Math.abs(tenths);
  const value = `${Math.floor(absolute / 10)},${absolute % 10}%`;
  return tenths > 0 ? `+${value}` : tenths < 0 ? `-${value}` : value;
}
