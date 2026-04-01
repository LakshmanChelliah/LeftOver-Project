import {
  FULL_TIME_HOURS,
  PAY_PERIODS_PER_YEAR,
  type IncomeInput,
} from "./types";

export type AnnualizeResult = {
  annualGross: number;
  effectiveHourly?: number;
  hoursPerWeek?: number;
};

export function annualGrossFromIncomeInput(input: IncomeInput): AnnualizeResult | null {
  switch (input.mode) {
    case "annual": {
      const g = input.annualGross;
      if (!Number.isFinite(g) || g < 0) return null;
      return { annualGross: g };
    }
    case "pay-period": {
      const n = PAY_PERIODS_PER_YEAR[input.payPeriod];
      const g = input.amount * n;
      if (!Number.isFinite(g) || g < 0) return null;
      return { annualGross: g };
    }
    case "hourly-custom": {
      const { hourlyRate, hoursPerWeek, weeksPerYear } = input;
      if (
        !Number.isFinite(hourlyRate) ||
        !Number.isFinite(hoursPerWeek) ||
        !Number.isFinite(weeksPerYear) ||
        hourlyRate < 0 ||
        hoursPerWeek < 0 ||
        weeksPerYear <= 0
      ) {
        return null;
      }
      const annualGross = hourlyRate * hoursPerWeek * weeksPerYear;
      return {
        annualGross,
        effectiveHourly: hourlyRate,
        hoursPerWeek,
      };
    }
    case "hourly-fulltime": {
      const { hourlyRate, preset, weeksPerYear } = input;
      const hoursPerWeek = FULL_TIME_HOURS[preset];
      if (
        !Number.isFinite(hourlyRate) ||
        !Number.isFinite(weeksPerYear) ||
        hourlyRate < 0 ||
        weeksPerYear <= 0
      ) {
        return null;
      }
      const annualGross = hourlyRate * hoursPerWeek * weeksPerYear;
      return {
        annualGross,
        effectiveHourly: hourlyRate,
        hoursPerWeek,
      };
    }
    default:
      return null;
  }
}
