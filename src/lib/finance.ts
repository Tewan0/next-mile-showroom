export interface FinanceInput {
  vehiclePrice: number;
  downPaymentPercent: number;
  termMonths: number;
  /** Effective (reducing-balance) annual interest rate in percent, e.g. 5.75 */
  effectiveAnnualRate: number;
}

export interface FinanceEstimate {
  downPaymentAmount: number;
  financedPrincipal: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  effectiveAnnualRate: number;
}

/**
 * Calculates amortized monthly payment using an effective (reducing-balance) annual rate.
 * Formula: M = P * [ r(1+r)^n ] / [ (1+r)^n - 1 ]
 * where r = effectiveAnnualRate / 100 / 12 and n = termMonths.
 */
export function calculateReducingBalanceFinance(
  input: FinanceInput
): FinanceEstimate {
  const safePrice = Math.max(0, input.vehiclePrice);
  const clampedDownPct = Math.min(80, Math.max(0, input.downPaymentPercent));
  const safeTerm = Math.max(1, Math.round(input.termMonths));
  const safeRate = Math.max(0, input.effectiveAnnualRate);

  const downPaymentAmount = Math.round(safePrice * (clampedDownPct / 100));
  const financedPrincipal = Math.max(0, safePrice - downPaymentAmount);

  if (financedPrincipal === 0) {
    return {
      downPaymentAmount,
      financedPrincipal: 0,
      monthlyPayment: 0,
      totalPayment: 0,
      totalInterest: 0,
      effectiveAnnualRate: safeRate,
    };
  }

  const monthlyRate = safeRate / 100 / 12;

  let monthlyPayment: number;
  if (monthlyRate === 0) {
    monthlyPayment = financedPrincipal / safeTerm;
  } else {
    const factor = Math.pow(1 + monthlyRate, safeTerm);
    monthlyPayment =
      (financedPrincipal * (monthlyRate * factor)) / (factor - 1);
  }

  const roundedMonthly = Math.round(monthlyPayment);
  const totalPayment = roundedMonthly * safeTerm;
  const totalInterest = Math.max(0, totalPayment - financedPrincipal);

  return {
    downPaymentAmount,
    financedPrincipal,
    monthlyPayment: roundedMonthly,
    totalPayment,
    totalInterest,
    effectiveAnnualRate: safeRate,
  };
}

export function formatThb(amount: number): string {
  return `฿${Math.round(amount).toLocaleString("th-TH")}`;
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("th-TH");
}

export function formatKm(km: number): string {
  return `${Math.round(km).toLocaleString("th-TH")} กม.`;
}
