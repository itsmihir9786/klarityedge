export interface SWPInputs {
  initialInvestment: number;
  monthlyWithdrawal: number;
  annualReturn: number;
  years: number;
}

export interface SWPYearData {
  year: number;
  openingBalance: number;
  withdrawn: number;
  closingBalance: number;
}

export interface SWPResult {
  remainingCorpus: number;
  totalWithdrawn: number;
  isSustainable: boolean;
  maxSafeWithdrawal: number;
  exhaustsIn: { year: number; month: number } | null;
  yearlyData: SWPYearData[];
}

export function calculateSWP(inputs: SWPInputs): SWPResult {
  const { initialInvestment, monthlyWithdrawal, annualReturn, years } = inputs;
  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = years * 12;

  let balance = initialInvestment;
  let totalWithdrawn = 0;
  const yearlyData: SWPYearData[] = [];

  let exhaustsIn: { year: number; month: number } | null = null;
  let yearOpeningBalance = initialInvestment;
  let yearWithdrawn = 0;

  for (let month = 1; month <= totalMonths; month++) {
    if ((month - 1) % 12 === 0) {
      yearOpeningBalance = balance;
      yearWithdrawn = 0;
    }

    // Withdraw first
    const withdrawal = Math.min(monthlyWithdrawal, Math.max(0, balance));
    balance -= withdrawal;
    totalWithdrawn += withdrawal;
    yearWithdrawn += withdrawal;

    // Grow remaining balance
    balance = balance * (1 + monthlyRate);

    // Check if exhausted
    if (balance <= 0 && !exhaustsIn) {
      exhaustsIn = { year: Math.ceil(month / 12), month: month % 12 || 12 };
      yearlyData.push({
        year: Math.ceil(month / 12),
        openingBalance: Math.round(yearOpeningBalance),
        withdrawn: Math.round(yearWithdrawn),
        closingBalance: 0,
      });
      break;
    }

    // Record yearly data at year-end
    if (month % 12 === 0) {
      const year = month / 12;
      yearlyData.push({
        year,
        openingBalance: Math.round(yearOpeningBalance),
        withdrawn: Math.round(yearWithdrawn),
        closingBalance: Math.round(balance),
      });
    }
  }

  const isSustainable = !exhaustsIn;
  const remainingCorpus = Math.round(Math.max(0, balance));

  // Binary search for max safe withdrawal
  let maxSafeWithdrawal = 0;
  let low = 0;
  let high = monthlyWithdrawal * 2; // Start with a reasonable upper bound

  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    const testResult = testWithdrawal(initialInvestment, mid, annualReturn, years);
    
    if (testResult.isSustainable) {
      maxSafeWithdrawal = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  return {
    remainingCorpus,
    totalWithdrawn: Math.round(totalWithdrawn),
    isSustainable,
    maxSafeWithdrawal: Math.round(maxSafeWithdrawal),
    exhaustsIn,
    yearlyData,
  };
}

function testWithdrawal(
  initialInvestment: number,
  monthlyWithdrawal: number,
  annualReturn: number,
  years: number
): { isSustainable: boolean } {
  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = years * 12;
  let balance = initialInvestment;

  for (let month = 1; month <= totalMonths; month++) {
    balance -= monthlyWithdrawal;
    balance = balance * (1 + monthlyRate);
    if (balance <= 0) return { isSustainable: false };
  }

  return { isSustainable: true };
}
