export interface LifecycleInputs {
  // Phase 1 - Accumulation
  monthlySIP: number;
  accumulationReturn: number;
  yearsToRetirement: number;

  // Phase 2 - Current Picture
  currentMonthlyIncome: number;
  incomeGrowthRate: number;
  currentMonthlyExpenses: number;
  monthlyEMI: number;
  inflationRate: number;

  // Phase 3 - Decumulation
  startingWithdrawal: number;
  postRetirementReturn: number;
  withdrawalEscalation: number;
  annualOneTimeExpense: number;
  oneTimeExpenseEscalation: number;
}

export interface LifecycleResult {
  corpusAtRetirement: number;
  futureMonthlyIncome: number;
  futureLivingExpense: number;
  swpOutcome: "Sustainable" | "Exhausts";
  exhaustsInYear: number | null;
  corpusTrajectory: { year: number; corpus: number }[];
}

export function calculateLifecycle(inputs: LifecycleInputs): LifecycleResult {
  const {
    monthlySIP,
    accumulationReturn,
    yearsToRetirement,
    currentMonthlyIncome,
    incomeGrowthRate,
    currentMonthlyExpenses,
    monthlyEMI,
    inflationRate,
    startingWithdrawal,
    postRetirementReturn,
    withdrawalEscalation,
    annualOneTimeExpense,
    oneTimeExpenseEscalation,
  } = inputs;

  // Phase 1: Accumulation (SIP)
  const monthlyAccumulationRate = accumulationReturn / 12 / 100;
  const accumulationMonths = yearsToRetirement * 12;

  let corpus = 0;
  for (let month = 1; month <= accumulationMonths; month++) {
    corpus = (corpus + monthlySIP) * (1 + monthlyAccumulationRate);
  }

  const corpusAtRetirement = Math.round(corpus);

  // Phase 2: Current Picture (informational only)
  const futureMonthlyIncome = currentMonthlyIncome * Math.pow(1 + incomeGrowthRate / 100, yearsToRetirement);
  const futureLivingExpense = (currentMonthlyExpenses - monthlyEMI) * Math.pow(1 + inflationRate / 100, yearsToRetirement);

  // Phase 3: Decumulation (SWP simulation)
  const monthlyPostRetirementRate = postRetirementReturn / 12 / 100;
  const retirementYears = 30; // Simulate 30 years post-retirement

  let currentCorpus = corpusAtRetirement;
  let currentWithdrawal = startingWithdrawal;
  let currentAnnualExpense = annualOneTimeExpense;
  const corpusTrajectory: { year: number; corpus: number }[] = [];

  let exhaustsInYear: number | null = null;

  for (let year = 1; year <= retirementYears; year++) {
    // Record trajectory every year
    corpusTrajectory.push({
      year,
      corpus: Math.round(currentCorpus),
    });

    // Check if exhausted
    if (currentCorpus <= 0) {
      exhaustsInYear = year;
      break;
    }

    // Process 12 months for this year
    for (let month = 1; month <= 12; month++) {
      // Withdraw monthly amount
      currentCorpus -= currentWithdrawal;

      // Withdraw annual one-time expense (spread across year or lump sum - doing lump sum at start of year)
      if (month === 1) {
        currentCorpus -= currentAnnualExpense;
      }

      // Grow remaining balance
      currentCorpus = currentCorpus * (1 + monthlyPostRetirementRate);

      // Check if exhausted mid-year
      if (currentCorpus <= 0) {
        exhaustsInYear = year;
        break;
      }
    }

    // Escalate withdrawal and one-time expense for next year
    if (exhaustsInYear !== null) {
      break;
    }
    currentWithdrawal = currentWithdrawal * (1 + withdrawalEscalation / 100);
    currentAnnualExpense = currentAnnualExpense * (1 + oneTimeExpenseEscalation / 100);
  }

  const swpOutcome = exhaustsInYear ? "Exhausts" : "Sustainable";

  return {
    corpusAtRetirement,
    futureMonthlyIncome: Math.round(futureMonthlyIncome),
    futureLivingExpense: Math.round(futureLivingExpense),
    swpOutcome,
    exhaustsInYear,
    corpusTrajectory,
  };
}
