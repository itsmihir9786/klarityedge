// Risk-free rate assumption (can be updated in one place)
export const RISK_FREE_RATE = 0.065; // 6.5% annual

export interface NavDataPoint {
  date: Date;
  nav: number;
}

export interface FundMetricsResult {
  // Returns (CAGR-based)
  return1M?: number;
  return3M?: number;
  return6M?: number;
  return1Y?: number;
  return3Y?: number;
  return5Y?: number;
  return10Y?: number;
  returnSinceInception?: number;

  // Risk ratios
  volatility?: number;
  beta?: number;
  sharpeRatio?: number;
  sortinoRatio?: number;
  treynorRatio?: number;
  jensensAlpha?: number;
  informationRatio?: number;
  upsideCaptureRatio?: number;
  downsideCaptureRatio?: number;

  // Additional metadata
  navLatest?: number;
  navLatestDate?: Date;
}

/**
 * Calculate CAGR (Compound Annual Growth Rate)
 */
export function calculateCAGR(startValue: number, endValue: number, years: number): number {
  if (startValue <= 0 || years <= 0) return 0;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
}

/**
 * Calculate simple absolute return
 */
export function calculateAbsoluteReturn(startValue: number, endValue: number): number {
  if (startValue <= 0) return 0;
  return ((endValue - startValue) / startValue) * 100;
}

/**
 * Calculate daily returns from NAV series
 */
export function calculateDailyReturns(navData: NavDataPoint[]): number[] {
  if (navData.length < 2) return [];
  
  const returns: number[] = [];
  for (let i = 1; i < navData.length; i++) {
    const prevNav = navData[i - 1].nav;
    const currNav = navData[i].nav;
    if (prevNav > 0) {
      returns.push((currNav - prevNav) / prevNav);
    }
  }
  return returns;
}

/**
 * Calculate annualized volatility from daily returns
 */
export function calculateVolatility(dailyReturns: number[]): number {
  if (dailyReturns.length < 2) return 0;
  
  const mean = dailyReturns.reduce((sum, r) => sum + r, 0) / dailyReturns.length;
  const variance = dailyReturns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / (dailyReturns.length - 1);
  const dailyStdDev = Math.sqrt(variance);
  
  // Annualize (assuming 252 trading days per year)
  return dailyStdDev * Math.sqrt(252) * 100;
}

/**
 * Calculate downside deviation (for Sortino ratio)
 */
export function calculateDownsideDeviation(dailyReturns: number[]): number {
  if (dailyReturns.length < 2) return 0;
  
  const negativeReturns = dailyReturns.filter(r => r < 0);
  if (negativeReturns.length === 0) return 0;
  
  const mean = negativeReturns.reduce((sum, r) => sum + r, 0) / negativeReturns.length;
  const variance = negativeReturns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / (negativeReturns.length - 1);
  const dailyDownsideDev = Math.sqrt(variance);
  
  // Annualize
  return dailyDownsideDev * Math.sqrt(252) * 100;
}

/**
 * Calculate Beta (covariance with benchmark / variance of benchmark)
 */
export function calculateBeta(fundReturns: number[], benchmarkReturns: number[]): number {
  if (fundReturns.length !== benchmarkReturns.length || fundReturns.length < 2) return 0;
  
  const n = fundReturns.length;
  const fundMean = fundReturns.reduce((sum, r) => sum + r, 0) / n;
  const benchmarkMean = benchmarkReturns.reduce((sum, r) => sum + r, 0) / n;
  
  // Calculate covariance
  let covariance = 0;
  for (let i = 0; i < n; i++) {
    covariance += (fundReturns[i] - fundMean) * (benchmarkReturns[i] - benchmarkMean);
  }
  covariance /= (n - 1);
  
  // Calculate benchmark variance
  const benchmarkVariance = benchmarkReturns.reduce((sum, r) => sum + Math.pow(r - benchmarkMean, 2), 0) / (n - 1);
  
  if (benchmarkVariance === 0) return 0;
  return covariance / benchmarkVariance;
}

/**
 * Calculate Sharpe Ratio
 */
export function calculateSharpeRatio(annualReturn: number, volatility: number, riskFreeRate: number = RISK_FREE_RATE): number {
  if (volatility === 0) return 0;
  return ((annualReturn - riskFreeRate) / volatility) * 100;
}

/**
 * Calculate Sortino Ratio
 */
