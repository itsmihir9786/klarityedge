"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateRetirement, RetirementInputs, RetirementResult } from "@/utils/calculators/retirementCalculator";
import { formatCurrency } from "@/utils/formatCurrency";

export default function RetirementCalculator() {
  const [inputs, setInputs] = useState<RetirementInputs>({
    monthlyIncome: 100000,
    monthlyExpenses: 40000,
    yearsToRetirement: 25,
    inflationRate: 6,
    expectedSIPReturn: 12,
    safeWithdrawalRate: 4,
  });

  const result = calculateRetirement(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Retirement Readiness</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <CalculatorInput
            label="Monthly Income"
            value={inputs.monthlyIncome}
            onChange={(v) => setInputs({ ...inputs, monthlyIncome: v })}
            min={10000}
            max={1000000}
            step={5000}
            prefix="₹"
          />
          <CalculatorInput
            label="Monthly Expenses (incl. EMIs)"
            value={inputs.monthlyExpenses}
            onChange={(v) => setInputs({ ...inputs, monthlyExpenses: v })}
            min={1000}
            max={1000000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Years to Retirement"
            value={inputs.yearsToRetirement}
            onChange={(v) => setInputs({ ...inputs, yearsToRetirement: v })}
            min={1}
            max={50}
            step={1}
            suffix=" years"
          />
          <CalculatorInput
            label="Inflation Rate"
            value={inputs.inflationRate}
            onChange={(v) => setInputs({ ...inputs, inflationRate: v })}
            min={1}
            max={15}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Expected SIP Return"
            value={inputs.expectedSIPReturn}
            onChange={(v) => setInputs({ ...inputs, expectedSIPReturn: v })}
            min={1}
            max={30}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Safe Withdrawal Rate"
            value={inputs.safeWithdrawalRate}
            onChange={(v) => setInputs({ ...inputs, safeWithdrawalRate: v })}
            min={2}
            max={8}
            step={0.5}
            suffix="%"
            decimals={1}
          />
        </div>

        {/* Results */}
        <div className="space-y-4">
          <ResultCard
            label="Required Monthly SIP"
            value={result.requiredMonthlySIP}
            highlight
          />
          <ResultCard
            label="Monthly Surplus Today"
            value={result.monthlySurplusToday}
          />
          <ResultCard
            label="Future Cost of Today's Expenses"
            value={result.futureCostOfExpenses}
            subtext="At retirement"
          />
          <ResultCard
            label="Retirement Corpus Needed"
            value={result.retirementCorpusNeeded}
          />
          <ResultCard
            label="Extra Surplus After SIP"
            value={result.extraSurplusAfterSIP}
            subtext={result.extraSurplusAfterSIP < 0 ? "Deficit!" : "Available"}
          />
          <ResultCard
            label="If Entire Surplus Invested (FV)"
            value={result.entireSurplusInvestedFV}
          />
          <ResultCard
            label="If Entire Surplus Invested (Real)"
            value={result.entireSurplusInvestedReal}
            subtext="Today's purchasing power"
          />
        </div>
      </div>

      {/* Caveat */}
      <div className="mt-8 p-4 rounded-xl bg-secondary/10 border border-secondary/30">
        <p className="text-sm text-gray-700">
          <strong>Note:</strong> This is a mathematical target based on the inputs provided, not a full financial plan. 
          A real plan should also account for emergency funds, insurance, and other financial goals.
        </p>
      </div>
    </div>
  );
}
