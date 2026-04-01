import { z } from "zod";
import {
  MAX_ANNUAL_GROSS,
  MAX_EXPENSE_AMOUNT,
  MAX_EXPENSE_LABEL_LENGTH,
  MAX_EXPENSE_ROWS,
} from "@/lib/tax/constants";
const PROVINCE_TUPLE = [
  "AB",
  "BC",
  "MB",
  "NB",
  "NL",
  "NS",
  "NT",
  "NU",
  "ON",
  "PE",
  "SK",
  "YT",
] as const;

const provinceSchema = z.enum(PROVINCE_TUPLE);

const expenseFrequencySchema = z.enum([
  "weekly",
  "biweekly",
  "monthly",
  "annual",
]);

export const expenseLineSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(MAX_EXPENSE_LABEL_LENGTH).transform((s) => s.trim()),
  amount: z.number().finite().min(0).max(MAX_EXPENSE_AMOUNT),
  frequency: expenseFrequencySchema,
});

export const persistedStateSchema = z.object({
  v: z.literal(1),
  province: provinceSchema,
  incomeMode: z.enum(["annual", "pay-period", "hourly-custom", "hourly-fulltime"]),
  annualAmount: z.number().finite().min(0).max(MAX_ANNUAL_GROSS).optional(),
  payPeriod: z
    .enum(["annual", "monthly", "biweekly", "weekly", "semimonthly"])
    .optional(),
  payPeriodAmount: z.number().finite().min(0).max(MAX_ANNUAL_GROSS).optional(),
  hourlyRate: z.number().finite().min(0).max(MAX_ANNUAL_GROSS).optional(),
  hoursPerWeek: z.number().finite().min(0).max(168).optional(),
  weeksPerYear: z.number().finite().min(1).max(52).optional(),
  fullTimePreset: z.enum(["37.5", "40", "44"]).optional(),
  expenses: z.array(expenseLineSchema).max(MAX_EXPENSE_ROWS),
});

export type PersistedState = z.infer<typeof persistedStateSchema>;

export function parsePersistedState(raw: unknown): PersistedState | null {
  const r = persistedStateSchema.safeParse(raw);
  return r.success ? r.data : null;
}

/** Sanitize expense label for display (strip control chars). */
export function sanitizeExpenseLabel(label: string): string {
  return label
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, MAX_EXPENSE_LABEL_LENGTH)
    .trim();
}

export const urlSearchSchema = z.object({
  province: provinceSchema.optional(),
  mode: z
    .enum(["annual", "pay-period", "hourly-custom", "hourly-fulltime"])
    .optional(),
  annual: z.coerce.number().finite().min(0).max(MAX_ANNUAL_GROSS).optional(),
  pay: z
    .enum(["annual", "monthly", "biweekly", "weekly", "semimonthly"])
    .optional(),
  payAmt: z.coerce.number().finite().min(0).max(MAX_ANNUAL_GROSS).optional(),
  rate: z.coerce.number().finite().min(0).max(MAX_ANNUAL_GROSS).optional(),
  h: z.coerce.number().finite().min(0).max(168).optional(),
  w: z.coerce.number().finite().min(1).max(52).optional(),
  ft: z.enum(["37.5", "40", "44"]).optional(),
});

export type UrlSearchInput = z.infer<typeof urlSearchSchema>;
