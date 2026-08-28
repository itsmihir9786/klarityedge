"use client";

import { useState } from "react";
import CalculatorInput from "./CalculatorInput";
import ResultCard from "./ResultCard";
import { calculateLifecycle, LifecycleInputs, LifecycleResult } from "@/utils/calculators/lifecycleCalculator";
import { formatCurrency } from "@/utils/formatCurrency";

export default function LifecycleSimulator() {
  const [inputs, setInputs] = useState<LifecycleInputs>({
    monthlySIP: 15000,
    accumulationReturn: 12,
    yearsToRetirement: 25,
    currentMonthlyIncome: 100000,
    incomeGrowthRate: 8,
    currentMonthlyExpenses: 40000,
    monthlyEMI: 15000,
    inflationRate: 6,
    startingWithdrawal: 50000,
    postRetirementReturn: 8,
    withdrawalEscalation: 6,
    annualOneTimeExpense: 100000,
    oneTimeExpenseEscalation: 8,
  });

  const result = calculateLifecycle(inputs);

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Lifecycle Simulator</h2>
      
      {/* Phase 1 - Accumulation */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Phase 1: Accumulation (SIP)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CalculatorInput
            label="Monthly SIP Amount"
            value={inputs.monthlySIP}
            onChange={(v) => setInputs({ ...inputs, monthlySIP: v })}
            min={500}
            max={1000000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Expected Return"
            value={inputs.accumulationReturn}
            onChange={(v) => setInputs({ ...inputs, accumulationReturn: v })}
            min={1}
            max={30}
            step={0.5}
            suffix="%"
            decimals={1}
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
        </div>
      </div>

      {/* Phase 2 - Current Picture */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Phase 2: Current Picture (Informational)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CalculatorInput
            label="Current Monthly Income"
            value={inputs.currentMonthlyIncome}
            onChange={(v) => setInputs({ ...inputs, currentMonthlyIncome: v })}
            min={0}
            max={1000000}
            step={5000}
            prefix="₹"
          />
          <CalculatorInput
            label="Income Growth Rate"
            value={inputs.incomeGrowthRate}
            onChange={(v) => setInputs({ ...inputs, incomeGrowthRate: v })}
            min={0}
            max={25}
            step={1}
            suffix="%"
          />
          <CalculatorInput
            label="Current Monthly Expenses"
            value={inputs.currentMonthlyExpenses}
            onChange={(v) => setInputs({ ...inputs, currentMonthlyExpenses: v })}
            min={0}
            max={1000000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Of Which, Monthly EMI"
            value={inputs.monthlyEMI}
            onChange={(v) => setInputs({ ...inputs, monthlyEMI: v })}
            min={0}
            max={inputs.currentMonthlyExpenses}
            step={1000}
            prefix="₹"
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
        </div>
      </div>

      {/* Phase 3 - Decumulation */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Phase 3: Decumulation (SWP)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CalculatorInput
            label="Starting Monthly Withdrawal"
            value={inputs.startingWithdrawal}
            onChange={(v) => setInputs({ ...inputs, startingWithdrawal: v })}
            min={0}
            max={1000000}
            step={1000}
            prefix="₹"
          />
          <CalculatorInput
            label="Post-Retirement Return"
            value={inputs.postRetirementReturn}
            onChange={(v) => setInputs({ ...inputs, postRetirementReturn: v })}
            min={0}
            max={30}
            step={0.5}
            suffix="%"
            decimals={1}
          />
          <CalculatorInput
            label="Withdrawal Escalation"
            value={inputs.withdrawalEscalation}
            onChange={(v) => setInputs({ ...inputs, withdrawalEscalation: v })}
            min={0}
            max={15}
            step={1}
            suffix="%"
          />
          <CalculatorInput
            label="Annual One-Time Expense"
            value={inputs.annualOneTimeExpense}
            onChange={(v) => setInputs({ ...inputs, annualOneTimeExpense: v })}
            min={0}
            max={1000000}
            step={10000}
            prefix="₹"
          />
          <CalculatorInput
            label="One-Time Expense Escalation"
            value={inputs.oneTimeExpenseEscalation}
            onChange={(v) => setInputs({ ...inputs, oneTimeExpenseEscalation: v })}
            min={0}
            max={20}
            step={1}
            suffix="%"
          />
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <ResultCard
          label="Corpus at Retirement"
          value={result.corpusAtRetirement}
          highlight
        />
        <ResultCard
          label="Future Monthly Income (at Retirement)"
          value={result.futureMonthlyIncome}
          subtext="Informational"
        />
        <ResultCard
          label="Future Living Expense (EMI-Free)"
          value={result.futureLivingExpense}
          subtext="Informational"
        />
        <ResultCard
          label="SWP Outcome"
          value={result.swpOutcome}
          subtext={result.exhaustsInYear ? `Exhausts in Year ${result.exhaustsInYear}` : "Sustainable for 30 years"}
          highlight={result.swpOutcome === "Exhausts"}
        />
      </div>

      {/* Corpus Trajectory */}
      <div className="overflow-x-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Corpus Trajectory During Retirement
        </h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-4 text-gray-600 font-medium">Year</th>
              <th className="text-right py-2 px-4 text-gray-600 font-medium">Corpus</th>
            </tr>
          </thead>
          <tbody>
            {result.corpusTrajectory.map((row) => (
              <tr 
                key={row.year} 
                className={`border-b border-gray-100 ${
                  row.corpus <= 0 ? "bg-red-50" : ""
                }`}
              >
                <td className="py-2 px-4 text-gray-900">{row.year}</td>
                <td className={`py-2 px-4 text-right font-medium ${
                  row.corpus <= 0 ? "text-red-600" : "text-gray-900"
                }`}>
                  {row.corpus <= 0 ? "Exhausted" : formatCurrency(row.corpus)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {result.swpOutcome === "Exhausts" && (
          <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200">
            <p className="text-sm text-red-800 font-medium">
              ⚠️ Your corpus is projected to run out in Year {result.exhaustsInYear}. 
              Consider increasing your SIP, reducing withdrawals, or adjusting your retirement timeline.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