export function calculateSortinoRatio(annualReturn: number, downsideDeviation: number, riskFreeRate: number = RISK_FREE_RATE): number {
  if (downsideDeviation === 0) return 0;
  return ((annualReturn - riskFreeRate) / downsideDeviation) * 100;
}

/**
 * Calculate Treynor Ratio
 */
export function calculateTreynorRatio(annualReturn: number, beta: number, riskFreeRate: number = RISK_FREE_RATE): number {
  if (beta === 0) return 0;
  return ((annualReturn - riskFreeRate) / beta) * 100;
}

/**
 * Calculate Jensen's Alpha
 */
export function calculateJensensAlpha(
  fundReturn: number,
  benchmarkReturn: number,
  beta: number,
  riskFreeRate: number = RISK_FREE_RATE
): number {
  const expectedReturn = riskFreeRate + beta * (benchmarkReturn - riskFreeRate);
  return (fundReturn - expectedReturn) * 100;
}

/**
 * Calculate Information Ratio
 */
export function calculateInformationRatio(fundReturns: number[], benchmarkReturns: number[]): number {
  if (fundReturns.length !== benchmarkReturns.length || fundReturns.length < 2) return 0;
  
  const n = fundReturns.length;
  const excessReturns = fundReturns.map((r, i) => r - benchmarkReturns[i]);
  const meanExcess = excessReturns.reduce((sum, r) => sum + r, 0) / n;
  
  // Tracking error (std dev of excess returns)
  const trackingError = Math.sqrt(
    excessReturns.reduce((sum, r) => sum + Math.pow(r - meanExcess, 2), 0) / (n - 1)
  ) * Math.sqrt(252) * 100;
  
  if (trackingError === 0) return 0;
  
  // Annualized excess return
  const annualizedExcess = meanExcess * 252 * 100;
  
  return annualizedExcess / trackingError;
}

/**
 * Calculate Upside/Downside Capture Ratios
 */
export function calculateCaptureRatios(
  fundReturns: number[],
  benchmarkReturns: number[]
): { upside: number; downside: number } {
  if (fundReturns.length !== benchmarkReturns.length || fundReturns.length < 2) {
    return { upside: 0, downside: 0 };
  }
  
  // Group by month (simplified: assume 21 trading days per month)
  const monthlyFundReturns: number[] = [];
  const monthlyBenchmarkReturns: number[] = [];
  
  for (let i = 0; i < fundReturns.length; i += 21) {
    const fundMonth = fundReturns.slice(i, i + 21);
    const benchmarkMonth = benchmarkReturns.slice(i, i + 21);
    
    if (fundMonth.length > 0 && benchmarkMonth.length > 0) {
      const fundMonthlyReturn = fundMonth.reduce((sum, r) => sum + r, 0);
      const benchmarkMonthlyReturn = benchmarkMonth.reduce((sum, r) => sum + r, 0);
      monthlyFundReturns.push(fundMonthlyReturn);
      monthlyBenchmarkReturns.push(benchmarkMonthlyReturn);
    }
  }
  
  // Calculate upside capture
  const positiveMonths = monthlyBenchmarkReturns
    .map((r, i) => ({ benchmark: r, fund: monthlyFundReturns[i] }))
    .filter(m => m.benchmark > 0);
  
  const upsideCapture = positiveMonths.length > 0
    ? (positiveMonths.reduce((sum, m) => sum + m.fund, 0) / positiveMonths.reduce((sum, m) => sum + m.benchmark, 0)) * 100
    : 0;
  
  // Calculate downside capture
  const negativeMonths = monthlyBenchmarkReturns
    .map((r, i) => ({ benchmark: r, fund: monthlyFundReturns[i] }))
    .filter(m => m.benchmark < 0);
  
  const downsideCapture = negativeMonths.length > 0
    ? (negativeMonths.reduce((sum, m) => sum + m.fund, 0) / negativeMonths.reduce((sum, m) => sum + m.benchmark, 0)) * 100
    : 0;
  
  return { upside: upsideCapture, downside: downsideCapture };
}

/**
 * Calculate returns for a specific period
 */
