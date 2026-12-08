import type { TransactionType } from "@/types";

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatCurrencyBRL(value: number): string {
  return brlFormatter.format(value);
}

export function formatSignedCurrencyBRL(
  value: number,
  type: TransactionType,
): string {
  const formatted = formatCurrencyBRL(Math.abs(value));
  return type === "INCOME" ? `+ ${formatted}` : `- ${formatted}`;
}

export function formatShortDateBR(dateInput: Date | string): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = String(date.getUTCFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

const MONTH_NAMES_PT_BR = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export interface MonthPeriodOption {
  value: string;
  label: string;
}

export function getMonthKey(dateInput: Date | string): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatMonthPeriodLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIndex = Number(monthStr) - 1;
  const monthName = MONTH_NAMES_PT_BR[monthIndex] ?? monthStr;
  return `${monthName} / ${yearStr}`;
}

export function getMonthDateRange(monthKey: string): {
  startDate: string;
  endDate: string;
} {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const start = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, monthIndex + 1, 0, 23, 59, 59, 999));

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}

export function buildRecentPeriodOptions(extraDates: string[] = []): MonthPeriodOption[] {
  const keys = new Set<string>();
  const now = new Date();

  for (let offset = 0; offset < 12; offset += 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    keys.add(getMonthKey(d));
  }

  for (const rawDate of extraDates) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      keys.add(getMonthKey(parsed));
    }
  }

  const sorted = Array.from(keys).sort((a, b) => b.localeCompare(a));

  return [
    { value: "ALL", label: "Todos os períodos" },
    ...sorted.map((key) => ({
      value: key,
      label: formatMonthPeriodLabel(key),
    })),
  ];
}
