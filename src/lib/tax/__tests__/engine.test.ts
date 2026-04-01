import { describe, expect, it } from "vitest";
import { computeNetAfterTax } from "../engine";
import { annualCppAndEi } from "../payroll/cpp-ei";
import { marginalTax } from "../brackets/marginal";

describe("computeNetAfterTax", () => {
  it("returns null for negative gross", () => {
    expect(computeNetAfterTax(-1, "ON")).toBeNull();
  });

  it("computes Ontario example in ballpark", () => {
    const r = computeNetAfterTax(80_000, "ON");
    expect(r).not.toBeNull();
    expect(r!.grossAnnual).toBe(80_000);
    expect(r!.cpp).toBeGreaterThan(0);
    expect(r!.ei).toBeGreaterThan(0);
    expect(r!.netAfterTax).toBeGreaterThan(50_000);
    expect(r!.netAfterTax).toBeLessThan(75_000);
  });
});

describe("payroll", () => {
  it("caps CPP", () => {
    const { cpp } = annualCppAndEi(500_000);
    expect(cpp).toBeLessThanOrEqual(4500);
  });
});

describe("marginalTax", () => {
  it("handles zero income", () => {
    expect(marginalTax(0, [{ upper: 10000, rate: 0.1 }, { upper: Infinity, rate: 0.2 }])).toBe(0);
  });
});
