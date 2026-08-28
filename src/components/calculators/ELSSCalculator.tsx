"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateELSS, ELSSInputs, ELSSResult } from "@/utils/calculators/elssCalculator";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

export default function ELSSCalculator() {
  const [inputs, setInputs] = useState<ELSSInputs>({
    annualInvestment: 150000,
    taxSlab: 30,
    expectedReturn: 15,
    years: 5,
  });

  const result = calculateELSS(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">ELSS Tax Saver</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <CalculatorInput
            label="Annual ELSS Investment"
            value={inputs.annualInvestment}
            onChange={(v) => setInputs({ ...inputs, annualInvestment: v })}
            min={500}
            max={150000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Tax Slab"
            value={inputs.taxSlab}
            onChange={(v) => setInputs({ ...inputs, taxSlab: v })}
            min={0}
            max={30}
            step={5}
            suffix="%"
          />
          <CalculatorInput
            label="Expected Return"
            value={inputs.expectedReturn}
            onChange={(v) => setInputs({ ...inputs, expectedReturn: v })}
            min={8}
            max={25}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Investment Period"
            value={inputs.years}
            onChange={(v) => setInputs({ ...inputs, years: v })}
            min={3}
            max={20}
            step={1}
            suffix=" years"
          />
        </div>

        {/* Results */}
        <div className="space-y-4">
          <ResultCard
            label="Maturity Value"
            value={result.maturityValue}
            highlight
          />
          <ResultCard
            label="Tax Saved (80C)"
            value={result.taxSaved}
            subtext="Per year"
          />
          <ResultCard
            label="Total Invested"
            value={result.totalInvested}
          />
          <ResultCard
            label="Net Cost (After Tax Benefit)"
            value={result.netCost}
            subtext="Total over period"
          />
          <ResultCard
            label="LTCG Tax"
            value={result.ltcgTax}
            subtext="10% above ₹1L"
          />
          <ResultCard
            label="Net Gain (Post Tax)"
            value={result.netGainPostTax}
          />
        </div>
      </div>

      {/* Note */}
      <div className="mt-8 p-4 rounded-xl bg-secondary/10 border border-secondary/30">
        <p className="text-sm text-gray-700">
          <strong>Note:</strong> ELSS has the shortest lock-in (3 years) among Section 80C options. 
          LTCG tax calculation is based on current rules (10% on gains above ₹1L) - verify current regulations as they may change.
        </p>
      </div>
    </div>
  );
}
