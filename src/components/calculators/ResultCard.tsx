"use client";

import { formatCurrency, formatPercentage } from "@/utils/formatCurrency";

interface ResultCardProps {
  label: string;
  value: string | number;
  highlight?: boolean;
  subtext?: string;
}

export default function ResultCard({ label, value, highlight = false, subtext }: ResultCardProps) {
  return (
    <div className={`glass-card p-4 ${highlight ? "bg-primary/10 border-primary/30" : ""}`}>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${highlight ? "text-primary" : "text-gray-900"}`}>
        {typeof value === "number" ? formatCurrency(value) : value}
      </p>
      {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
    </div>
  );
}
