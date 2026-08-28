export interface GoalPlannerInputs {
  targetAmount: number;
  years: number;
  annualReturn: number;
  existingSavings: number;
}

export interface GoalPlannerResult {
  requiredMonthlySIP: number;
  requiredLumpsumToday: number;
  targetAmount: number;
  savingsGap: number;
  existingSavingsFutureValue: number;
  suggestedAllocation: { equity: number; debt: number };
}

export function calculateGoalPlanner(inputs: GoalPlannerInputs): GoalPlannerResult {
  const { targetAmount, years, annualReturn, existingSavings } = inputs;
  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = years * 12;

  // Calculate future value of existing savings
  let existingSavingsFV = existingSavings;
  for (let month = 1; month <= totalMonths; month++) {
    existingSavingsFV = existingSavingsFV * (1 + monthlyRate);
  }

  // Calculate the gap
  const savingsGap = Math.max(0, targetAmount - existingSavingsFV);

  // Calculate required monthly SIP to fill the gap
  // Using the SIP future value formula: FV = P * [((1+r)^n - 1) / r] * (1+r)
  // Solving for P: P = FV / [((1+r)^n - 1) / r] * (1+r)
  let requiredMonthlySIP = 0;
  if (savingsGap > 0 && monthlyRate > 0) {
    const fvFactor = Math.pow(1 + monthlyRate, totalMonths);
    const sipFactor = (fvFactor - 1) / monthlyRate * (1 + monthlyRate);
    requiredMonthlySIP = savingsGap / sipFactor;
  }

  // Calculate required lumpsum today
  const requiredLumpsumToday = savingsGap / Math.pow(1 + annualReturn / 100, years);

  // Suggested asset allocation based on time to goal
  let equityAllocation: number;
  if (years <= 3) {
    equityAllocation = 20; // Conservative
  } else if (years <= 7) {
    equityAllocation = 50; // Balanced
  } else if (years <= 15) {
    equityAllocation = 70; // Growth
  } else {
    equityAllocation = 80; // Aggressive
  }

  return {
    requiredMonthlySIP: Math.round(requiredMonthlySIP),
    requiredLumpsumToday: Math.round(requiredLumpsumToday),
    targetAmount,
    savingsGap: Math.round(savingsGap),
    existingSavingsFutureValue: Math.round(existingSavingsFV),
    suggestedAllocation: {
      equity: equityAllocation,
      debt: 100 - equityAllocation,
    },
  };
}
