"use client";

import { useState, useId, type KeyboardEvent } from "react";
import { formatNumber, parseNumericInput } from "@/utils/formatCurrency";

export interface SliderInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

export function clampSliderValue(
  rawValue: number,
  min: number,
  max: number,
  decimals: number = 0
): number {
  const clamped = Math.min(max, Math.max(min, rawValue));
  const factor = Math.pow(10, decimals);
  return Math.round(clamped * factor) / factor;
}

export default function SliderInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix = "",
  prefix = "",
  decimals = 0,
}: SliderInputProps) {
  const inputId = useId();
  const [isFocused, setIsFocused] = useState(false);
  const [draftText, setDraftText] = useState("");

  const cleanSuffix = suffix.trim() === "years" ? "yrs" : suffix.trim();
  const formattedDisplay = formatNumber(value, decimals);
  const inputValue = isFocused ? draftText : formattedDisplay;
  const sliderValue = Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : min;

  const commitDraft = () => {
    const parsed = parseNumericInput(draftText);
    if (parsed !== null) {
      const next = clampSliderValue(parsed, min, max, decimals);
      onChange(next);
      setDraftText(decimals > 0 ? next.toFixed(decimals) : String(next));
    } else {
      setDraftText(decimals > 0 ? value.toFixed(decimals) : String(value));
    }
    setIsFocused(false);
  };

  const handleFocus = () => {
    setDraftText(decimals > 0 ? value.toFixed(decimals) : String(value));
    setIsFocused(true);
  };

  const handleTextChange = (raw: string) => {
    setDraftText(raw);
    const parsed = parseNumericInput(raw);
    if (parsed !== null && parsed >= min && parsed <= max) {
      onChange(parsed);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitDraft();
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDraftText(decimals > 0 ? value.toFixed(decimals) : String(value));
      setIsFocused(false);
      e.currentTarget.blur();
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-gray-700 leading-snug"
        >
          {label}
        </label>
        <span className="text-xs text-gray-500 tabular-nums shrink-0 hidden sm:inline">
          {prefix === "₹" ? `₹${formatNumber(min)}` : `${min}${cleanSuffix ? ` ${cleanSuffix}` : ""}`} –{" "}
          {prefix === "₹" ? `₹${formatNumber(max)}` : `${max}${cleanSuffix ? ` ${cleanSuffix}` : ""}`}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={sliderValue}
          onChange={(e) => {
            const next = parseFloat(e.target.value);
            onChange(next);
            if (isFocused) {
              setDraftText(decimals > 0 ? next.toFixed(decimals) : String(next));
            }
          }}
          aria-label={`${label} slider`}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={sliderValue}
          className="w-full sm:flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        />

        <div className="relative flex items-center w-full sm:w-44 shrink-0">
          {prefix && (
            <span
              className="absolute left-3 text-sm font-semibold text-gray-500 pointer-events-none select-none"
              aria-hidden="true"
            >
              {prefix}
            </span>
          )}
          <input
            id={inputId}
            type="text"
            inputMode={decimals > 0 || step < 1 ? "decimal" : "numeric"}
            value={inputValue}
            onFocus={handleFocus}
            onBlur={commitDraft}
            onChange={(e) => handleTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label={`${label} value`}
            className={`w-full py-2 bg-white/80 border border-gray-300 rounded-lg text-primary font-semibold text-sm tabular-nums text-right focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all ${
              prefix ? "pl-7" : "pl-3"
            } ${cleanSuffix ? "pr-11" : "pr-3"}`}
          />
          {cleanSuffix && (
            <span
              className="absolute right-3 text-xs font-semibold text-gray-500 pointer-events-none select-none"
              aria-hidden="true"
            >
              {cleanSuffix}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
