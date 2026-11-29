"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Filter, ArrowUpDown, RefreshCw } from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

interface Fund {
  id: number;
  schemeCode: string;
  schemeName: string;
  amcName: string;
  category: string;
  subCategory: string | null;
  metrics: {
    navLatest: string | null;
    return1Y: number | null;
    return3Y: number | null;
  } | null;
}

export default function FundsPage() {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedAMC, setSelectedAMC] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("return1Y");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const categories = ["All", "LargeCap", "MidCap", "SmallCap", "MultiCap", "FlexiCap", "ELSS", "Debt", "Hybrid", "Sectoral", "Index", "Other"];

  const amcs = ["All", ...Array.from(new Set(funds.map(f => f.amcName)))];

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

  const filteredFunds = funds
    .filter(fund => {
      const matchesSearch = fund.schemeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fund.amcName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "All" || fund.category === selectedCategory;
      const matchesAMC = selectedAMC === "All" || fund.amcName === selectedAMC;
      return matchesSearch && matchesCategory && matchesAMC;
    })
    .sort((a, b) => {
      let comparison = 0;

      if (sortBy === "return1Y") {
        comparison = (a.metrics?.return1Y || 0) - (b.metrics?.return1Y || 0);
      } else if (sortBy === "return3Y") {
        comparison = (a.metrics?.return3Y || 0) - (b.metrics?.return3Y || 0);
      } else if (sortBy === "name") {
        comparison = a.schemeName.localeCompare(b.schemeName);
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 font-serif">
          Fund <span className="text-secondary">Intelligence</span>
        </h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Discover, analyze, and compare mutual funds with comprehensive metrics and historical data.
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
          <Link
            href="/funds/toppers"
            className="inline-flex items-center px-3 py-1 rounded-full bg-secondary/15 text-primary font-semibold hover:bg-secondary/25 transition-colors"
          >
            View Category Toppers
          </Link>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-card p-6 mb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search funds..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
              suppressHydrationWarning
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
              suppressHydrationWarning
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* AMC Filter */}
          <select
            value={selectedAMC}
            onChange={(e) => setSelectedAMC(e.target.value)}
            className="w-full px-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
            suppressHydrationWarning
          >
            {amcs.map(amc => (
              <option key={amc} value={amc}>{amc}</option>
            ))}
          </select>

          {/* Sort */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-4 py-2 bg-white/50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-secondary/50"
              suppressHydrationWarning
            >
              <option value="return1Y">Sort by 1Y Return</option>
              <option value="return3Y">Sort by 3Y Return</option>
              <option value="name">Sort by Name</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-3 py-2 bg-primary/10 border border-primary/30 rounded-lg text-primary hover:bg-primary/20 transition-colors"
              suppressHydrationWarning
            >
              <ArrowUpDown size={20} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading funds...</p>
        </div>
      ) : filteredFunds.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No funds found matching your criteria.</p>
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
                  <th className="text-left py-4 px-6 text-gray-900 font-semibold">Fund Name</th>
                  <th className="text-left py-4 px-6 text-gray-900 font-semibold">AMC</th>
                  <th className="text-left py-4 px-6 text-gray-900 font-semibold">Category</th>
                  <th className="text-right py-4 px-6 text-gray-900 font-semibold">Latest NAV</th>
                  <th className="text-right py-4 px-6 text-gray-900 font-semibold">1Y Return</th>
                  <th className="text-right py-4 px-6 text-gray-900 font-semibold">3Y Return</th>
                  <th className="text-center py-4 px-6 text-gray-900 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredFunds.map((fund, idx) => (
                  <motion.tr
                    key={fund.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div>
                        <Link
                          href={`/funds/${fund.schemeCode}`}
                          className="font-medium text-primary hover:text-secondary transition-colors"
                        >
                          {fund.schemeName}
                        </Link>
                        {fund.subCategory && (
                          <p className="text-xs text-gray-500 mt-1">{fund.subCategory}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-700">{fund.amcName}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-medium">
                        {fund.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right text-gray-900 font-medium">
                      {fund.metrics?.navLatest ? formatCurrency(parseFloat(fund.metrics.navLatest)) : "N/A"}
                    </td>
                    <td className={`py-4 px-6 text-right font-medium ${(fund.metrics?.return1Y ?? 0) >= 0 ? "text-green-600" : "text-red-600"
                      }`}>
                      {fund.metrics?.return1Y !== null && fund.metrics?.return1Y !== undefined ? formatPercentage(fund.metrics.return1Y) : "N/A"}
                    </td>
                    <td className={`py-4 px-6 text-right font-medium ${(fund.metrics?.return3Y ?? 0) >= 0 ? "text-green-600" : "text-red-600"
                      }`}>
                      {fund.metrics?.return3Y !== null && fund.metrics?.return3Y !== undefined ? formatPercentage(fund.metrics.return3Y) : "N/A"}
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
          Mutual fund investments are subject to market risks. Data shown is based on historical NAV information and is for informational purposes only, not investment advice. Please read all scheme-related documents carefully before investing.
        </p>
      </motion.div>
    </div>
  );
}
