/** Tax and payroll constants. Estimates for 2026 — verify against CRA before tax season. */
export const TAX_YEAR = 2026;

/** Maximum annual gross for sanity checks (input validation). */
export const MAX_ANNUAL_GROSS = 50_000_000;

/** Maximum expense line amount (currency units). */
export const MAX_EXPENSE_AMOUNT = 50_000_000;

/** Maximum length for expense label (characters). */
export const MAX_EXPENSE_LABEL_LENGTH = 128;

/** Maximum number of expense rows (localStorage / URL safety). */
export const MAX_EXPENSE_ROWS = 50;

/** Round cents for display (2 decimal places). */
export function roundMoney(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}