export function calculatePeriodReturn(
  navData: NavDataPoint[],
  periodMonths: number,
  asOfDate: Date
): number | undefined {
  if (navData.length < 2) return undefined;
  
  const sortedNavData = [...navData].sort((a, b) => a.date.getTime() - b.date.getTime());
  
  // Find the NAV closest to asOfDate
  const endIndex = sortedNavData.findIndex(n => n.date >= asOfDate);
  if (endIndex === -1) return undefined;
  
  const endNav = sortedNavData[endIndex].nav;
  const startDate = new Date(asOfDate);
  startDate.setMonth(startDate.getMonth() - periodMonths);
  
  // Find the NAV closest to startDate
  const startIndex = sortedNavData.findIndex(n => n.date >= startDate);
  if (startIndex === -1 || startIndex >= endIndex) return undefined;
  
  const startNav = sortedNavData[startIndex].nav;
  
  // Calculate return based on period length
  const years = periodMonths / 12;
  if (years >= 1) {
    return calculateCAGR(startNav, endNav, years);
  } else {
    return calculateAbsoluteReturn(startNav, endNav);
  }
}

/**
 * Calculate all fund metrics
 */
export function calculateAllMetrics(
  fundNavData: NavDataPoint[],
  benchmarkNavData: NavDataPoint[],
  asOfDate: Date = new Date()
): FundMetricsResult {
  const result: FundMetricsResult = {};
  
  if (fundNavData.length === 0) return result;
  
  const sortedFundNav = [...fundNavData].sort((a, b) => a.date.getTime() - b.date.getTime());
  
  // Latest NAV
  const latestNav = sortedFundNav[sortedFundNav.length - 1];
  result.navLatest = latestNav.nav;
  result.navLatestDate = latestNav.date;
  
  // Since inception return
  const inceptionNav = sortedFundNav[0];
  const inceptionYears = (latestNav.date.getTime() - inceptionNav.date.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  if (inceptionYears >= 1) {
    result.returnSinceInception = calculateCAGR(inceptionNav.nav, latestNav.nav, inceptionYears);
  } else {
    result.returnSinceInception = calculateAbsoluteReturn(inceptionNav.nav, latestNav.nav);
  }
  
  // Period returns
  result.return1M = calculatePeriodReturn(fundNavData, 1, asOfDate);
  result.return3M = calculatePeriodReturn(fundNavData, 3, asOfDate);
  result.return6M = calculatePeriodReturn(fundNavData, 6, asOfDate);
  result.return1Y = calculatePeriodReturn(fundNavData, 12, asOfDate);
  result.return3Y = calculatePeriodReturn(fundNavData, 36, asOfDate);
  result.return5Y = calculatePeriodReturn(fundNavData, 60, asOfDate);
  result.return10Y = calculatePeriodReturn(fundNavData, 120, asOfDate);
  
  // Risk ratios (require at least 1 year of data)
  const oneYearAgo = new Date(asOfDate);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  
  const recentFundNav = sortedFundNav.filter(n => n.date >= oneYearAgo);
  if (recentFundNav.length >= 252) { // At least 1 trading year
    const fundReturns = calculateDailyReturns(recentFundNav);
    
    // Volatility
    result.volatility = calculateVolatility(fundReturns);
    
    // Downside deviation
    const downsideDeviation = calculateDownsideDeviation(fundReturns);
    result.sortinoRatio = calculateSortinoRatio(
      result.return1Y || 0,
      downsideDeviation
    );
    
    // Sharpe ratio
    result.sharpeRatio = calculateSharpeRatio(
      result.return1Y || 0,
      result.volatility
    );
    
    // Benchmark-based ratios
    if (benchmarkNavData.length > 0) {
      const sortedBenchmarkNav = [...benchmarkNavData].sort((a, b) => a.date.getTime() - b.date.getTime());
      const recentBenchmarkNav = sortedBenchmarkNav.filter(n => n.date >= oneYearAgo);
      
      if (recentBenchmarkNav.length >= 252) {
        const benchmarkReturns = calculateDailyReturns(recentBenchmarkNav);
        
        // Beta
        result.beta = calculateBeta(fundReturns, benchmarkReturns);
        
        // Treynor ratio
        result.treynorRatio = calculateTreynorRatio(
          result.return1Y || 0,
          result.beta
        );
        
        // Jensen's Alpha
        const benchmark1YReturn = calculatePeriodReturn(benchmarkNavData, 12, asOfDate) || 0;
        result.jensensAlpha = calculateJensensAlpha(
          result.return1Y || 0,
          benchmark1YReturn,
          result.beta
        );
        
        // Information Ratio
        result.informationRatio = calculateInformationRatio(fundReturns, benchmarkReturns);
        
        // Capture Ratios
        const captureRatios = calculateCaptureRatios(fundReturns, benchmarkReturns);
        result.upsideCaptureRatio = captureRatios.upside;
        result.downsideCaptureRatio = captureRatios.downside;
      }
    }
  }
  
  return result;
}
