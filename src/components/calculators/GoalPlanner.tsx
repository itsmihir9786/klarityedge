"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateGoalPlanner, GoalPlannerInputs, GoalPlannerResult } from "@/utils/calculators/goalPlanner";
import { formatCurrency } from "@/utils/formatCurrency";

export default function GoalPlanner() {
  const [inputs, setInputs] = useState<GoalPlannerInputs>({
    targetAmount: 5000000,
    years: 15,
    annualReturn: 13,
    existingSavings: 0,
  });

  const result = calculateGoalPlanner(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Goal-based Planner</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <CalculatorInput
            label="Target Amount"
            value={inputs.targetAmount}
            onChange={(v) => setInputs({ ...inputs, targetAmount: v })}
            min={100000}
            max={100000000}
            step={50000}
            prefix="₹"
          />
          <CalculatorInput
            label="Time to Goal"
            value={inputs.years}
            onChange={(v) => setInputs({ ...inputs, years: v })}
            min={1}
            max={40}
            step={1}
            suffix=" years"
          />
          <CalculatorInput
            label="Expected Annual Return"
            value={inputs.annualReturn}
            onChange={(v) => setInputs({ ...inputs, annualReturn: v })}
            min={1}
            max={25}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Existing Savings"
            value={inputs.existingSavings}
            onChange={(v) => setInputs({ ...inputs, existingSavings: v })}
            min={0}
            max={5000000}
            step={10000}
            prefix="₹"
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
            label="Required Lumpsum Today"
            value={result.requiredLumpsumToday}
            subtext="Alternative path"
          />
          <ResultCard
            label="Target Amount"
            value={result.targetAmount}
          />
          <ResultCard
            label="Savings Gap"
            value={result.savingsGap}
          />
          <ResultCard
            label="Existing Savings Future Value"
            value={result.existingSavingsFutureValue}
          />
        </div>
      </div>

      {/* Asset Allocation Suggestion */}
      <div className="mt-8 p-6 rounded-2xl bg-primary/10 border border-primary/30">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Suggested Asset Allocation</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Equity</p>
            <p className="text-2xl font-bold text-primary">{result.suggestedAllocation.equity}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Debt</p>
            <p className="text-2xl font-bold text-secondary">{result.suggestedAllocation.debt}%</p>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-4 italic">
          * This is a general guideline, not personalized advice. Allocation shifts more conservative as time to goal decreases.
        </p>
      </div>
    </div>
  );
}
