/**
 * Matches the position before every group of three digits counted from the
 * right, except the very start: "1234567" becomes "1.234.567".
 */
const THOUSANDS_BOUNDARY = /\B(?=(\d{3})+(?!\d))/g;

/**
 * Formats an amount in integer cents as Brazilian reais (RN-13): "R$", a
 * plain space, the reais grouped by "." and always two digits of cents after
 * ",". 123456 becomes "R$ 1.234,56".
 *
 * Money travels as integer cents end to end and becomes reais only here, at
 * presentation time. The text is built by hand instead of with
 * `Intl.NumberFormat` because each engine formats currency its own way (Node
 * puts a no-break space after "R$"), so Android, the web and Jest could
 * print different text.
 *
 * @throws {RangeError} when `cents` is not an integer (a fraction, NaN or
 * Infinity): that is a bug upstream, so it is reported instead of rounded.
 */
export function formatCurrency(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new RangeError(
      `Expected an integer number of cents, received ${cents}.`,
    );
  }

  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const reais = Math.floor(absolute / 100).toString();
  const centavos = (absolute % 100).toString().padStart(2, "0");
  const grouped = reais.replace(THOUSANDS_BOUNDARY, ".");

  return `${sign}R$ ${grouped},${centavos}`;
}
