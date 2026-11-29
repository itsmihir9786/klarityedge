"use client";

import { useState, useEffect, use } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, TrendingUp, Shield, Plus, Search, ExternalLink } from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";
import type { SearchResult } from "@/utils/search";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface FundDetail {
  id: number;
  schemeCode: string;
  schemeName: string;
  amcName: string;
  category: string;
  subCategory: string | null;
  metrics: {
    navLatest: string | null;
    navLatestDate: Date | null;
    return1M: number | null;
    return3M: number | null;
    return6M: number | null;
    return1Y: number | null;
    return3Y: number | null;
    return5Y: number | null;
    return10Y: number | null;
    returnSinceInception: number | null;
    volatility: number | null;
    beta: number | null;
    sharpeRatio: number | null;
    sortinoRatio: number | null;
    treynorRatio: number | null;
    jensensAlpha: number | null;
    informationRatio: number | null;
    upsideCaptureRatio: number | null;
    downsideCaptureRatio: number | null;
  } | null;
  navs: {
    date: Date;
    nav: number;
  }[];
}

const metricDescriptions = {
  volatility: "Annualized standard deviation of daily returns — measures how much the fund's returns fluctuate. Lower is generally better for risk-averse investors.",
  beta: "Measures the fund's sensitivity to market movements. Beta > 1 means the fund is more volatile than the market; Beta < 1 means less volatile.",
  sharpeRatio: "Measures return earned per unit of risk taken. Higher is generally better as it indicates better risk-adjusted returns.",
  sortinoRatio: "Similar to Sharpe but only considers downside risk (negative returns). Higher is better as it focuses on protecting against losses.",
  treynorRatio: "Measures return earned per unit of systematic risk (beta). Useful for comparing funds within a diversified portfolio.",
  jensensAlpha: "Measures excess return over what would be expected given the fund's beta. Positive alpha means the fund outperformed its risk-adjusted benchmark.",
  informationRatio: "Measures risk-adjusted return relative to a benchmark. Higher indicates better performance relative to the benchmark.",
  upsideCaptureRatio: "How much of the benchmark's positive returns the fund captures. >100% means the fund outperformed in up markets.",
  downsideCaptureRatio: "How much of the benchmark's negative returns the fund captures. <100% means the fund protected better in down markets.",
};

