import { roundMoney } from "./tax/constants";

/** Pay periods per year for standard biweekly schedule. */
export const BIWEEKLY_PERIODS_PER_YEAR = 26;

export function annualToWeekly(annual: number): number {
  return roundMoney(annual / 52);
}

/** Per biweekly paycheque (26 pay periods / year). */
export function annualToBiweekly(annual: number): number {
  return roundMoney(annual / BIWEEKLY_PERIODS_PER_YEAR);
}

export function annualToMonthly(annual: number): number {
  return roundMoney(annual / 12);
}
