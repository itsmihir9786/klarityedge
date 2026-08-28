export interface ELSSInputs {
  annualInvestment: number;
  taxSlab: number;
  expectedReturn: number;
  years: number;
}

export interface ELSSResult {
  maturityValue: number;
  taxSaved: number;
  totalInvested: number;
  netCost: number;
  ltcgTax: number;
  netGainPostTax: number;
}

export function calculateELSS(inputs: ELSSInputs): ELSSResult {
  const { annualInvestment, taxSlab, expectedReturn, years } = inputs;
  const monthlyRate = expectedReturn / 12 / 100;
  const totalMonths = years * 12;

  // Calculate maturity value (assuming annual investment at start of each year)
  let maturityValue = 0;
  for (let year = 0; year < years; year++) {
    let yearValue = annualInvestment;
    const remainingMonths = (years - year) * 12;
    for (let month = 1; month <= remainingMonths; month++) {
      yearValue = yearValue * (1 + monthlyRate);
    }
    maturityValue += yearValue;
  }

  const totalInvested = annualInvestment * years;
  const taxSaved = annualInvestment * (taxSlab / 100);
  const netCost = annualInvestment - taxSaved; // Net cost per year
  const totalNetCost = netCost * years;

  const totalGain = maturityValue - totalInvested;
  
  // LTCG Tax: 10% on gains above ₹1L
  // Note: Current LTCG rules may change - verify current regulations
  const ltcgThreshold = 100000;
  const taxableGain = Math.max(0, totalGain - ltcgThreshold);
  const ltcgTax = taxableGain * 0.10;

  const netGainPostTax = totalGain - ltcgTax;

  return {
    maturityValue: Math.round(maturityValue),
    taxSaved: Math.round(taxSaved),
    totalInvested,
    netCost: Math.round(totalNetCost),
    ltcgTax: Math.round(ltcgTax),
    netGainPostTax: Math.round(netGainPostTax),
  };
}
