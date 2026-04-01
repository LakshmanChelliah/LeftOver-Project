"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildBudgetSummary } from "@/lib/budget";
import type { ExpenseFrequency, ExpenseLine } from "@/lib/expenses";
import { annualGrossFromIncomeInput } from "@/lib/income/annualize";
import type {
  FullTimePreset,
  IncomeInput,
  PayPeriodType,
} from "@/lib/income/types";
import {
  annualToBiweekly,
  annualToMonthly,
  annualToWeekly,
} from "@/lib/periods";
import { TAX_YEAR } from "@/lib/tax/constants";
import { computeNetAfterTax } from "@/lib/tax/engine";
import {
  PROVINCE_CODES,
  PROVINCE_LABELS,
  type ProvinceCode,
} from "@/lib/tax/provinces";
import {
  parsePersistedState,
  persistedStateSchema,
  sanitizeExpenseLabel,
} from "@/lib/validation/schemas";
import { Plus, Trash2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const STORAGE_KEY = "leftover-state-v1";

function newExpenseRow(): ExpenseLine {
  return {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `e-${Date.now()}-${Math.random()}`,
    label: "",
    amount: 0,
    frequency: "monthly",
  };
}

export function CalculatorApp() {
  const [province, setProvince] = useState<ProvinceCode>("ON");
  const [incomeMode, setIncomeMode] = useState<IncomeInput["mode"]>("annual");
  const [annualGrossInput, setAnnualGrossInput] = useState("80000");
  const [payPeriod, setPayPeriod] = useState<PayPeriodType>("biweekly");
  const [payPeriodAmount, setPayPeriodAmount] = useState("3000");
  const [hourlyRate, setHourlyRate] = useState("35");
  const [hoursPerWeek, setHoursPerWeek] = useState("40");
  const [weeksPerYear, setWeeksPerYear] = useState("52");
  const [fullTimePreset, setFullTimePreset] = useState<FullTimePreset>("40");
  const [expenses, setExpenses] = useState<ExpenseLine[]>([newExpenseRow()]);
  const skipPersistMount = useRef(true);

  const incomePayload = useMemo((): IncomeInput | null => {
    const parse = (s: string) => {
      const n = Number.parseFloat(s);
      return Number.isFinite(n) ? n : NaN;
    };
    switch (incomeMode) {
      case "annual": {
        const annualGross = parse(annualGrossInput);
        if (!Number.isFinite(annualGross)) return null;
        return { mode: "annual", annualGross };
      }
      case "pay-period": {
        const amount = parse(payPeriodAmount);
        if (!Number.isFinite(amount)) return null;
        return { mode: "pay-period", payPeriod, amount };
      }
      case "hourly-custom": {
        const rate = parse(hourlyRate);
        const h = parse(hoursPerWeek);
        const w = parse(weeksPerYear);
        if (!Number.isFinite(rate) || !Number.isFinite(h) || !Number.isFinite(w))
          return null;
        return {
          mode: "hourly-custom",
          hourlyRate: rate,
          hoursPerWeek: h,
          weeksPerYear: w,
        };
      }
      case "hourly-fulltime": {
        const rate = parse(hourlyRate);
        const w = parse(weeksPerYear);
        if (!Number.isFinite(rate) || !Number.isFinite(w)) return null;
        return {
          mode: "hourly-fulltime",
          hourlyRate: rate,
          preset: fullTimePreset,
          weeksPerYear: w,
        };
      }
      default:
        return null;
    }
  }, [
    incomeMode,
    annualGrossInput,
    payPeriod,
    payPeriodAmount,
    hourlyRate,
    hoursPerWeek,
    weeksPerYear,
    fullTimePreset,
  ]);

  const annualized = useMemo(() => {
    if (!incomePayload) return null;
    return annualGrossFromIncomeInput(incomePayload);
  }, [incomePayload]);

  const tax = useMemo(() => {
    if (!annualized || !Number.isFinite(annualized.annualGross)) return null;
    return computeNetAfterTax(annualized.annualGross, province);
  }, [annualized, province]);

  const budget = useMemo(() => {
    if (!tax) return null;
    return buildBudgetSummary(tax.netAfterTax, expenses);
  }, [tax, expenses]);

  const persist = useCallback(() => {
    const annual = Number.parseFloat(annualGrossInput) || 0;
    const payAmt = Number.parseFloat(payPeriodAmount) || 0;
    const raw = {
      v: 1 as const,
      province,
      incomeMode,
      annualAmount: annual,
      payPeriod,
      payPeriodAmount: payAmt,
      hourlyRate: Number.parseFloat(hourlyRate) || 0,
      hoursPerWeek: Number.parseFloat(hoursPerWeek) || 0,
      weeksPerYear: Number.parseFloat(weeksPerYear) || 52,
      fullTimePreset,
      expenses: expenses.map((e) => ({
        id: e.id,
        label: sanitizeExpenseLabel(e.label),
        amount: e.amount,
        frequency: e.frequency,
      })),
    };
    const parsed = persistedStateSchema.safeParse(raw);
    if (!parsed.success) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
    } catch {
      /* quota */
    }
  }, [
    province,
    incomeMode,
    annualGrossInput,
    payPeriod,
    payPeriodAmount,
    hourlyRate,
    hoursPerWeek,
    weeksPerYear,
    fullTimePreset,
    expenses,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw) as unknown;
        const s = parsePersistedState(data);
        if (s) {
          setProvince(s.province as ProvinceCode);
          setIncomeMode(s.incomeMode);
          if (s.annualAmount != null) setAnnualGrossInput(String(s.annualAmount));
          if (s.payPeriod) setPayPeriod(s.payPeriod);
          if (s.payPeriodAmount != null)
            setPayPeriodAmount(String(s.payPeriodAmount));
          if (s.hourlyRate != null) setHourlyRate(String(s.hourlyRate));
          if (s.hoursPerWeek != null) setHoursPerWeek(String(s.hoursPerWeek));
          if (s.weeksPerYear != null) setWeeksPerYear(String(s.weeksPerYear));
          if (s.fullTimePreset) setFullTimePreset(s.fullTimePreset);
          if (s.expenses?.length) setExpenses(s.expenses);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (skipPersistMount.current) {
      skipPersistMount.current = false;
      return;
    }
    persist();
  }, [persist]);

  useEffect(() => {
    if (typeof window === "undefined" || !annualized) return;
    const p = new URLSearchParams(window.location.search);
    p.set("province", province);
    p.set("mode", incomeMode);
    p.set("gross", String(Math.round(annualized.annualGross)));
    const base = window.location.pathname;
    const next = `${base}?${p.toString()}`;
    window.history.replaceState(null, "", next);
  }, [province, incomeMode, annualized]);

  const updateExpense = (
    id: string,
    patch: Partial<Pick<ExpenseLine, "label" | "amount" | "frequency">>,
  ) => {
    setExpenses((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  };

  const removeExpense = (id: string) => {
    setExpenses((prev) => (prev.length <= 1 ? prev : prev.filter((e) => e.id !== id)));
  };

  const addExpense = () => {
    setExpenses((prev) => [...prev, newExpenseRow()]);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">LeftOver</h1>
          <p className="text-muted-foreground max-w-2xl">
            Canadian take-home pay & budget — estimate. Enter your income and
            expenses to see net after tax (CPP/EI and non-Quebec provincial tax)
            and what&apos;s left by week, month, and year.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Alert>
        <AlertTitle>Estimate only</AlertTitle>
        <AlertDescription>
          Not tax, legal, or payroll advice. Quebec is not supported. Rates use
          {TAX_YEAR} parameters — verify with CRA before relying on results.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Income & province</CardTitle>
            <CardDescription>
              Choose how you&apos;re paid and your province or territory.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="province">Province / territory</Label>
              <Select
                value={province}
                onValueChange={(v) => setProvince(v as ProvinceCode)}
              >
                <SelectTrigger id="province">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVINCE_CODES.map((code) => (
                    <SelectItem key={code} value={code}>
                      {code} — {PROVINCE_LABELS[code]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Income type</Label>
              <Select
                value={incomeMode}
                onValueChange={(v) => setIncomeMode(v as IncomeInput["mode"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="annual">Annual salary (gross)</SelectItem>
                  <SelectItem value="pay-period">Per pay period</SelectItem>
                  <SelectItem value="hourly-custom">Hourly (custom hours)</SelectItem>
                  <SelectItem value="hourly-fulltime">
                    Hourly (full-time preset)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {incomeMode === "annual" && (
              <div className="space-y-2">
                <Label htmlFor="annualGross">Annual gross ($)</Label>
                <Input
                  id="annualGross"
                  inputMode="decimal"
                  value={annualGrossInput}
                  onChange={(e) => setAnnualGrossInput(e.target.value)}
                />
              </div>
            )}

            {incomeMode === "pay-period" && (
              <>
                <div className="space-y-2">
                  <Label>Pay period</Label>
                  <Select
                    value={payPeriod}
                    onValueChange={(v) => setPayPeriod(v as PayPeriodType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      <SelectItem value="semimonthly">Semi-monthly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="annual">Annual (one payment)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payAmt">Gross per period ($)</Label>
                  <Input
                    id="payAmt"
                    inputMode="decimal"
                    value={payPeriodAmount}
                    onChange={(e) => setPayPeriodAmount(e.target.value)}
                  />
                </div>
              </>
            )}

            {(incomeMode === "hourly-custom" ||
              incomeMode === "hourly-fulltime") && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="rate">Hourly rate ($)</Label>
                  <Input
                    id="rate"
                    inputMode="decimal"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                  />
                </div>
                {incomeMode === "hourly-custom" && (
                  <div className="space-y-2">
                    <Label htmlFor="hpw">Hours per week</Label>
                    <Input
                      id="hpw"
                      inputMode="decimal"
                      value={hoursPerWeek}
                      onChange={(e) => setHoursPerWeek(e.target.value)}
                    />
                  </div>
                )}
                {incomeMode === "hourly-fulltime" && (
                  <div className="space-y-2">
                    <Label>Full-time schedule</Label>
                    <Select
                      value={fullTimePreset}
                      onValueChange={(v) =>
                        setFullTimePreset(v as FullTimePreset)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="37.5">37.5 h / week</SelectItem>
                        <SelectItem value="40">40 h / week</SelectItem>
                        <SelectItem value="44">44 h / week</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="wpy">Weeks per year</Label>
                  <Input
                    id="wpy"
                    inputMode="decimal"
                    value={weeksPerYear}
                    onChange={(e) => setWeeksPerYear(e.target.value)}
                  />
                </div>
              </>
            )}

            {annualized && (
              <p className="text-sm text-muted-foreground">
                Implied annual gross:{" "}
                <span className="font-medium tabular-nums text-foreground">
                  ${annualized.annualGross.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </span>
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Results</CardTitle>
            <CardDescription>After CPP, EI, and income tax.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!tax && (
              <p className="text-sm text-muted-foreground">
                Enter valid numbers to see results.
              </p>
            )}
            {tax && (
              <>
                <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                  <div>
                    <div className="text-xs text-muted-foreground">Yearly</div>
                    <div className="text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      ${tax.netAfterTax.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Net after tax</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Monthly</div>
                    <div className="text-lg font-semibold tabular-nums">
                      ${annualToMonthly(tax.netAfterTax).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Biweekly</div>
                    <div className="text-lg font-semibold tabular-nums">
                      ${annualToBiweekly(tax.netAfterTax).toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">26 pays/yr</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Weekly</div>
                    <div className="text-lg font-semibold tabular-nums">
                      ${annualToWeekly(tax.netAfterTax).toLocaleString()}
                    </div>
                  </div>
                </div>
                <Separator />
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Federal tax</dt>
                  <dd className="text-right tabular-nums">${tax.federalTax}</dd>
                  <dt className="text-muted-foreground">Provincial tax</dt>
                  <dd className="text-right tabular-nums">${tax.provincialTax}</dd>
                  <dt className="text-muted-foreground">CPP (employee)</dt>
                  <dd className="text-right tabular-nums">${tax.cpp}</dd>
                  <dt className="text-muted-foreground">EI (employee)</dt>
                  <dd className="text-right tabular-nums">${tax.ei}</dd>
                </dl>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expenses</CardTitle>
          <CardDescription>
            Name optional. Amount is per week, biweekly pay period, month, or year
            (annualized for totals).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {expenses.map((row) => (
            <div
              key={row.id}
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1">
                <Label className="sr-only">Label</Label>
                <Input
                  placeholder="e.g. Rent, phone"
                  value={row.label}
                  onChange={(e) =>
                    updateExpense(row.id, {
                      label: sanitizeExpenseLabel(e.target.value),
                    })
                  }
                />
              </div>
              <div className="w-full sm:w-32 space-y-1">
                <Label className="sr-only">Amount</Label>
                <Input
                  inputMode="decimal"
                  value={row.amount === 0 ? "" : String(row.amount)}
                  onChange={(e) => {
                    const v = Number.parseFloat(e.target.value);
                    updateExpense(row.id, {
                      amount: Number.isFinite(v) ? v : 0,
                    });
                  }}
                />
              </div>
              <div className="w-full sm:w-40 space-y-1">
                <Label className="sr-only">Frequency</Label>
                <Select
                  value={row.frequency}
                  onValueChange={(v) =>
                    updateExpense(row.id, {
                      frequency: v as ExpenseFrequency,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Biweekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="annual">Annual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeExpense(row.id)}
                aria-label="Remove expense"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addExpense}>
            <Plus className="mr-2 h-4 w-4" />
            Add expense
          </Button>
        </CardContent>
      </Card>

      {budget && tax && (
        <Card>
          <CardHeader>
            <CardTitle>Budget breakdown</CardTitle>
            <CardDescription>
              Share of net after tax and remainder (surplus or shortfall).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="table">
              <TabsList>
                <TabsTrigger value="table">Table</TabsTrigger>
                <TabsTrigger value="summary">Summary</TabsTrigger>
              </TabsList>
              <TabsContent value="table" className="pt-4">
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Expense</TableHead>
                        <TableHead className="text-right tabular-nums">
                          $/week
                        </TableHead>
                        <TableHead className="text-right tabular-nums">
                          $/2 wk
                        </TableHead>
                        <TableHead className="text-right tabular-nums">
                          $/month
                        </TableHead>
                        <TableHead className="text-right tabular-nums">
                          $/year
                        </TableHead>
                        <TableHead className="text-right tabular-nums">
                          % of net
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {budget.lines.map((line) => (
                        <TableRow key={line.id}>
                          <TableCell>
                            {line.label || (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            ${line.weekly.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            ${line.biweekly.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            ${line.monthly.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            ${line.annual.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {line.percentOfNetAfterTax != null
                              ? `${line.percentOfNetAfterTax}%`
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-medium">
                        <TableCell>Total expenses</TableCell>
                        <TableCell className="text-right tabular-nums">
                          ${annualToWeekly(budget.totalAnnualExpenses).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          ${annualToBiweekly(budget.totalAnnualExpenses).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          ${annualToMonthly(budget.totalAnnualExpenses).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          ${budget.totalAnnualExpenses.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {budget.totalExpensesPercentOfNet != null
                            ? `${budget.totalExpensesPercentOfNet}%`
                            : "—"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Separator className="my-2" />
                        </TableCell>
                      </TableRow>
                      <TableRow className="font-semibold">
                        <TableCell>Net after expenses (annual)</TableCell>
                        <TableCell
                          colSpan={5}
                          className="text-right tabular-nums"
                        >
                          <Badge
                            variant={
                              budget.remainderAnnual >= 0
                                ? "default"
                                : "destructive"
                            }
                            className="tabular-nums"
                          >
                            ${budget.remainderAnnual.toLocaleString()}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
              <TabsContent value="summary" className="pt-4 space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Net after tax: </span>
                  <span className="font-medium tabular-nums">
                    ${tax.netAfterTax.toLocaleString()}/yr
                  </span>
                </p>
                <p>
                  <span className="text-muted-foreground">Total expenses: </span>
                  <span className="font-medium tabular-nums">
                    ${budget.totalAnnualExpenses.toLocaleString()}/yr
                  </span>
                </p>
                <p>
                  <span className="text-muted-foreground">Left over: </span>
                  <span className="font-medium tabular-nums">
                    ${budget.remainderAnnual.toLocaleString()}/yr (
                    {annualToMonthly(budget.remainderAnnual).toLocaleString()}
                    /mo, {annualToBiweekly(budget.remainderAnnual).toLocaleString()}
                    /2 wk, {annualToWeekly(budget.remainderAnnual).toLocaleString()}
                    /wk)
                  </span>
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <footer className="text-xs text-muted-foreground pb-8">
        <p>
          Quebec not supported — payroll and provincial tax differ. CRA:{" "}
          <a
            className="underline hover:text-foreground"
            href="https://www.canada.ca/en/revenue-agency.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            canada.ca/revenue-agency
          </a>
        </p>
      </footer>
    </div>
  );
}
