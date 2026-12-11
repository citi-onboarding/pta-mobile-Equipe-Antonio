const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "Segunda, 7 de dezembro", in the phone's local time. */
export function describeToday(now: Date): string {
  return `${WEEKDAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}`;
}

/** Morning until noon, afternoon until 18:00, evening after that. */
export function greetingFor(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return "Bom dia";
  return hour < 18 ? "Boa tarde" : "Boa noite";
}

/** "1 cliente", "6 clientes". */
export function countCustomers(count: number): string {
  return `${count} ${count === 1 ? "cliente" : "clientes"}`;
}

/** The line under the greeting beside example figures: the agenda is example data. */
export function describeOpenSubjects(open: number): string {
  if (open === 0) return "Pauta em dia.";
  return open === 1
    ? "1 assunto de exemplo pede a sua atenção."
    : `${open} assuntos de exemplo pedem a sua atenção.`;
}

/** The message for the board, from the week's real figures only. */
export function describeWeeklySummary({
  period,
  revenue,
  comparison,
  lateCount,
  overdue,
}: {
  period: string;
  revenue: string;
  comparison: string;
  lateCount: number;
  overdue: string;
}): string {
  const late =
    lateCount === 0
      ? "Nenhum cliente em atraso."
      : `Clientes em atraso: ${countCustomers(lateCount)}, com ${overdue} vencidos.`;
  return `Resumo da semana (${period}). Faturamento: ${revenue}, ${comparison}. ${late}`;
}
