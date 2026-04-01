export type ExpenseFrequency = "weekly" | "biweekly" | "monthly" | "annual";

export type ExpenseLine = {
  id: string;
  label: string;
  amount: number;
  frequency: ExpenseFrequency;
};

/** Normalize expense to annual amount. */
export function expenseToAnnual(amount: number, frequency: ExpenseFrequency): number {
  if (!Number.isFinite(amount) || amount < 0) return 0;
  switch (frequency) {
    case "weekly":
      return amount * 52;
    case "biweekly":
      return amount * 26;
    case "monthly":
      return amount * 12;
    case "annual":
      return amount;
    default:
      return 0;
  }
}

export function totalAnnualExpenses(lines: ExpenseLine[]): number {
  return lines.reduce(
    (sum, line) => sum + expenseToAnnual(line.amount, line.frequency),
    0,
  );
}
