"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateLumpsum, LumpsumInputs, LumpsumResult } from "@/utils/calculators/lumpsumCalculator";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

export default function LumpsumCalculator() {
  const [inputs, setInputs] = useState<LumpsumInputs>({
    investmentAmount: 100000,
    annualReturn: 14,
    years: 10,
  });

  const result = calculateLumpsum(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Lumpsum Calculator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <CalculatorInput
            label="Investment Amount"
            value={inputs.investmentAmount}
            onChange={(v) => setInputs({ ...inputs, investmentAmount: v })}
            min={1000}
            max={10000000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Expected Annual Return"
            value={inputs.annualReturn}
            onChange={(v) => setInputs({ ...inputs, annualReturn: v })}
            min={1}
            max={30}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Investment Period"
            value={inputs.years}
            onChange={(v) => setInputs({ ...inputs, years: v })}
            min={1}
            max={40}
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
            label="Capital Invested"
            value={result.capitalInvested}
          />
          <ResultCard
            label="Total Gain"
            value={result.totalGain}
          />
          <ResultCard
            label="Absolute Returns"
            value={formatPercentage(result.absoluteReturns)}
          />
          <div className="grid grid-cols-2 gap-4">
            <ResultCard
              label="Conservative (8%)"
              value={result.conservativeValue}
              subtext="For comparison"
            />
            <ResultCard
              label="Aggressive (18%)"
              value={result.aggressiveValue}
              subtext="For comparison"
            />
          </div>
        </div>
      </div>

      {/* Year-wise Table */}
      <div className="mt-8 overflow-x-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Year-wise Breakdown</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-4 text-gray-600 font-medium">Year</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Value</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Gain</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">CAGR %</th>
            </tr>
          </thead>
          <tbody>
            {result.yearlyData.map((row) => (
              <tr key={row.year} className="border-b border-gray-100">
                <td className="py-2 px-4 text-gray-900">{row.year}</td>
                <td className="py-2 px-4 text-right text-gray-900 font-medium">{formatCurrency(row.value)}</td>
                <td className="py-2 px-4 text-right text-green-600">{formatCurrency(row.gain)}</td>
                <td className="py-2 px-4 text-right text-gray-700">{formatPercentage(row.cagr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
