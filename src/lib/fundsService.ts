import { prisma } from "@/lib/prisma";
import fundCategoriesData from "../../data/fundCategories.json";
import { calculateAllMetrics, type NavDataPoint } from "../../utils/fundMetrics";

export interface FundMetricsSummary {
  navLatest: string | null;
  navLatestDate: string | null;
  lastCalculated: string | null;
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
}

export interface FundSummaryItem {
  id: number;
  schemeCode: string;
  schemeName: string;
  amcName: string;
  category: string;
  subCategory: string | null;
  metrics: FundMetricsSummary | null;
}

export interface FundDetailItem extends FundSummaryItem {
  navs: {
    date: string;
    nav: number;
  }[];
}

export interface FundsListResponse {
  funds: FundSummaryItem[];
  asOf: string | null;
  stale: boolean;
  source: "live" | "cache-fallback" | "database";
}

export interface FundDetailResponse {
  fund: FundDetailItem | null;
  asOf: string | null;
  stale: boolean;
  source: "live" | "cache-fallback" | "database";
}

interface MfApiResponse {
  meta?: {
    fund_house?: string;
    scheme_type?: string;
    scheme_category?: string;
    scheme_code?: number | string;
    scheme_name?: string;
  };
  data?: Array<{
    date: string;
    nav: string;
  }>;
  status?: string;
}

interface GlobalFundsCache {
  list?: {
    funds: FundSummaryItem[];
    asOf: string | null;
    updatedAt: number;
  };
  details: Map<string, { fund: FundDetailItem; asOf: string | null; updatedAt: number }>;
}

const CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

const globalForFunds = globalThis as unknown as {
  __klarityFundsCache?: GlobalFundsCache;
};

const fundsCache: GlobalFundsCache =
  globalForFunds.__klarityFundsCache ??
  (globalForFunds.__klarityFundsCache = { details: new Map() });

const categoryMappings = fundCategoriesData.mappings as Record<
  string,
  { category: string; subCategory: string }
>;

export const CURATED_SCHEME_CODES = Object.keys(categoryMappings);

/**
 * Parses MFapi.in DD-MM-YYYY date strings into UTC midnight Date objects.
 */
