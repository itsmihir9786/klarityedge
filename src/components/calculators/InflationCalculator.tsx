"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateInflation, InflationInputs, InflationResult } from "@/utils/calculators/inflationCalculator";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

export default function InflationCalculator() {
  const [inputs, setInputs] = useState<InflationInputs>({
    investmentAmount: 100000,
    nominalReturn: 14,
    inflationRate: 6,
    years: 10,
  });

  const result = calculateInflation(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Inflation Adjusted Returns</h2>
      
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
            label="Nominal Annual Return"
            value={inputs.nominalReturn}
            onChange={(v) => setInputs({ ...inputs, nominalReturn: v })}
            min={1}
            max={30}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Inflation Rate"
            value={inputs.inflationRate}
            onChange={(v) => setInputs({ ...inputs, inflationRate: v })}
            min={2}
            max={15}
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
            label="Nominal Value (Future)"
            value={result.nominalValue}
            highlight
          />
          <ResultCard
            label="Real Value (Today's Purchasing Power)"
            value={result.realValue}
          />
          <div className="grid grid-cols-2 gap-4">
            <ResultCard
              label="Nominal CAGR"
              value={formatPercentage(result.nominalCAGR)}
            />
            <ResultCard
              label="Real CAGR"
              value={formatPercentage(result.realCAGR)}
            />
          </div>
          <ResultCard
            label="Inflation Erosion"
            value={result.inflationErosion}
            subtext="Loss of purchasing power"
          />
          <ResultCard
            label="Today's ₹1,00,000 will cost"
            value={result.futureCostOf100k}
            subtext={`In ${inputs.years} years`}
          />
        </div>
      </div>

      {/* Year-wise Table */}
      <div className="mt-8 overflow-x-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Year-wise Breakdown</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-4 text-gray-600 font-medium">Year</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Nominal Value</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Real Value</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Erosion</th>
            </tr>
          </thead>
          <tbody>
            {result.yearlyData.map((row) => (
              <tr key={row.year} className="border-b border-gray-100">
                <td className="py-2 px-4 text-gray-900">{row.year}</td>
                <td className="py-2 px-4 text-right text-gray-900 font-medium">{formatCurrency(row.nominalValue)}</td>
                <td className="py-2 px-4 text-right text-gray-700">{formatCurrency(row.realValue)}</td>
                <td className="py-2 px-4 text-right text-red-600">{formatCurrency(row.erosion)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
