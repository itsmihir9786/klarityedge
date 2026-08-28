"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateSIP, SIPInputs, SIPResult } from "@/utils/calculators/sipCalculator";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

export default function SIPCalculator() {
  const [inputs, setInputs] = useState<SIPInputs>({
    monthlyAmount: 5000,
    annualReturn: 12,
    years: 10,
    annualStepUp: 0,
  });

  const result = calculateSIP(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">SIP Calculator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <CalculatorInput
            label="Monthly SIP Amount"
            value={inputs.monthlyAmount}
            onChange={(v) => setInputs({ ...inputs, monthlyAmount: v })}
            min={500}
            max={200000}
            step={500}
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
          <CalculatorInput
            label="Annual Step-up"
            value={inputs.annualStepUp}
            onChange={(v) => setInputs({ ...inputs, annualStepUp: v })}
            min={0}
            max={25}
            step={1}
            suffix="%"
          />
        </div>

        {/* Results */}
        <div className="space-y-4">
          <ResultCard
            label="Total Corpus at Maturity"
            value={result.totalCorpus}
            highlight
          />
          <ResultCard
            label="Total Invested"
            value={result.totalInvested}
          />
          <ResultCard
            label="Wealth Gain"
            value={result.wealthGain}
          />
          <div className="grid grid-cols-2 gap-4">
            <ResultCard
              label="Absolute Returns"
              value={formatPercentage(result.absoluteReturns)}
            />
            <ResultCard
              label="XIRR (Approx)"
              value={formatPercentage(result.xirr)}
              subtext="Approximate"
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
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Invested</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Corpus</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Gain</th>
            </tr>
          </thead>
          <tbody>
            {result.yearlyData.map((row) => (
              <tr key={row.year} className="border-b border-gray-100">
                <td className="py-2 px-4 text-gray-900">{row.year}</td>
                <td className="py-2 px-4 text-right text-gray-700">{formatCurrency(row.invested)}</td>
                <td className="py-2 px-4 text-right text-gray-900 font-medium">{formatCurrency(row.corpus)}</td>
                <td className="py-2 px-4 text-right text-green-600">{formatCurrency(row.gain)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
