export type PayPeriodType =
  | "annual"
  | "monthly"
  | "biweekly"
  | "weekly"
  | "semimonthly";

export type FullTimePreset = "40" | "37.5" | "44";

export type IncomeInput =
  | { mode: "annual"; annualGross: number }
  | {
      mode: "pay-period";
      payPeriod: PayPeriodType;
      /** Gross per pay period. */
      amount: number;
    }
  | {
      mode: "hourly-custom";
      hourlyRate: number;
      hoursPerWeek: number;
      weeksPerYear: number;
    }
  | {
      mode: "hourly-fulltime";
      hourlyRate: number;
      preset: FullTimePreset;
      weeksPerYear: number;
    };

export const FULL_TIME_HOURS: Record<FullTimePreset, number> = {
  "37.5": 37.5,
  "40": 40,
  "44": 44,
};

export const PAY_PERIODS_PER_YEAR: Record<PayPeriodType, number> = {
  annual: 1,
  monthly: 12,
  semimonthly: 24,
  biweekly: 26,
  weekly: 52,
};
