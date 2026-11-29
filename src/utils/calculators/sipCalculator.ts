export interface SIPInputs {
  monthlyAmount: number;
  annualReturn: number;
  years: number;
  annualStepUp: number;
}

export interface SIPYearData {
  year: number;
  invested: number;
  corpus: number;
  gain: number;
}

export interface SIPResult {
  totalCorpus: number;
  totalInvested: number;
  wealthGain: number;
  absoluteReturns: number;
  xirr: number;
  yearlyData: SIPYearData[];
}

export function calculateSIP(inputs: SIPInputs): SIPResult {
  const { monthlyAmount, annualReturn, years, annualStepUp } = inputs;
  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = years * 12;

  let corpus = 0;
  let totalInvested = 0;
  const yearlyData: SIPYearData[] = [];

  let currentMonthlyAmount = monthlyAmount;

  for (let month = 1; month <= totalMonths; month++) {
    // Step-up at the start of each new year
    if (month > 1 && (month - 1) % 12 === 0 && annualStepUp > 0) {
      currentMonthlyAmount = currentMonthlyAmount * (1 + annualStepUp / 100);
    }

    // Add investment and grow
    corpus = (corpus + currentMonthlyAmount) * (1 + monthlyRate);
    totalInvested += currentMonthlyAmount;

    // Record yearly data
    if (month % 12 === 0) {
      const year = month / 12;
      yearlyData.push({
        year,
        invested: Math.round(totalInvested),
        corpus: Math.round(corpus),
        gain: Math.round(corpus - totalInvested),
      });
    }
  }

  const wealthGain = corpus - totalInvested;
  const absoluteReturns = totalInvested > 0 ? (wealthGain / totalInvested) * 100 : 0;
  const xirr =
    years > 0 && totalInvested > 0 && corpus > 0
      ? (Math.pow(corpus / totalInvested, 1 / years) - 1) * 100
      : 0;

  return {
    totalCorpus: Math.round(corpus),
    totalInvested: Math.round(totalInvested),
    wealthGain: Math.round(wealthGain),
    absoluteReturns: Math.round(absoluteReturns * 100) / 100,
    xirr: Math.round(xirr * 100) / 100,
    yearlyData,
  };
}
