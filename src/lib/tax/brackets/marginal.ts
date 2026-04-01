/** Progressive tax on marginal brackets. Last bracket must have upper: Infinity. */
export function marginalTax(
  taxableIncome: number,
  brackets: { upper: number; rate: number }[],
): number {
  if (taxableIncome <= 0 || !Number.isFinite(taxableIncome)) return 0;
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (taxableIncome <= prev) break;
    const ceiling = b.upper;
    const chunk = Math.min(taxableIncome, ceiling) - prev;
    if (chunk > 0) tax += chunk * b.rate;
    prev = ceiling;
    if (ceiling === Infinity) break;
  }
  return tax;
}

/** Net tax after a non-refundable credit applied at `creditRate` (typically lowest bracket rate). */
export function netTaxAfterCredit(
  grossTax: number,
  creditAmount: number,
  creditRate: number,
): number {
  const credit = creditAmount * creditRate;
  return Math.max(0, grossTax - credit);
}
