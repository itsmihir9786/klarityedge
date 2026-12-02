"use client";

import { motion } from "framer-motion";
import { AlertTriangle, TrendingUp, ShieldCheck, Coins, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ARN_LABEL } from "@/config/credentials";

export default function MutualFundsPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 flex-1 z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 font-serif">Understanding <span className="text-secondary">Mutual Funds</span></h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          An educational resource by Klarity Edge to help you navigate the world of investments.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-card p-8 mb-12"
      >
        <h2 className="text-2xl font-bold text-primary mb-4">What is a Mutual Fund?</h2>
        <p className="text-gray-700 leading-relaxed mb-6">
          A mutual fund is a financial vehicle made up of a pool of money collected from many investors to invest in securities like stocks, bonds, money market instruments, and other assets. Mutual funds are operated by professional money managers, who allocate the fund&apos;s assets and attempt to produce capital gains or income for the fund&apos;s investors.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {[
          { title: "Equity Funds", desc: "Invest primarily in stocks. They offer high growth potential but come with higher market risk.", icon: TrendingUp },
          { title: "Debt Funds", desc: "Invest in fixed-income securities like government bonds. Generally safer with steady returns.", icon: ShieldCheck },
          { title: "Hybrid Funds", desc: "Invest in a mix of both equity and debt, balancing risk and reward.", icon: Coins },
          { title: "Index Funds", desc: "Passively managed funds that aim to replicate the performance of a specific market index.", icon: TrendingUp }
        ].map((type, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
            viewport={{ once: true }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="glass p-6 rounded-2xl transition-all duration-300 border-2 border-primary/10 hover:border-secondary/50 hover:shadow-[0_0_30px_rgba(242,169,0,0.15)]"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-primary/10 rounded-xl text-secondary mr-4">
                <type.icon size={24} />
              </div>
              <h3 className="text-xl font-bold text-primary">{type.title}</h3>
            </div>
            <p className="text-gray-700">{type.desc}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-secondary/10 border border-secondary/30 flex items-start gap-4 mb-8"
      >
        <AlertTriangle className="text-secondary shrink-0 mt-1" size={24} />
        <div>
          <h3 className="text-lg font-bold text-primary mb-2">Important Disclaimer</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully before investing. The information provided here is for educational purposes only and does not constitute financial advice. Past performance is not indicative of future returns.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-primary/10 border border-primary/30"
      >
        <h3 className="text-lg font-semibold text-primary mb-2">Distributor Disclosure</h3>
        <p className="text-gray-700 text-sm leading-relaxed">
          Klarity Edge LLP is a distributor partner empanelled with Prudent Corporate Advisory Services Ltd. (AMFI-registered Mutual Fund Distributor). {ARN_LABEL}
        </p>
      </motion.div>

      {/* Calculators CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        viewport={{ once: true }}
        className="glass-card p-8 text-center"
      >
        <h3 className="text-2xl font-bold text-primary mb-4 font-serif">Plan Your Investments</h3>
        <p className="text-gray-700 mb-6">
          Use our free calculators to estimate returns, plan goals, and make informed investment decisions.
        </p>
        <Link
          href="/calculators"
          className="inline-flex items-center px-6 py-3 rounded-full bg-secondary hover:bg-secondary-hover text-white font-semibold transition-all shadow-[0_0_15px_rgba(242,169,0,0.4)] hover:shadow-[0_0_25px_rgba(242,169,0,0.6)]"
        >
          Try Our Calculators
          <ArrowRight className="ml-2" size={20} />
        </Link>
      </motion.div>
    </div>
  );
}