export function parseMfApiDate(rawDate: string): Date | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(rawDate.trim());
  if (!match) {
    const fallback = new Date(rawDate);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

function classifyScheme(
  schemeCode: string,
  schemeName: string,
  schemeCategory?: string
): { category: string; subCategory: string | null } {
  const rawCat = `${schemeCategory ?? ""} ${schemeName}`.toLowerCase();

  if (rawCat.includes("elss") || rawCat.includes("tax saver") || rawCat.includes("tax saving")) {
    return { category: "ELSS", subCategory: "ELSS (Tax Saving)" };
  }
  if (rawCat.includes("index") || rawCat.includes("nifty") || rawCat.includes("sensex")) {
    return { category: "Index", subCategory: "Index Fund" };
  }
  if (rawCat.includes("large & mid") || rawCat.includes("large and mid")) {
    return { category: "MultiCap", subCategory: "Large & Mid Cap" };
  }
  if (rawCat.includes("large cap") || rawCat.includes("bluechip") || rawCat.includes("top 100")) {
    return { category: "LargeCap", subCategory: "Large Cap" };
  }
  if (rawCat.includes("mid cap") || rawCat.includes("midcap") || rawCat.includes("emerging equity")) {
    return { category: "MidCap", subCategory: "Mid Cap" };
  }
  if (rawCat.includes("small cap") || rawCat.includes("smallcap")) {
    return { category: "SmallCap", subCategory: "Small Cap" };
  }
  if (rawCat.includes("flexi cap") || rawCat.includes("flexicap")) {
    return { category: "FlexiCap", subCategory: "Flexi Cap" };
  }
  if (rawCat.includes("multi cap") || rawCat.includes("multicap")) {
    return { category: "MultiCap", subCategory: "Multi Cap" };
  }
  if (rawCat.includes("hybrid") || rawCat.includes("balanced") || rawCat.includes("equity savings")) {
    return { category: "Hybrid", subCategory: "Hybrid Fund" };
  }
  if (rawCat.includes("debt") || rawCat.includes("bond") || rawCat.includes("gilt") || rawCat.includes("liquid")) {
    return { category: "Debt", subCategory: "Debt Fund" };
  }
  if (rawCat.includes("sectoral") || rawCat.includes("thematic")) {
    return { category: "Sectoral", subCategory: "Sectoral / Thematic" };
  }

  return categoryMappings[schemeCode] ?? { category: "Other", subCategory: schemeCategory ?? null };
}

function toNullableNumber(val: number | undefined): number | null {
  return val !== undefined && Number.isFinite(val) ? Math.round(val * 100) / 100 : null;
}

async function fetchSchemeFromMfApi(
  schemeCode: string,
  indexId: number,
  forceRefresh: boolean
): Promise<FundDetailItem | null> {
  const response = await fetch(`https://api.mfapi.in/mf/${encodeURIComponent(schemeCode)}`, {
    ...(forceRefresh ? { cache: "no-store" as const } : { next: { revalidate: 14400 } }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`MFapi.in responded with ${response.status} for ${schemeCode}`);
  }

  const payload = (await response.json()) as MfApiResponse;
  if (!payload?.data || !Array.isArray(payload.data) || payload.data.length === 0) {
    return null;
  }

  const navPoints: NavDataPoint[] = [];
  for (const entry of payload.data) {
    const dt = parseMfApiDate(entry.date);
    const navVal = parseFloat(entry.nav);
    if (!dt || !Number.isFinite(navVal) || navVal <= 0) continue;
    navPoints.push({ date: dt, nav: navVal });
  }

  if (navPoints.length === 0) {
    return null;
  }

  navPoints.sort((a, b) => a.date.getTime() - b.date.getTime());
  const latestPoint = navPoints[navPoints.length - 1];
  const calculated = calculateAllMetrics(navPoints, [], latestPoint.date);

  const schemeName = payload.meta?.scheme_name?.trim() || `Scheme ${schemeCode}`;
  const amcName = payload.meta?.fund_house?.trim() || schemeName.split(" ").slice(0, 2).join(" ");
  const { category, subCategory } = classifyScheme(
    schemeCode,
    schemeName,
    payload.meta?.scheme_category
  );

  const nowIso = new Date().toISOString();

  const metrics: FundMetricsSummary = {
    navLatest: calculated.navLatest !== undefined ? calculated.navLatest.toFixed(4) : null,
    navLatestDate: calculated.navLatestDate ? calculated.navLatestDate.toISOString() : null,
    lastCalculated: nowIso,
    return1M: toNullableNumber(calculated.return1M),
    return3M: toNullableNumber(calculated.return3M),
    return6M: toNullableNumber(calculated.return6M),
    return1Y: toNullableNumber(calculated.return1Y),
    return3Y: toNullableNumber(calculated.return3Y),
    return5Y: toNullableNumber(calculated.return5Y),
    return10Y: toNullableNumber(calculated.return10Y),
    returnSinceInception: toNullableNumber(calculated.returnSinceInception),
    volatility: toNullableNumber(calculated.volatility),
    beta: toNullableNumber(calculated.beta),
    sharpeRatio: toNullableNumber(calculated.sharpeRatio),
    sortinoRatio: toNullableNumber(calculated.sortinoRatio),
    treynorRatio: toNullableNumber(calculated.treynorRatio),
    jensensAlpha: toNullableNumber(calculated.jensensAlpha),
    informationRatio: toNullableNumber(calculated.informationRatio),
    upsideCaptureRatio: toNullableNumber(calculated.upsideCaptureRatio),
    downsideCaptureRatio: toNullableNumber(calculated.downsideCaptureRatio),
  };

  return {
    id: indexId,
    schemeCode,
    schemeName,
    amcName,
    category,
    subCategory,
    metrics,
    navs: navPoints.map((n) => ({
      date: n.date.toISOString(),
      nav: n.nav,
    })),
  };
}

function getLatestAsOf(funds: FundSummaryItem[]): string | null {
  let latestMs = 0;
  for (const fund of funds) {
    const rawDate = fund.metrics?.navLatestDate || fund.metrics?.lastCalculated;
    if (!rawDate) continue;
    const ms = new Date(rawDate).getTime();
    if (Number.isFinite(ms) && ms > latestMs) {
      latestMs = ms;
    }
  }
  return latestMs > 0 ? new Date(latestMs).toISOString() : null;
}

export async function getFundsList(forceRefresh = false): Promise<FundsListResponse> {
  const now = Date.now();
  if (
    !forceRefresh &&
    fundsCache.list &&
    fundsCache.list.funds.length > 0 &&
    now - fundsCache.list.updatedAt < CACHE_TTL_MS
  ) {
    return {
      funds: fundsCache.list.funds,
      asOf: fundsCache.list.asOf,
      stale: false,
      source: "live",
    };
  }

  try {
    const batchSize = 8;
    const fetchedDetails: FundDetailItem[] = [];

    for (let i = 0; i < CURATED_SCHEME_CODES.length; i += batchSize) {
      const batch = CURATED_SCHEME_CODES.slice(i, i + batchSize);
      const settled = await Promise.allSettled(
        batch.map((code, idx) =>
          fetchSchemeFromMfApi(code, i + idx + 1, forceRefresh)
        )
      );
      for (const res of settled) {
        if (res.status === "fulfilled" && res.value) {
          fetchedDetails.push(res.value);
          fundsCache.details.set(res.value.schemeCode, {
            fund: res.value,
            asOf: res.value.metrics?.navLatestDate ?? null,
            updatedAt: Date.now(),
          });
        }
      }
    }

    if (fetchedDetails.length > 0) {
      const summaries: FundSummaryItem[] = fetchedDetails
        .map((item) => ({
          id: item.id,
          schemeCode: item.schemeCode,
          schemeName: item.schemeName,
          amcName: item.amcName,
          category: item.category,
          subCategory: item.subCategory,
          metrics: item.metrics,
        }))
        .sort((a, b) => a.schemeName.localeCompare(b.schemeName));
      const asOf = getLatestAsOf(summaries);

      fundsCache.list = {
        funds: summaries,
        asOf,
        updatedAt: Date.now(),
      };

      return {
        funds: summaries,
        asOf,
        stale: false,
        source: "live",
      };
    }
  } catch (err) {
    console.error("[FundsService] Live MFapi.in fetch failed:", err);
  }

  if (fundsCache.list && fundsCache.list.funds.length > 0) {
    return {
      funds: fundsCache.list.funds,
      asOf: fundsCache.list.asOf,
      stale: true,
      source: "cache-fallback",
    };
  }

  try {
    const dbFunds = await prisma.fund.findMany({
      where: { isActive: true },
      include: { metrics: true },
      orderBy: { schemeName: "asc" },
    });

    const mapped: FundSummaryItem[] = dbFunds.map((f) => ({
      id: f.id,
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      amcName: f.amcName,
      category: f.category,
      subCategory: f.subCategory,
      metrics: f.metrics
        ? {
            navLatest: f.metrics.navLatest ? f.metrics.navLatest.toString() : null,
            navLatestDate: f.metrics.navLatestDate
              ? f.metrics.navLatestDate.toISOString()
              : null,
            lastCalculated: f.metrics.lastCalculated.toISOString(),
            return1M: f.metrics.return1M,
            return3M: f.metrics.return3M,
            return6M: f.metrics.return6M,
            return1Y: f.metrics.return1Y,
            return3Y: f.metrics.return3Y,
            return5Y: f.metrics.return5Y,
            return10Y: f.metrics.return10Y,
            returnSinceInception: f.metrics.returnSinceInception,
            volatility: f.metrics.volatility,
            beta: f.metrics.beta,
            sharpeRatio: f.metrics.sharpeRatio,
            sortinoRatio: f.metrics.sortinoRatio,
            treynorRatio: f.metrics.treynorRatio,
            jensensAlpha: f.metrics.jensensAlpha,
            informationRatio: f.metrics.informationRatio,
            upsideCaptureRatio: f.metrics.upsideCaptureRatio,
            downsideCaptureRatio: f.metrics.downsideCaptureRatio,
          }
        : null,
    }));

    return {
      funds: mapped,
      asOf: getLatestAsOf(mapped),
      stale: mapped.length > 0,
      source: "database",
    };
  } catch (dbErr) {
    console.error("[FundsService] Database fallback failed:", dbErr);
    return {
      funds: [],
      asOf: null,
      stale: true,
      source: "database",
    };
  }
}

export async function getFundDetail(
  schemeCode: string,
  forceRefresh = false
): Promise<FundDetailResponse> {
  const cached = fundsCache.details.get(schemeCode);
  if (!forceRefresh && cached && Date.now() - cached.updatedAt < CACHE_TTL_MS) {
    return {
      fund: cached.fund,
      asOf: cached.asOf,
      stale: false,
      source: "live",
    };
  }

  try {
    const liveFund = await fetchSchemeFromMfApi(schemeCode, 1, forceRefresh);
    if (liveFund) {
      const asOf = liveFund.metrics?.navLatestDate ?? liveFund.metrics?.lastCalculated ?? null;
      fundsCache.details.set(schemeCode, {
        fund: liveFund,
        asOf,
        updatedAt: Date.now(),
      });
      return {
        fund: liveFund,
        asOf,
        stale: false,
        source: "live",
      };
    }
  } catch (err) {
    console.error(`[FundsService] Live detail fetch failed for ${schemeCode}:`, err);
  }

  if (cached) {
    return {
      fund: cached.fund,
      asOf: cached.asOf,
      stale: true,
      source: "cache-fallback",
    };
  }

  try {
    const dbFund = await prisma.fund.findUnique({
      where: { schemeCode },
      include: {
        metrics: true,
        navs: { orderBy: { date: "asc" } },
      },
    });

    if (!dbFund) {
      return { fund: null, asOf: null, stale: false, source: "database" };
    }

    const asOf =
      dbFund.metrics?.navLatestDate?.toISOString() ??
      dbFund.metrics?.lastCalculated.toISOString() ??
      null;

    return {
      fund: {
        id: dbFund.id,
        schemeCode: dbFund.schemeCode,
        schemeName: dbFund.schemeName,
        amcName: dbFund.amcName,
        category: dbFund.category,
        subCategory: dbFund.subCategory,
        metrics: dbFund.metrics
          ? {
              navLatest: dbFund.metrics.navLatest ? dbFund.metrics.navLatest.toString() : null,
              navLatestDate: dbFund.metrics.navLatestDate
                ? dbFund.metrics.navLatestDate.toISOString()
                : null,
              lastCalculated: dbFund.metrics.lastCalculated.toISOString(),
              return1M: dbFund.metrics.return1M,
              return3M: dbFund.metrics.return3M,
              return6M: dbFund.metrics.return6M,
              return1Y: dbFund.metrics.return1Y,
              return3Y: dbFund.metrics.return3Y,
              return5Y: dbFund.metrics.return5Y,
              return10Y: dbFund.metrics.return10Y,
              returnSinceInception: dbFund.metrics.returnSinceInception,
              volatility: dbFund.metrics.volatility,
              beta: dbFund.metrics.beta,
              sharpeRatio: dbFund.metrics.sharpeRatio,
              sortinoRatio: dbFund.metrics.sortinoRatio,
              treynorRatio: dbFund.metrics.treynorRatio,
              jensensAlpha: dbFund.metrics.jensensAlpha,
              informationRatio: dbFund.metrics.informationRatio,
              upsideCaptureRatio: dbFund.metrics.upsideCaptureRatio,
              downsideCaptureRatio: dbFund.metrics.downsideCaptureRatio,
            }
          : null,
        navs: dbFund.navs.map((n) => ({
          date: n.date.toISOString(),
          nav: parseFloat(n.nav.toString()),
        })),
      },
      asOf,
      stale: true,
      source: "database",
    };
  } catch (dbErr) {
    console.error(`[FundsService] DB detail fallback failed for ${schemeCode}:`, dbErr);
    return { fund: null, asOf: null, stale: true, source: "database" };
  }
}
