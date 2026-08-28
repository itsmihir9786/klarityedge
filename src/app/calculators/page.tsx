"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SIPCalculator from "@/components/calculators/SIPCalculator";
import SWPCalculator from "@/components/calculators/SWPCalculator";
import LumpsumCalculator from "@/components/calculators/LumpsumCalculator";
import GoalPlanner from "@/components/calculators/GoalPlanner";
import ELSSCalculator from "@/components/calculators/ELSSCalculator";
import InflationCalculator from "@/components/calculators/InflationCalculator";
import RetirementCalculator from "@/components/calculators/RetirementCalculator";
import LifecycleSimulator from "@/components/calculators/LifecycleSimulator";

const calculators = [
  { id: "sip", name: "SIP Calculator", component: SIPCalculator },
  { id: "swp", name: "SWP Calculator", component: SWPCalculator },
  { id: "lumpsum", name: "Lumpsum Calculator", component: LumpsumCalculator },
  { id: "goal", name: "Goal Planner", component: GoalPlanner },
  { id: "elss", name: "ELSS Tax Saver", component: ELSSCalculator },
  { id: "inflation", name: "Inflation Calculator", component: InflationCalculator },
  { id: "retirement", name: "Retirement Readiness", component: RetirementCalculator },
  { id: "lifecycle", name: "Lifecycle Simulator", component: LifecycleSimulator },
];

export default function CalculatorsPage() {
  const [activeCalculator, setActiveCalculator] = useState("sip");

  const ActiveComponent = calculators.find(c => c.id === activeCalculator)?.component || SIPCalculator;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 font-serif">
          Financial <span className="text-secondary">Calculators</span>
        </h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Plan your investments with our easy-to-use calculators. Estimate returns, plan goals, and make informed decisions.
        </p>
      </motion.div>

      {/* Calculator Tabs */}
      <div className="mb-8 overflow-x-auto pb-2">
        <div className="flex gap-2 min-w-max">
          {calculators.map((calc) => (
            <button
              key={calc.id}
              onClick={() => setActiveCalculator(calc.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeCalculator === calc.id
                  ? "bg-primary text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {calc.name}
            </button>
          ))}
        </div>
      </div>

      {/* Active Calculator */}
      <motion.div
        key={activeCalculator}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <ActiveComponent />
      </motion.div>

      {/* FAQ Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="mt-16 max-w-4xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-8 font-serif text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-6">
          {[
            {
              q: "How do these calculators work?",
              a: "Our calculators use standard financial formulas to estimate returns based on your inputs. They run entirely in your browser — no data is sent to any server, and you don't need to log in or create an account."
            },
            {
              q: "Are the estimates accurate?",
              a: "These calculators provide estimates based on the assumptions you enter. Actual mutual fund returns will vary based on market conditions, fund performance, and other factors. These tools are for planning purposes only and do not guarantee future results."
            },
            {
              q: "What's the difference between SIP and SWP?",
              a: "SIP (Systematic Investment Plan) is for building wealth by investing regularly. SWP (Systematic Withdrawal Plan) is for generating income by withdrawing regularly from your existing investments. SIP is for accumulation; SWP is for decumulation."
            },
            {
              q: "What return rate should I assume for equity mutual funds?",
              a: "Historical long-term averages for equity mutual funds in India have been around 12-15%, but past performance is not a guarantee of future results. We suggest using a conservative estimate (10-12%) for planning purposes to build in a margin of safety."
            },
            {
              q: "Do I need to provide personal information?",
              a: "No. All calculations happen on your device. We don't collect, store, or transmit any of the data you enter into these calculators."
            },
            {
              q: "Can I rely on these calculators for financial decisions?",
              a: "These calculators are educational tools to help you understand the impact of different variables on your investments. For personalized financial advice tailored to your specific situation, we recommend consulting with a qualified financial advisor."
            },
            {
              q: "What about taxes in these calculations?",
              a: "Most calculators show pre-tax returns. The ELSS calculator includes tax benefits under Section 80C and LTCG tax as specified. For other investments, actual post-tax returns will depend on your tax slab and the type of gains (short-term vs long-term)."
            }
          ].map((faq, idx) => (
            <div key={idx} className="glass-card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.q}</h3>
              <p className="text-gray-700">{faq.a}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Standard Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="mt-12 max-w-4xl mx-auto p-6 rounded-2xl bg-secondary/10 border border-secondary/30"
      >
        <p className="text-sm text-gray-700 italic text-center">
          Mutual fund investments are subject to market risks. These calculators provide estimates based on the assumptions you enter; actual returns will vary. Please read all scheme-related documents carefully before investing.
        </p>
      </motion.div>
    </div>
  );
}