export default function FundDetailPage({ params }: { params: Promise<{ schemeCode: string }> }) {
  const resolvedParams = use(params);
  const [fund, setFund] = useState<FundDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartRange, setChartRange] = useState<"1Y" | "3Y" | "5Y" | "Max">("1Y");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    fetchFundDetail();
  }, [resolvedParams.schemeCode]);

  async function fetchFundDetail() {
    try {
      const response = await fetch(`/api/funds/${resolvedParams.schemeCode}`);
      if (!response.ok) {
        setFund(null);
        return;
      }
      const data = await response.json();
      setFund(data);
    } catch (error) {
      console.error("Failed to fetch fund detail:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleWebSearch() {
    if (!fund) return;
    
    setSearchLoading(true);
    setShowSearch(true);
    
    try {
      const response = await fetch(`/api/search-fund?query=${encodeURIComponent(fund.schemeName)}`);
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error("Failed to search:", error);
    } finally {
      setSearchLoading(false);
    }
  }

  function getChartData() {
    if (!fund || !fund.navs || fund.navs.length === 0) return [];

    const now = new Date();
    let startDate: Date;

    switch (chartRange) {
      case "1Y":
        startDate = new Date(now);
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      case "3Y":
        startDate = new Date(now);
        startDate.setFullYear(startDate.getFullYear() - 3);
        break;
      case "5Y":
        startDate = new Date(now);
        startDate.setFullYear(startDate.getFullYear() - 5);
        break;
      case "Max":
        startDate = new Date(0);
        break;
    }

    const filteredNavs = fund.navs
      .filter(nav => new Date(nav.date) >= startDate)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // If too many data points, sample them for better performance
    const sampledNavs = filteredNavs.length > 100 
      ? filteredNavs.filter((_, i) => i % Math.ceil(filteredNavs.length / 100) === 0)
      : filteredNavs;

    return sampledNavs.map(nav => ({
      date: new Date(nav.date).toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      nav: parseFloat(nav.nav.toString()),
    }));
  }

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading fund details...</p>
        </div>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
        <div className="text-center py-12">
          <p className="text-gray-600">Fund not found.</p>
          <Link href="/funds" className="mt-4 inline-block text-primary hover:text-secondary">
            ← Back to Funds
          </Link>
        </div>
      </div>
    );
  }

  const chartData = getChartData();

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <Link
          href="/funds"
          className="inline-flex items-center text-gray-600 hover:text-primary mb-4 transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Funds
        </Link>
        {fund.metrics?.navLatestDate && (
          <p className="text-xs font-medium text-gray-500 mb-2">
            Data as of{" "}
            {new Date(fund.metrics.navLatestDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
        )}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 font-serif">{fund.schemeName}</h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          <span>{fund.amcName}</span>
          <span>•</span>
          <span className="px-2 py-1 bg-secondary/10 text-secondary rounded-full">{fund.category}</span>
          {fund.subCategory && <span>•</span>}
          {fund.subCategory && <span>{fund.subCategory}</span>}
        </div>
      </motion.div>

      {/* Latest NAV */}
      {fund.metrics?.navLatest && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-card p-6 mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Latest NAV</p>
              <p className="text-3xl font-bold text-primary">{formatCurrency(parseFloat(fund.metrics.navLatest))}</p>
              {fund.metrics.navLatestDate && (
                <p className="text-xs text-gray-500 mt-1">
                  As of {new Date(fund.metrics.navLatestDate).toLocaleDateString("en-IN")}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleWebSearch}
                className="flex items-center px-4 py-2 bg-primary/10 border border-primary/30 rounded-lg font-medium text-primary hover:bg-primary/20 transition-colors"
              >
                <Search size={20} className="mr-2" />
                Search Info
              </button>
              <Link
                href={`/funds/compare?add=${fund.schemeCode}`}
                className="flex items-center px-4 py-2 bg-secondary text-white rounded-lg font-medium hover:bg-secondary-hover transition-colors"
              >
                <Plus size={20} className="mr-2" />
                Compare
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* Web Search Results */}
      {showSearch && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card p-6 mb-8"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Search className="mr-2 text-primary" size={20} />
            Web Search Results
          </h3>
          {searchLoading ? (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="mt-2 text-gray-600">Searching...</p>
            </div>
          ) : searchResults.length === 0 ? (
            <p className="text-gray-600">No search results found.</p>
          ) : (
            <div className="space-y-4">
              {searchResults.map((result, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start justify-between"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-primary hover:text-secondary transition-colors mb-1">
                        {result.title}
                      </h4>
                      <p className="text-sm text-gray-600">{result.snippet}</p>
                    </div>
                    <ExternalLink size={16} className="text-gray-400 ml-2 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => setShowSearch(false)}
            className="mt-4 text-sm text-gray-500 hover:text-gray-700"
          >
            Close
          </button>
        </motion.div>
      )}

      {/* NAV Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card p-6 mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">NAV History</h2>
          <div className="flex gap-2">
            {(["1Y", "3Y", "5Y", "Max"] as const).map(range => (
              <button
                key={range}
                onClick={() => setChartRange(range)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  chartRange === range
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        <div className="h-80">
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>No NAV data available for this fund</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="nav"
                  stroke="#C9A227"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Returns */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-card p-6 mb-8"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <TrendingUp className="mr-2 text-secondary" size={24} />
          Returns
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "1M", value: fund.metrics?.return1M },
            { label: "3M", value: fund.metrics?.return3M },
            { label: "6M", value: fund.metrics?.return6M },
            { label: "1Y", value: fund.metrics?.return1Y },
            { label: "3Y", value: fund.metrics?.return3Y },
            { label: "5Y", value: fund.metrics?.return5Y },
            { label: "10Y", value: fund.metrics?.return10Y },
            { label: "Since Inception", value: fund.metrics?.returnSinceInception },
          ].map((item) => (
            <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">{item.label}</p>
              <p className={`text-xl font-bold ${
                (item.value ?? 0) >= 0 ? "text-green-600" : "text-red-600"
              }`}>
                {item.value !== null && item.value !== undefined ? formatPercentage(item.value) : "N/A"}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Risk Ratios */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="glass-card p-6 mb-8"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <Shield className="mr-2 text-secondary" size={24} />
          Risk Ratios
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Volatility", value: fund.metrics?.volatility, desc: metricDescriptions.volatility },
            { label: "Beta", value: fund.metrics?.beta, desc: metricDescriptions.beta },
            { label: "Sharpe Ratio", value: fund.metrics?.sharpeRatio, desc: metricDescriptions.sharpeRatio },
            { label: "Sortino Ratio", value: fund.metrics?.sortinoRatio, desc: metricDescriptions.sortinoRatio },
            { label: "Treynor Ratio", value: fund.metrics?.treynorRatio, desc: metricDescriptions.treynorRatio },
            { label: "Jensen's Alpha", value: fund.metrics?.jensensAlpha, desc: metricDescriptions.jensensAlpha },
            { label: "Information Ratio", value: fund.metrics?.informationRatio, desc: metricDescriptions.informationRatio },
            { label: "Upside Capture", value: fund.metrics?.upsideCaptureRatio, desc: metricDescriptions.upsideCaptureRatio },
            { label: "Downside Capture", value: fund.metrics?.downsideCaptureRatio, desc: metricDescriptions.downsideCaptureRatio },
          ].map((item) => (
            <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">{item.label}</p>
              <p className="text-xl font-bold text-gray-900 mb-2">
                {item.value !== null && item.value !== undefined ? item.value.toFixed(2) : "N/A"}
              </p>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="p-6 rounded-2xl bg-secondary/10 border border-secondary/30"
      >
        <p className="text-sm text-gray-700 italic text-center">
          Mutual fund investments are subject to market risks. Data shown is based on historical NAV information and is for informational purposes only, not investment advice. Please read all scheme-related documents carefully before investing.
        </p>
      </motion.div>
    </div>
  );
}
