export interface InflationInputs {
  investmentAmount: number;
  nominalReturn: number;
  inflationRate: number;
  years: number;
}

export interface InflationYearData {
  year: number;
  nominalValue: number;
  realValue: number;
  erosion: number;
}

export interface InflationResult {
  nominalValue: number;
  realValue: number;
  nominalCAGR: number;
  realCAGR: number;
  inflationErosion: number;
  futureCostOf100k: number;
  yearlyData: InflationYearData[];
}

export function calculateInflation(inputs: InflationInputs): InflationResult {
  const { investmentAmount, nominalReturn, inflationRate, years } = inputs;
  const monthlyNominalRate = nominalReturn / 12 / 100;
  const totalMonths = years * 12;

  // Calculate nominal value
  let nominalValue = investmentAmount;
  for (let month = 1; month <= totalMonths; month++) {
    nominalValue = nominalValue * (1 + monthlyNominalRate);
  }

  // Calculate real value (adjusted for inflation)
  const realValue = nominalValue / Math.pow(1 + inflationRate / 100, years);

  // Calculate CAGRs
  const nominalCAGR =
    investmentAmount > 0 && years > 0 && nominalValue > 0
      ? (Math.pow(nominalValue / investmentAmount, 1 / years) - 1) * 100
      : 0;
  const realCAGR = ((1 + nominalReturn / 100) / (1 + inflationRate / 100) - 1) * 100;

  // Inflation erosion
  const inflationErosion = nominalValue - realValue;

  // Future cost of today's ₹1,00,000
  const futureCostOf100k = 100000 * Math.pow(1 + inflationRate / 100, years);

  // Year-wise data
  const yearlyData: InflationYearData[] = [];
  let runningNominal = investmentAmount;
  for (let year = 1; year <= years; year++) {
    const monthsInYear = 12;
    for (let month = 1; month <= monthsInYear; month++) {
      runningNominal = runningNominal * (1 + monthlyNominalRate);
    }
    const yearRealValue = runningNominal / Math.pow(1 + inflationRate / 100, year);
    const yearErosion = runningNominal - yearRealValue;

    yearlyData.push({
      year,
      nominalValue: Math.round(runningNominal),
      realValue: Math.round(yearRealValue),
      erosion: Math.round(yearErosion),
    });
  }

  return {
    nominalValue: Math.round(nominalValue),
    realValue: Math.round(realValue),
    nominalCAGR: Math.round(nominalCAGR * 100) / 100,
    realCAGR: Math.round(realCAGR * 100) / 100,
    inflationErosion: Math.round(inflationErosion),
    futureCostOf100k: Math.round(futureCostOf100k),
    yearlyData,
  };
}
