import assert from "node:assert/strict";
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  parseNumericInput,
} from "../src/utils/formatCurrency";
import { calculateSWP } from "../src/utils/calculators/swpCalculator";
import { calculateSIP } from "../src/utils/calculators/sipCalculator";
import { calculateLumpsum } from "../src/utils/calculators/lumpsumCalculator";
import { calculateLifecycle } from "../src/utils/calculators/lifecycleCalculator";

// Regression test for SWP 500 -> 500500 formatting bug
assert.equal(formatCurrency(500), "₹500");
assert.equal(formatCurrency(50), "₹50");
assert.equal(formatCurrency(5), "₹5");
assert.equal(formatCurrency(0), "₹0");
assert.equal(formatCurrency(-0), "₹0");
assert.equal(formatCurrency(-500), "-₹500");
assert.equal(formatCurrency(1000), "₹1,000");
assert.equal(formatCurrency(100000), "₹1,00,000");
assert.equal(formatCurrency(1000000), "₹10,00,000");
assert.equal(formatCurrency(12345678), "₹1,23,45,678");

assert.equal(formatNumber(500), "500");
assert.equal(formatNumber(100000), "1,00,000");
assert.equal(formatPercentage(12.5, 1), "12.5%");

// Parser assertions
assert.equal(parseNumericInput("500"), 500);
assert.equal(parseNumericInput("₹1,00,000"), 100000);
assert.equal(parseNumericInput("12.5%"), 12.5);
assert.equal(parseNumericInput("15 yrs"), 15);
assert.equal(parseNumericInput(""), null);
assert.equal(parseNumericInput("   "), null);
assert.equal(parseNumericInput("abc"), null);

// SWP calculator edge-case assertions
const swp500 = calculateSWP({
  initialInvestment: 500,
  monthlyWithdrawal: 100,
  annualReturn: 10,
  years: 5,
});
assert.equal(swp500.isSustainable, false);
assert.equal(swp500.exhaustsIn?.year, 1);
assert.equal(swp500.yearlyData[0]?.openingBalance, 500);
assert.equal(swp500.yearlyData[0]?.closingBalance, 0);

// Zero-input guards on SIP / Lumpsum / Lifecycle
const sipZero = calculateSIP({
  monthlyAmount: 0,
  annualReturn: 12,
  years: 10,
  annualStepUp: 0,
});
assert.equal(Number.isFinite(sipZero.xirr), true);
assert.equal(sipZero.xirr, 0);

const lumpsumZero = calculateLumpsum({
  investmentAmount: 0,
  annualReturn: 12,
  years: 10,
});
assert.equal(Number.isFinite(lumpsumZero.absoluteReturns), true);

const lifecycleExhaust = calculateLifecycle({
  monthlySIP: 1000,
  accumulationReturn: 8,
  yearsToRetirement: 5,
  currentMonthlyIncome: 50000,
  incomeGrowthRate: 5,
  currentMonthlyExpenses: 30000,
  monthlyEMI: 0,
  inflationRate: 6,
  startingWithdrawal: 50000,
  postRetirementReturn: 6,
  withdrawalEscalation: 0,
  annualOneTimeExpense: 0,
  oneTimeExpenseEscalation: 0,
});
assert.equal(lifecycleExhaust.swpOutcome, "Exhausts");
assert.equal(lifecycleExhaust.exhaustsInYear, 1);

console.log("ALL CALCULATOR & FORMATTER TESTS PASSED");
