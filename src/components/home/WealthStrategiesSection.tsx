"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Target,
  PieChart,
  RefreshCw,
  Percent,
  Landmark,
  Umbrella,
} from "lucide-react";

const STRATEGIES = [
  {
    title: "Goal-Based Investing",
    desc: "Align every investment to defined life milestones and clear time horizons.",
    href: "/calculators",
    cta: "Goal Planner",
    icon: Target,
  },
  {
    title: "Asset Allocation & Diversification",
    desc: "Balance equity, debt, and hybrid exposures to suit your risk tolerance.",
    href: "/funds",
    cta: "Explore Funds",
    icon: PieChart,
  },
  {
    title: "SIP Discipline",
    desc: "Stay consistent across market cycles instead of timing short-term swings.",
    href: "/start",
    cta: "Start a SIP",
    icon: RefreshCw,
  },
  {
    title: "Tax-Efficient Investing (ELSS)",
    desc: "Combine equity mutual fund participation with Section 80C tax planning.",
    href: "/calculators",
    cta: "ELSS Calculator",
    icon: Percent,
  },
  {
    title: "Retirement Planning with SWP",
    desc: "Transition from wealth accumulation to structured post-retirement cash flows.",
    href: "/calculators",
    cta: "Plan Retirement",
    icon: Landmark,
  },
  {
    title: "Insurance & Risk Cover",
    desc: "Ring-fence your family's financial plan with dedicated term life protection.",
    href: "/start",
    cta: "Review Coverage",
    icon: Umbrella,
  },
];

export default function WealthStrategiesSection() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-16 z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif uppercase">
          Wealth Management Strategies
        </h2>
        <div className="flex items-center justify-center gap-4 text-secondary mb-4">
          <div className="h-[2px] w-16 bg-secondary/30" />
          <div className="w-3 h-3 rotate-45 bg-secondary" />
          <div className="h-[2px] w-16 bg-secondary/30" />
        </div>
        <p className="text-gray-700 max-w-2xl mx-auto text-sm sm:text-base">
          Structured, process-driven approaches designed around your goals, liquidity needs, and risk comfort.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {STRATEGIES.map((strategy, idx) => {
          const Icon = strategy.icon;
          return (
            <motion.div
              key={strategy.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: (idx % 3) * 0.08 }}
              viewport={{ once: true }}
              className="glass-card p-6 flex flex-col justify-between border-t-2 border-t-primary/20 hover:border-t-secondary bg-white"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-primary mb-2">
                  {strategy.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-5">
                  {strategy.desc}
                </p>
              </div>
              <Link
                href={strategy.href}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-secondary-hover group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded w-fit"
              >
                {strategy.cta}
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-gray-500 italic">
        Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
      </p>
    </section>
  );
}
