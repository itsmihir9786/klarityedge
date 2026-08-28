export interface RetirementInputs {
  monthlyIncome: number;
  monthlyExpenses: number;
  yearsToRetirement: number;
  inflationRate: number;
  expectedSIPReturn: number;
  safeWithdrawalRate: number;
}

export interface RetirementResult {
  requiredMonthlySIP: number;
  monthlySurplusToday: number;
  futureCostOfExpenses: number;
  retirementCorpusNeeded: number;
  extraSurplusAfterSIP: number;
  entireSurplusInvestedFV: number;
  entireSurplusInvestedReal: number;
}

export function calculateRetirement(inputs: RetirementInputs): RetirementResult {
  const {
    monthlyIncome,
    monthlyExpenses,
    yearsToRetirement,
    inflationRate,
    expectedSIPReturn,
    safeWithdrawalRate,
  } = inputs;

  // Calculate future monthly expense (inflated)
  const futureMonthlyExpense = monthlyExpenses * Math.pow(1 + inflationRate / 100, yearsToRetirement);

  // Required retirement corpus using safe withdrawal rate
  const annualExpenseNeeded = futureMonthlyExpense * 12;
  const retirementCorpusNeeded = annualExpenseNeeded / (safeWithdrawalRate / 100);

  // Calculate required monthly SIP to reach corpus
  const monthlyRate = expectedSIPReturn / 12 / 100;
  const totalMonths = yearsToRetirement * 12;
  
  let requiredMonthlySIP = 0;
  if (monthlyRate > 0 && totalMonths > 0) {
    const fvFactor = Math.pow(1 + monthlyRate, totalMonths);
    const sipFactor = (fvFactor - 1) / monthlyRate * (1 + monthlyRate);
    requiredMonthlySIP = retirementCorpusNeeded / sipFactor;
  }

  // Monthly surplus today
  const monthlySurplusToday = monthlyIncome - monthlyExpenses;

  // Extra surplus after SIP
  const extraSurplusAfterSIP = monthlySurplusToday - requiredMonthlySIP;

  // If entire surplus were invested
  let entireSurplusInvestedFV = 0;
  if (monthlySurplusToday > 0 && monthlyRate > 0) {
    const fvFactor = Math.pow(1 + monthlyRate, totalMonths);
    const sipFactor = (fvFactor - 1) / monthlyRate * (1 + monthlyRate);
    entireSurplusInvestedFV = monthlySurplusToday * sipFactor;
  }

  // Real value (today's rupees)
  const entireSurplusInvestedReal = entireSurplusInvestedFV / Math.pow(1 + inflationRate / 100, yearsToRetirement);

  return {
    requiredMonthlySIP: Math.round(requiredMonthlySIP),
    monthlySurplusToday: Math.round(monthlySurplusToday),
    futureCostOfExpenses: Math.round(futureMonthlyExpense),
    retirementCorpusNeeded: Math.round(retirementCorpusNeeded),
    extraSurplusAfterSIP: Math.round(extraSurplusAfterSIP),
    entireSurplusInvestedFV: Math.round(entireSurplusInvestedFV),
    entireSurplusInvestedReal: Math.round(entireSurplusInvestedReal),
  };
}
