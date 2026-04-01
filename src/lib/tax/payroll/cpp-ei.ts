import { roundMoney } from "../constants";

/** 2026 CPP (employee) — tier 1 only; CPP2 omitted in v1. */
const CPP_BASIC_EXEMPTION = 3_500;
const CPP_RATE = 0.0595;
/** Maximum pensionable earnings (YMPE) 2026 — verify with CRA. */
export const CPP_YMPE_2026 = 74_600;
/** Maximum employee CPP contribution 2026 (approximate, tier 1). */
const CPP_MAX_EMPLOYEE_2026 = 4_430.1;

/** 2026 EI employee (common rate). */
export const EI_MIE_2026 = 68_900;
const EI_RATE_EMPLOYEE = 0.0164;

export type PayrollDeductions = {
  cpp: number;
  ei: number;
};

export function annualCppEmployee(grossAnnual: number): number {
  if (!Number.isFinite(grossAnnual) || grossAnnual <= 0) return 0;
  const pensionable = Math.min(grossAnnual, CPP_YMPE_2026);
  if (pensionable <= CPP_BASIC_EXEMPTION) return 0;
  const raw = (pensionable - CPP_BASIC_EXEMPTION) * CPP_RATE;
  return roundMoney(Math.min(raw, CPP_MAX_EMPLOYEE_2026));
}

export function annualEiEmployee(grossAnnual: number): number {
  if (!Number.isFinite(grossAnnual) || grossAnnual <= 0) return 0;
  const insurable = Math.min(grossAnnual, EI_MIE_2026);
  return roundMoney(insurable * EI_RATE_EMPLOYEE);
}

export function annualCppAndEi(grossAnnual: number): PayrollDeductions {
  return {
    cpp: annualCppEmployee(grossAnnual),
    ei: annualEiEmployee(grossAnnual),
  };
}
