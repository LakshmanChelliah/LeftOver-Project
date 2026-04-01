import { describe, expect, it } from "vitest";
import { buildBudgetSummary } from "../budget";

describe("buildBudgetSummary", () => {
  it("computes remainder", () => {
    const s = buildBudgetSummary(60_000, [
      {
        id: "1",
        label: "Rent",
        amount: 1500,
        frequency: "monthly",
      },
    ]);
    expect(s.totalAnnualExpenses).toBe(18_000);
    expect(s.remainderAnnual).toBe(42_000);
    expect(s.lines[0].percentOfNetAfterTax).toBe(30);
  });

  it("includes biweekly column for expenses", () => {
    const s = buildBudgetSummary(52_000, [
      {
        id: "1",
        label: "Payroll deduction",
        amount: 100,
        frequency: "biweekly",
      },
    ]);
    expect(s.totalAnnualExpenses).toBe(2600);
    expect(s.lines[0].biweekly).toBe(100);
    expect(s.lines[0].annual).toBe(2600);
  });
});
