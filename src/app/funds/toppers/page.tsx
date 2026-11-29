"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, RefreshCw } from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

interface Fund {
  id: number;
  schemeCode: string;
  schemeName: string;
  amcName: string;
  category: string;
  metrics: {
    navLatest: string | null;
    return1Y: number | null;
    return3Y: number | null;
    return5Y: number | null;
  } | null;
}

const categories = ["LargeCap", "MidCap", "SmallCap", "MultiCap", "FlexiCap", "ELSS", "Debt", "Hybrid", "Sectoral", "Index"];
const periods = [
  { key: "return1Y", label: "1 Year" },
  { key: "return3Y", label: "3 Years" },
  { key: "return5Y", label: "5 Years" },
];

export default function ToppersPage() {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("LargeCap");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("return1Y");

  useEffect(() => {
    fetchFunds(false);
  }, []);

  async function fetchFunds(forceRefresh = false) {
    if (forceRefresh) setRefreshing(true);
    try {
      const response = await fetch(forceRefresh ? "/api/funds?refresh=1" : "/api/funds");
      const data = await response.json();
      const list = Array.isArray(data) ? data : data.funds ?? [];
      setFunds(list);
      if (!Array.isArray(data)) {
        setAsOf(data.asOf ?? null);
        setIsStale(Boolean(data.stale));
      }
    } catch (error) {
      console.error("Failed to fetch funds:", error);
      setIsStale(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const getTopFunds = () => {
    const categoryFunds = funds.filter(f => f.category === selectedCategory);
    const sorted = [...categoryFunds].sort((a, b) => {
      const aValue = a.metrics?.[selectedPeriod as keyof typeof a.metrics] as number | null;
      const bValue = b.metrics?.[selectedPeriod as keyof typeof b.metrics] as number | null;
      return (bValue || 0) - (aValue || 0);
    });
    return sorted.slice(0, 10).filter(f => f.metrics?.[selectedPeriod as keyof typeof f.metrics] !== null);
  };

  const topFunds = getTopFunds();

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center mb-4">
          <Trophy className="text-secondary mr-3" size={40} />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif">
            Fund <span className="text-secondary">Toppers</span>
          </h1>
        </div>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Top-performing funds by category and time period
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface border border-gray-200 text-gray-700 font-medium">
            Data as of{" "}
            {asOf
              ? new Date(asOf).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
              : "Latest available"}
          </span>
          {isStale && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-medium">
              Showing last known data
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchFunds(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/20 bg-white hover:bg-surface text-primary font-medium transition-colors disabled:opacity-60"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-card p-6 mb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === cat
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  suppressHydrationWarning
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Period Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
            <div className="flex gap-2">
              {periods.map(period => (
                <button
                  key={period.key}
                  onClick={() => setSelectedPeriod(period.key)}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedPeriod === period.key
                      ? "bg-secondary text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  suppressHydrationWarning
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading toppers...</p>
        </div>
      ) : topFunds.length === 0 ? (
        <div className="text-center py-12 glass-card">
          <p className="text-gray-600">No funds found for this category and period.</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-primary/10">
                  <th className="text-center py-4 px-6 text-gray-900 font-semibold w-20">Rank</th>
                  <th className="text-left py-4 px-6 text-gray-900 font-semibold">Fund Name</th>
                  <th className="text-left py-4 px-6 text-gray-900 font-semibold">AMC</th>
                  <th className="text-right py-4 px-6 text-gray-900 font-semibold">Latest NAV</th>
                  <th className="text-right py-4 px-6 text-gray-900 font-semibold">
                    {periods.find(p => p.key === selectedPeriod)?.label} Return
                  </th>
                  <th className="text-center py-4 px-6 text-gray-900 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {topFunds.map((fund, idx) => (
                  <motion.tr
                    key={fund.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="py-4 px-6 text-center">
                      {idx === 0 && <Medal className="text-yellow-500 mx-auto" size={24} />}
                      {idx === 1 && <Medal className="text-gray-400 mx-auto" size={24} />}
                      {idx === 2 && <Medal className="text-amber-700 mx-auto" size={24} />}
                      {idx > 2 && <span className="text-gray-600 font-bold">#{idx + 1}</span>}
                    </td>
                    <td className="py-4 px-6">
                      <Link
                        href={`/funds/${fund.schemeCode}`}
                        className="font-medium text-primary hover:text-secondary transition-colors"
                      >
                        {fund.schemeName}
                      </Link>
                    </td>
                    <td className="py-4 px-6 text-gray-700">{fund.amcName}</td>
                    <td className="py-4 px-6 text-right text-gray-900 font-medium">
                      {fund.metrics?.navLatest ? formatCurrency(parseFloat(fund.metrics.navLatest)) : "N/A"}
                    </td>
                    <td className={`py-4 px-6 text-right font-bold text-lg ${(fund.metrics?.[selectedPeriod as keyof typeof fund.metrics] as number | null || 0) >= 0
                        ? "text-green-600"
                        : "text-red-600"
                      }`}>
                      {formatPercentage(fund.metrics?.[selectedPeriod as keyof typeof fund.metrics] as number | null || 0)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <Link
                        href={`/funds/${fund.schemeCode}`}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
                      >
                        View Details
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="mt-8 p-6 rounded-2xl bg-secondary/10 border border-secondary/30"
      >
        <p className="text-sm text-gray-700 italic text-center">
          Mutual fund investments are subject to market risks. Data shown is based on historical NAV information and is for informational purposes only, not investment advice. Past performance is not indicative of future returns. Please read all scheme-related documents carefully before investing.
        </p>
      </motion.div>
    </div>
  );
}
