"use client";

import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, X, TrendingUp, Shield } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

interface Fund {
  id: number;
  schemeCode: string;
  schemeName: string;
  amcName: string;
  category: string;
  metrics: {
    navLatest: string | null;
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
}

const comparisonMetrics = [
  { key: "return1M", label: "1M Return", format: "percentage", higherIsBetter: true },
  { key: "return3M", label: "3M Return", format: "percentage", higherIsBetter: true },
  { key: "return6M", label: "6M Return", format: "percentage", higherIsBetter: true },
  { key: "return1Y", label: "1Y Return", format: "percentage", higherIsBetter: true },
  { key: "return3Y", label: "3Y Return", format: "percentage", higherIsBetter: true },
  { key: "return5Y", label: "5Y Return", format: "percentage", higherIsBetter: true },
  { key: "return10Y", label: "10Y Return", format: "percentage", higherIsBetter: true },
  { key: "returnSinceInception", label: "Since Inception", format: "percentage", higherIsBetter: true },
  { key: "volatility", label: "Volatility", format: "number", higherIsBetter: false },
  { key: "beta", label: "Beta", format: "number", higherIsBetter: false },
  { key: "sharpeRatio", label: "Sharpe Ratio", format: "number", higherIsBetter: true },
  { key: "sortinoRatio", label: "Sortino Ratio", format: "number", higherIsBetter: true },
  { key: "treynorRatio", label: "Treynor Ratio", format: "number", higherIsBetter: true },
  { key: "jensensAlpha", label: "Jensen's Alpha", format: "number", higherIsBetter: true },
  { key: "informationRatio", label: "Information Ratio", format: "number", higherIsBetter: true },
  { key: "upsideCaptureRatio", label: "Upside Capture", format: "number", higherIsBetter: true },
  { key: "downsideCaptureRatio", label: "Downside Capture", format: "number", higherIsBetter: false },
];

function CompareFundsContent() {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const addParam = searchParams.get("add");
    if (addParam) {
      addFundToCompare(addParam);
      // Remove the add param from URL
      router.replace("/funds/compare");
    }
    loadComparisonFromStorage();
  }, [searchParams]);

  function loadComparisonFromStorage() {
    const stored = localStorage.getItem("fundComparison");
    if (stored) {
      const schemeCodes = JSON.parse(stored);
      fetchFunds(schemeCodes);
    } else {
      setLoading(false);
    }
  }

  async function addFundToCompare(schemeCode: string) {
    const stored = localStorage.getItem("fundComparison");
    const currentCodes = stored ? JSON.parse(stored) : [];

    if (!currentCodes.includes(schemeCode) && currentCodes.length < 4) {
      const newCodes = [...currentCodes, schemeCode];
      localStorage.setItem("fundComparison", JSON.stringify(newCodes));
      fetchFunds(newCodes);
    }
  }

  async function fetchFunds(schemeCodes: string[]) {
    try {
      const response = await fetch("/api/funds");
      const data = await response.json();
      const allFunds: Fund[] = Array.isArray(data) ? data : data.funds ?? [];
      const filteredFunds = allFunds.filter((f: Fund) => schemeCodes.includes(f.schemeCode));
      setFunds(filteredFunds);
    } catch (error) {
      console.error("Failed to fetch funds:", error);
    } finally {
      setLoading(false);
    }
  }

  function removeFund(schemeCode: string) {
    const newFunds = funds.filter(f => f.schemeCode !== schemeCode);
    setFunds(newFunds);
    const newCodes = newFunds.map(f => f.schemeCode);
    localStorage.setItem("fundComparison", JSON.stringify(newCodes));
  }

  function getBestValue(metricKey: string, higherIsBetter: boolean) {
    const values = funds.map(f => f.metrics?.[metricKey as keyof typeof f.metrics]).filter(v => v !== null && v !== undefined);
    if (values.length === 0) return null;

    if (higherIsBetter) {
      return Math.max(...values as number[]);
    } else {
      return Math.min(...values as number[]);
    }
  }

  function formatValue(value: number | null, format: string) {
    if (value === null || value === undefined) return "N/A";
    if (format === "percentage") return formatPercentage(value);
    if (format === "number") return value.toFixed(2);
    return value.toString();
  }

  function isBestValue(fund: Fund, metricKey: string, higherIsBetter: boolean) {
    const best = getBestValue(metricKey, higherIsBetter);
    const value = fund.metrics?.[metricKey as keyof typeof fund.metrics];
    if (best === null || value === null || value === undefined) return false;
    return value === best;
  }

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading comparison...</p>
        </div>
      </div>
    );
  }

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
          <ArrowLeft size={20} className="mr-2" />
          Back to Funds
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 font-serif">Compare Funds</h1>
        <p className="text-gray-600">
          {funds.length === 0 ? "Add funds to compare (max 4)" : `Comparing ${funds.length} fund${funds.length > 1 ? "s" : ""}`}
        </p>
      </motion.div>

      {funds.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 text-center"
        >
          <p className="text-gray-600 mb-4">No funds selected for comparison.</p>
          <Link
            href="/funds"
            className="inline-flex items-center px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
          >
            Browse Funds
          </Link>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="glass-card overflow-x-auto"
        >
          <table className="w-full">
            <thead>
              <tr className="bg-primary/10">
                <th className="text-left py-4 px-6 text-gray-900 font-semibold min-w-[200px]">Metric</th>
                {funds.map(fund => (
                  <th key={fund.id} className="text-left py-4 px-6 text-gray-900 font-semibold min-w-[250px]">
                    <div className="flex items-start justify-between">
                      <div>
                        <Link
                          href={`/funds/${fund.schemeCode}`}
                          className="text-primary hover:text-secondary transition-colors font-medium"
                        >
                          {fund.schemeName}
                        </Link>
                        <p className="text-xs text-gray-500 mt-1">{fund.amcName}</p>
                        <p className="text-xs text-gray-500">{fund.category}</p>
                      </div>
                      <button
                        onClick={() => removeFund(fund.schemeCode)}
                        className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Latest NAV */}
              <tr className="border-b border-gray-100">
                <td className="py-4 px-6 text-gray-900 font-medium">Latest NAV</td>
                {funds.map(fund => (
                  <td key={fund.id} className="py-4 px-6 text-gray-900">
                    {fund.metrics?.navLatest ? formatCurrency(parseFloat(fund.metrics.navLatest)) : "N/A"}
                  </td>
                ))}
              </tr>

              {/* Returns */}
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <td colSpan={funds.length + 1} className="py-3 px-6 text-gray-900 font-semibold flex items-center">
                  <TrendingUp className="mr-2 text-secondary" size={18} />
                  Returns
                </td>
              </tr>
              {comparisonMetrics.filter(m => m.label.includes("Return")).map(metric => (
                <tr key={metric.key} className="border-b border-gray-100">
                  <td className="py-3 px-6 text-gray-700">{metric.label}</td>
                  {funds.map(fund => (
                    <td
                      key={fund.id}
                      className={`py-3 px-6 font-medium ${isBestValue(fund, metric.key, metric.higherIsBetter)
                          ? "bg-green-50 text-green-700"
                          : "text-gray-900"
                        }`}
                    >
                      {formatValue(fund.metrics?.[metric.key as keyof typeof fund.metrics] as number | null, metric.format)}
                    </td>
                  ))}
                </tr>
              ))}

              {/* Risk Ratios */}
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <td colSpan={funds.length + 1} className="py-3 px-6 text-gray-900 font-semibold flex items-center">
                  <Shield className="mr-2 text-secondary" size={18} />
                  Risk Ratios
                </td>
              </tr>
              {comparisonMetrics.filter(m => !m.label.includes("Return")).map(metric => (
                <tr key={metric.key} className="border-b border-gray-100">
                  <td className="py-3 px-6 text-gray-700">{metric.label}</td>
                  {funds.map(fund => (
                    <td
                      key={fund.id}
                      className={`py-3 px-6 font-medium ${isBestValue(fund, metric.key, metric.higherIsBetter)
                          ? "bg-green-50 text-green-700"
                          : "text-gray-900"
                        }`}
                    >
                      {formatValue(fund.metrics?.[metric.key as keyof typeof fund.metrics] as number | null, metric.format)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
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

export default function CompareFundsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 py-12 flex-1 z-10">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-gray-600">Loading comparison...</p>
          </div>
        </div>
      }
    >
      <CompareFundsContent />
    </Suspense>
  );
}
