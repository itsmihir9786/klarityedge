"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateSWP, SWPInputs, SWPResult } from "@/utils/calculators/swpCalculator";
import { formatCurrency } from "@/utils/formatCurrency";

export default function SWPCalculator() {
  const [inputs, setInputs] = useState<SWPInputs>({
    initialInvestment: 1000000,
    monthlyWithdrawal: 8000,
    annualReturn: 10,
    years: 15,
  });

  const result = calculateSWP(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">SWP Calculator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <CalculatorInput
            label="Initial Investment"
            value={inputs.initialInvestment}
            onChange={(v) => setInputs({ ...inputs, initialInvestment: v })}
            min={100000}
            max={50000000}
            step={10000}
            prefix="₹"
          />
          <CalculatorInput
            label="Monthly Withdrawal"
            value={inputs.monthlyWithdrawal}
            onChange={(v) => setInputs({ ...inputs, monthlyWithdrawal: v })}
            min={1000}
            max={500000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Expected Annual Return"
            value={inputs.annualReturn}
            onChange={(v) => setInputs({ ...inputs, annualReturn: v })}
            min={1}
            max={20}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Withdrawal Period"
            value={inputs.years}
            onChange={(v) => setInputs({ ...inputs, years: v })}
            min={1}
            max={35}
            step={1}
            suffix=" years"
          />
        </div>

        {/* Results */}
        <div className="space-y-4">
          <ResultCard
            label="Remaining Corpus"
            value={result.remainingCorpus}
            highlight
            subtext={result.isSustainable ? "Sustainable" : "Exhausted"}
          />
          <ResultCard
            label="Total Withdrawn"
            value={result.totalWithdrawn}
          />
          <ResultCard
            label="Max Safe Monthly Withdrawal"
            value={result.maxSafeWithdrawal}
            subtext="To sustain entire period"
          />
          <ResultCard
            label="Corpus Status"
            value={result.isSustainable ? "Sustainable" : `Exhausts in Year ${result.exhaustsIn?.year}`}
            subtext={result.exhaustsIn ? `Month ${result.exhaustsIn.month}` : undefined}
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
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Opening Balance</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Withdrawn</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Closing Balance</th>
            </tr>
          </thead>
          <tbody>
            {result.yearlyData.map((row) => (
              <tr key={row.year} className="border-b border-gray-100">
                <td className="py-2 px-4 text-gray-900">{row.year}</td>
                <td className="py-2 px-4 text-right text-gray-700">{formatCurrency(row.openingBalance)}</td>
                <td className="py-2 px-4 text-right text-red-600">{formatCurrency(row.withdrawn)}</td>
                <td className="py-2 px-4 text-right text-gray-900 font-medium">{formatCurrency(row.closingBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
