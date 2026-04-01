import { describe, expect, it } from "vitest";
import { annualGrossFromIncomeInput } from "../annualize";

describe("annualGrossFromIncomeInput", () => {
  it("annual mode", () => {
    const r = annualGrossFromIncomeInput({ mode: "annual", annualGross: 100_000 });
    expect(r?.annualGross).toBe(100_000);
  });

  it("biweekly", () => {
    const r = annualGrossFromIncomeInput({
      mode: "pay-period",
      payPeriod: "biweekly",
      amount: 2000,
    });
    expect(r?.annualGross).toBe(2000 * 26);
  });

  it("hourly full-time 40h", () => {
    const r = annualGrossFromIncomeInput({
      mode: "hourly-fulltime",
      hourlyRate: 30,
      preset: "40",
      weeksPerYear: 52,
    });
    expect(r?.annualGross).toBe(30 * 40 * 52);
  });
});
