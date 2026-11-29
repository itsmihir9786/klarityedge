export interface LumpsumInputs {
  investmentAmount: number;
  annualReturn: number;
  years: number;
}

export interface LumpsumYearData {
  year: number;
  value: number;
  gain: number;
  cagr: number;
}

export interface LumpsumResult {
  maturityValue: number;
  capitalInvested: number;
  totalGain: number;
  absoluteReturns: number;
  conservativeValue: number;
  aggressiveValue: number;
  yearlyData: LumpsumYearData[];
}

export function calculateLumpsum(inputs: LumpsumInputs): LumpsumResult {
  const { investmentAmount, annualReturn, years } = inputs;
  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = years * 12;

  let value = investmentAmount;
  const yearlyData: LumpsumYearData[] = [];

  for (let month = 1; month <= totalMonths; month++) {
    value = value * (1 + monthlyRate);

    if (month % 12 === 0) {
      const year = month / 12;
      const gain = value - investmentAmount;
      const cagr =
        investmentAmount > 0 && value > 0
          ? (Math.pow(value / investmentAmount, 1 / year) - 1) * 100
          : 0;
      
      yearlyData.push({
        year,
        value: Math.round(value),
        gain: Math.round(gain),
        cagr: Math.round(cagr * 100) / 100,
      });
    }
  }

  const totalGain = value - investmentAmount;
  const absoluteReturns =
    investmentAmount > 0 ? (totalGain / investmentAmount) * 100 : 0;

  // Conservative (8%) and Aggressive (18%) comparisons
  const conservativeRate = 8 / 12 / 100;
  const aggressiveRate = 18 / 12 / 100;

  let conservativeValue = investmentAmount;
  let aggressiveValue = investmentAmount;

  for (let month = 1; month <= totalMonths; month++) {
    conservativeValue = conservativeValue * (1 + conservativeRate);
    aggressiveValue = aggressiveValue * (1 + aggressiveRate);
  }

  return {
    maturityValue: Math.round(value),
    capitalInvested: investmentAmount,
    totalGain: Math.round(totalGain),
    absoluteReturns: Math.round(absoluteReturns * 100) / 100,
    conservativeValue: Math.round(conservativeValue),
    aggressiveValue: Math.round(aggressiveValue),
    yearlyData,
  };
}
