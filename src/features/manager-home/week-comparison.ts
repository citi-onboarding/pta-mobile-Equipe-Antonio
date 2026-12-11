import { formatCurrency } from "@/shared/utils";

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

/**
 * The change and its size as a percentage, or null with nothing to compare
 * against. Sample figures use whole percentages; real ones use one decimal.
 */
function weekChange(
  currentCents: number,
  previousCents: number,
  { wholePercent }: { wholePercent: boolean },
): { change: number; percent: string } | null {
  const change = wholePercent
    ? weekOverWeekPercent(currentCents, previousCents)
    : weekOverWeekTenths(currentCents, previousCents);
  if (change === null) return null;

  const size = Math.abs(change);
  const percent = wholePercent
    ? `${size}%`
    : `${Math.floor(size / 10)},${size % 10}%`;

  return { change, percent };
}

/** The change as a signed percentage, for rows with no room for a sentence. */
export function signedWeekChange(
  currentCents: number,
  previousCents: number,
  options: { wholePercent: boolean },
): string | null {
  const result = weekChange(currentCents, previousCents, options);
  if (result === null) return null;

  const sign = result.change > 0 ? "+" : result.change < 0 ? "-" : "";
  return `${sign}${result.percent}`;
}

/**
 * The change from the previous week in words, or null when there is nothing to
 * compare against. A change that rounds to zero is neither above nor below,
 * even when the two amounts differ by a few cents.
 */
export function describeWeekChange(
  currentCents: number,
  previousCents: number,
  options: { wholePercent: boolean },
): string | null {
  const result = weekChange(currentCents, previousCents, options);
  if (result === null) return null;

  const { change, percent } = result;
  const relation =
    change > 0 ? "acima da" : change < 0 ? "abaixo da" : "de diferença para a";

  return `${percent} ${relation} semana anterior (${formatCurrency(previousCents)})`;
}

/** Which way revenue moved, or null when it did not move or has no base. */
export function weekChangeDirection(
  currentCents: number,
  previousCents: number,
  options: { wholePercent: boolean },
): "up" | "down" | null {
  const result = weekChange(currentCents, previousCents, options);
  if (result === null || result.change === 0) return null;
  return result.change > 0 ? "up" : "down";
}
