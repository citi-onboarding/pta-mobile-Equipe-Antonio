import {
  daysLate,
  money,
  referenceDate,
  type SampleCustomer,
} from "./sample-data";

export type PurchasePoint = {
  /** Fraction of the six-month window, 0 to 1. */
  position: number;
  amount: number;
  /** ISO date, yyyy-mm-dd. */
  date: string;
};

export type BoletoState = "paid" | "late-paid" | "overdue";

export type BoletoPoint = { position: number; state: BoletoState };

export type Rhythm = {
  purchases: PurchasePoint[];
  boletos: BoletoPoint[];
  /** Days since the last purchase, or null when there is none. */
  daysSincePurchase: number | null;
  /** Usual days between purchases, or null with fewer than two. */
  usualInterval: number | null;
  last90: number;
  previous90: number;
  billed12: number;
  paidLate: number;
  boletoCount: number;
  overdueCount: number;
  oldestOverdueDays: number | null;
};

const FIRST_MONTH = 5; // June, zero-based
const MONTHS = 6;
const MS_PER_DAY = 86_400_000;
const pad = (value: number) => String(value).padStart(2, "0");
const daysIn = (month: number) => new Date(2026, month + 1, 0).getDate();
const position = (month: number, day: number) =>
  Math.min(1, (month - FIRST_MONTH + (day - 0.5) / daysIn(month)) / MONTHS);
const daysBefore = (iso: string) =>
  Math.round((Date.parse(referenceDate) - Date.parse(iso)) / MS_PER_DAY);
const seedOf = (code: string) =>
  [...code].reduce((sum, char) => sum + char.charCodeAt(0), 0);

/** Derives the illustrative purchase and boleto history from the sample data. */
export function buildRhythm(customer: SampleCustomer): Rhythm {
  const seed = seedOf(customer.code);
  const purchases: PurchasePoint[] = [];
  customer.purchases.forEach((level, index) => {
    if (level <= 0) return;
    const month = FIRST_MONTH + index;
    const count = Math.max(1, Math.round(level / 22));
    for (let k = 0; k < count; k += 1) {
      const day = 3 + ((k * 9 + index * 5 + (seed % 7)) % (daysIn(month) - 4));
      purchases.push({
        position: position(month, day),
        amount:
          Math.round(((level * customer.limit) / 1000 / count) * 100) / 100,
        date: `2026-${pad(month + 1)}-${pad(day)}`,
      });
    }
  });
  purchases.sort((a, b) => a.date.localeCompare(b.date));

  const overdueDates = new Set(customer.overdueTitles.map(({ due }) => due));
  const boletos: BoletoPoint[] = customer.overdueTitles.map(({ due }) => {
    const [, m, d] = due.split("-").map(Number);
    return { position: position(m - 1, d), state: "overdue" };
  });
  let paidLate = 0;
  for (let month = FIRST_MONTH; month < FIRST_MONTH + MONTHS; month += 1) {
    for (const day of [8, 20]) {
      const date = `2026-${pad(month + 1)}-${pad(day)}`;
      if (overdueDates.has(date)) continue;
      const late =
        customer.overdue > 0 && (seed + month + day) % 5 === 0 && month < 10;
      if (late) paidLate += 1;
      boletos.push({
        position: position(month, day),
        state: late ? "late-paid" : "paid",
      });
    }
  }
  boletos.sort((a, b) => a.position - b.position);

  const last = purchases.at(-1);
  const sum = (from: number, to: number) =>
    Math.round(
      purchases
        .filter(({ date }) => {
          const ago = daysBefore(date);
          return ago >= from && ago < to;
        })
        .reduce((total, { amount }) => total + amount, 0) * 100,
    ) / 100;
  const days = customer.overdueTitles.map(({ due }) => daysLate(due));
  return {
    purchases,
    boletos,
    daysSincePurchase: last ? daysBefore(last.date) : null,
    usualInterval:
      purchases.length > 1
        ? Math.max(
            1,
            Math.round(
              (daysBefore(purchases[0].date) - daysBefore(last!.date)) /
                (purchases.length - 1),
            ),
          )
        : null,
    last90: sum(0, 90),
    previous90: sum(90, 180),
    billed12:
      Math.round(
        customer.purchases.reduce((t, l) => t + l, 0) * customer.limit * 0.9,
      ) / 100,
    paidLate,
    boletoCount: boletos.length,
    overdueCount: customer.overdueTitles.length,
    oldestOverdueDays: days.length ? Math.max(...days) : null,
  };
}

const dayText = (days: number) => (days === 1 ? "1 dia" : `${days} dias`);
const shortDate = (iso: string) =>
  iso.split("-").reverse().slice(0, 2).join("/");

export type Point = {
  key: string;
  tone: "warn" | "bad" | "ok";
  label: string;
  text: string;
};

/** The connected points shown above the chart. */
export function buildPoints(customer: SampleCustomer, rhythm: Rhythm): Point[] {
  const points: Point[] = [];
  const { daysSincePurchase: since, usualInterval: usual } = rhythm;
  points.push({
    key: "ritmo",
    tone: "warn",
    label: "Ritmo",
    text:
      since === null
        ? "não comprou nos últimos seis meses."
        : usual === null
          ? `comprou há ${dayText(since)}; só há uma compra no período.`
          : since > usual * 2
            ? `está há ${dayText(since)} sem comprar; costumava comprar a cada ${dayText(usual)}.`
            : `comprou há ${dayText(since)}; costuma comprar a cada ${dayText(usual)}.`,
  });
  points.push({
    key: "boletos",
    tone: "bad",
    label: "Boletos",
    text:
      rhythm.oldestOverdueDays === null
        ? "Sem boletos vencidos."
        : `${money(customer.overdue)} vencidos; o mais antigo venceu há ${dayText(rhythm.oldestOverdueDays)}. Pagou ${rhythm.paidLate} de ${rhythm.boletoCount} boletos com atraso em seis meses.`,
  });
  if (rhythm.last90 > rhythm.previous90) {
    points.push({
      key: "favor",
      tone: "ok",
      label: "A favor",
      text: `comprou mais nos últimos 90 dias (${money(rhythm.last90)}) do que nos 90 anteriores (${money(rhythm.previous90)}).`,
    });
  }
  return points;
}

/** The plain-text summary under the title and for screen readers. */
export function buildSummary(rhythm: Rhythm): string {
  const {
    purchases,
    boletoCount,
    overdueCount,
    daysSincePurchase: since,
  } = rhythm;
  const first = purchases[0];
  const last = purchases.at(-1);
  const buying = first
    ? `${purchases.length} compras de ${shortDate(first.date)} a ${shortDate(last!.date)}; ${since ? `nenhuma nos últimos ${dayText(since)}` : "uma hoje"}.`
    : "Nenhuma compra no período.";
  const slips =
    overdueCount > 0
      ? `${boletoCount} boletos venceram no período, ${overdueCount} seguem vencidos.`
      : `${boletoCount} boletos venceram no período, nenhum segue vencido.`;
  return `${buying} ${slips}`;
}
