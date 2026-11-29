"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Shield, Percent, HelpCircle, Users, Umbrella, Target, BookOpen, Crown, RefreshCw } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center w-full flex-1">
      
      {/* Hero Section */}
      <section className="w-full flex flex-col items-center justify-center py-20 px-4 text-center relative overflow-hidden">
        {/* Animated rising line chart background */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none opacity-[4%]"
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0A2540" stopOpacity="0.3"/>
              <stop offset="100%" stopColor="#0A2540" stopOpacity="0"/>
            </linearGradient>
          </defs>
          <motion.path
            d="M0,500 Q150,480 300,400 T600,300 T900,200 T1200,100"
            fill="none"
            stroke="#0A2540"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          />
          <motion.path
            d="M0,500 Q150,480 300,400 T600,300 T900,200 T1200,100 L1200,600 L0,600 Z"
            fill="url(#chartGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          />
        </svg>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto z-10"
        >
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary mb-8 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-secondary mr-2 animate-pulse"></span>
            Your Trusted Mutual Fund Investment Partner
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-widest mb-6 text-primary leading-tight font-serif uppercase">
            Klarity Edge LLP
          </h1>
          <h2 className="text-3xl md:text-4xl font-[cursive] italic font-medium tracking-wide mb-4 text-gray-600 leading-tight">
            Small amounts. Real patience.
          </h2>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight mb-8 text-gray-800 leading-tight">
            Wealth that compounds while you live your life.
          </h3>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <Link
              href="/contact"
              className="px-8 py-4 rounded-full bg-secondary hover:bg-secondary-hover text-white text-lg font-bold transition-all shadow-[0_0_15px_rgba(242,169,0,0.4)] hover:shadow-[0_0_25px_rgba(242,169,0,0.6)] flex items-center group w-full sm:w-auto justify-center"
            >
              Get Started
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
            </Link>
            <Link
              href="/start"
              className="px-8 py-4 rounded-full border-2 border-primary/20 bg-white/80 hover:bg-white hover:border-secondary text-primary text-lg font-bold transition-all flex items-center justify-center w-full sm:w-auto"
            >
              Quick Questionnaire
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Our Solutions Section */}
      <section className="w-full max-w-7xl mx-auto px-4 py-20 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4 font-serif uppercase">
            Our Solutions For Your Financial Freedom
          </h2>
          <div className="flex items-center justify-center gap-4 text-secondary mb-8">
            <div className="h-[2px] w-16 bg-secondary/30"></div>
            <div className="w-3 h-3 rotate-45 bg-secondary"></div>
            <div className="h-[2px] w-16 bg-secondary/30"></div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto relative">
          <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
            {/* Optional central watermark/graphic could go here to emulate the background graphic */}
          </div>
          {[
            { icon: TrendingUp, title: "MUTUAL FUND", desc: "Goal-based Investing for Wealth Creation" },
            { icon: Users, title: "RETIREMENT & CHILD EDUCATION PLANNING", desc: "Secure your family's today and tomorrow" },
            { icon: Shield, title: "EMERGENCY FUNDS MGMT", desc: "Be prepared for life's uncertainties" },
            { icon: Umbrella, title: "LIFE INSURANCE", desc: "Financial protection for your loved ones" },
            { icon: Target, title: "FINANCIAL GOAL SETTING", desc: "Define goals. Create clarity. Achieve more." },
            { icon: BookOpen, title: "SIF/PMS", desc: "Specialized investment solutions for advanced goals" },
            { icon: Percent, title: "TAX-EFFICIENT", desc: "Smart strategies to save more" },
            { icon: Crown, title: "WEALTH STRATEGIES", desc: "Personalized strategies for long-term growth" },
            { icon: RefreshCw, title: "SIP, SWP INVESTMENT", desc: "Disciplined investing. Steady cash flow." }
          ].map((service, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass-card p-6 flex flex-row items-center gap-5 transition-all duration-300 hover:shadow-[0_0_30px_rgba(242,169,0,0.15)] border-t-2 border-t-secondary/50 bg-white z-10"
            >
              <div className="w-14 h-14 bg-primary text-secondary rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                <service.icon size={28} />
              </div>
              <div className="flex flex-col text-left flex-1">
                <h3 className="text-sm font-bold text-primary mb-1 uppercase tracking-wide leading-tight">{service.title}</h3>
                <p className="text-gray-600 text-xs leading-snug">{service.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-primary font-bold tracking-widest uppercase text-sm flex items-center justify-center gap-4">
            Clarity Today <span className="text-secondary text-xl">•</span> Prosperity Tomorrow
          </p>
          <div className="w-2 h-2 rotate-45 bg-secondary mx-auto mt-4"></div>
        </div>
      </section>

      {/* What is a SIP? */}
      <section className="w-full max-w-4xl mx-auto px-4 py-16 mb-16 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="glass-card p-10 md:p-14 text-center rounded-3xl border border-secondary/20 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -ml-32 -mb-32"></div>
          
          <div className="inline-flex items-center justify-center p-3 bg-secondary/10 text-secondary rounded-full mb-6">
            <HelpCircle size={28} />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-primary mb-6 font-serif">What is a SIP?</h2>
          <p className="text-lg md:text-xl text-gray-800 leading-relaxed max-w-2xl mx-auto font-medium">
            A Systematic Investment Plan (SIP) allows you to invest a fixed amount regularly into mutual funds. By investing consistently every month, you average out market volatility and let the power of compounding build substantial wealth over time.
          </p>
        </motion.div>
      </section>

    </div>
  );
}
