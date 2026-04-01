import type { ExpenseLine } from "./expenses";
import { expenseToAnnual } from "./expenses";
import { roundMoney } from "./tax/constants";
import { BIWEEKLY_PERIODS_PER_YEAR } from "./periods";

export type BudgetLineView = {
  id: string;
  label: string;
  weekly: number;
  biweekly: number;
  monthly: number;
  annual: number;
  percentOfNetAfterTax: number | null;
};

export type BudgetSummary = {
  lines: BudgetLineView[];
  totalAnnualExpenses: number;
  netAfterTaxAnnual: number;
  remainderAnnual: number;
  totalExpensesPercentOfNet: number | null;
};

const WEEKS = 52;
const MONTHS = 12;

export function buildBudgetSummary(
  netAfterTaxAnnual: number,
  expenseLines: ExpenseLine[],
): BudgetSummary {
  const safeNet = Number.isFinite(netAfterTaxAnnual) ? netAfterTaxAnnual : 0;
  let totalAnnualExpenses = 0;
  const lines: BudgetLineView[] = expenseLines.map((line) => {
    const annual = expenseToAnnual(line.amount, line.frequency);
    totalAnnualExpenses += annual;
    const weekly = annual / WEEKS;
    const biweekly = annual / BIWEEKLY_PERIODS_PER_YEAR;
    const monthly = annual / MONTHS;
    const percentOfNetAfterTax =
      safeNet > 0 ? (annual / safeNet) * 100 : null;
    return {
      id: line.id,
      label: line.label,
      weekly: roundMoney(weekly),
      biweekly: roundMoney(biweekly),
      monthly: roundMoney(monthly),
      annual: roundMoney(annual),
      percentOfNetAfterTax:
        percentOfNetAfterTax === null ? null : roundMoney(percentOfNetAfterTax),
    };
  });

  const remainderAnnual = roundMoney(safeNet - totalAnnualExpenses);
  const totalExpensesPercentOfNet =
    safeNet > 0 ? roundMoney((totalAnnualExpenses / safeNet) * 100) : null;

  return {
    lines,
    totalAnnualExpenses: roundMoney(totalAnnualExpenses),
    netAfterTaxAnnual: roundMoney(safeNet),
    remainderAnnual,
    totalExpensesPercentOfNet,
  };
}
