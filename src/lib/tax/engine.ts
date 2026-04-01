import { marginalTax, netTaxAfterCredit } from "./brackets/marginal";
import {
  FEDERAL_BPA_2026,
  FEDERAL_BRACKETS_2026,
  FEDERAL_LOWEST_RATE,
  PROVINCIAL_2026,
} from "./data/tax-year-2026";
import { annualCppAndEi } from "./payroll/cpp-ei";
import type { ProvinceCode } from "./provinces";
import { roundMoney } from "./constants";

export type NetAfterTaxBreakdown = {
  grossAnnual: number;
  province: ProvinceCode;
  cpp: number;
  ei: number;
  taxableIncome: number;
  federalTax: number;
  provincialTax: number;
  totalIncomeTax: number;
  netAfterTax: number;
};

/**
 * Taxable income for estimator: gross minus CPP/EI (simplified model per plan).
 * Not identical to T1 taxable income.
 */
function taxableIncomeAnnual(grossAnnual: number, cpp: number, ei: number): number {
  return Math.max(0, grossAnnual - cpp - ei);
}

function federalTaxNet(taxableIncome: number): number {
  const fedBrackets = FEDERAL_BRACKETS_2026.map((b) => ({
    upper: b.upper,
    rate: b.rate,
  }));
  const gross = marginalTax(taxableIncome, fedBrackets);
  return netTaxAfterCredit(gross, FEDERAL_BPA_2026, FEDERAL_LOWEST_RATE);
}

function provincialTaxNet(province: ProvinceCode, taxableIncome: number): number {
  const p = PROVINCIAL_2026[province];
  const gross = marginalTax(taxableIncome, [...p.brackets]);
  return netTaxAfterCredit(gross, p.bpa, p.lowestRate);
}

export function computeNetAfterTax(
  grossAnnual: number,
  province: ProvinceCode,
): NetAfterTaxBreakdown | null {
  if (!Number.isFinite(grossAnnual) || grossAnnual < 0) return null;
  const { cpp, ei } = annualCppAndEi(grossAnnual);
  const taxableIncome = taxableIncomeAnnual(grossAnnual, cpp, ei);
  const federalTax = federalTaxNet(taxableIncome);
  const provincialTax = provincialTaxNet(province, taxableIncome);
  const totalIncomeTax = roundMoney(federalTax + provincialTax);
  const netAfterTax = roundMoney(grossAnnual - cpp - ei - totalIncomeTax);

  return {
    grossAnnual: roundMoney(grossAnnual),
    province,
    cpp: roundMoney(cpp),
    ei: roundMoney(ei),
    taxableIncome: roundMoney(taxableIncome),
    federalTax: roundMoney(federalTax),
    provincialTax: roundMoney(provincialTax),
    totalIncomeTax,
    netAfterTax,
  };
}
