import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Curated list of scheme codes to fetch full NAV history for
// Popular Indian mutual funds (scheme codes from MFapi.in)
const CURATED_SCHEME_CODES = [
  // Large Cap
  '120503', // HDFC Large Cap Fund
  '122639', // ICICI Pru Bluechip Fund
  '118989', // SBI Large Cap Fund
  '120505', // Axis Bluechip Fund
  '122632', // Mirae Asset Large Cap Fund
  '120509', // Kotak Bluechip Fund
  '120501', // UTI Nifty 50 Index Fund
  '119551', // SBI Nifty 50 Index Fund
  '120502', // HDFC Nifty 50 Index Fund
  '122645', // ICICI Pru Nifty 50 Index Fund
  '120510', // Axis Nifty 50 Index Fund
  // Mid Cap
  '120506', // HDFC Mid-Cap Opportunities
  '122640', // ICICI Pru Midcap Fund
  '118990', // SBI Mid Cap Fund
  '120507', // Axis Midcap Fund
  '122633', // Kotak Emerging Equity
  // Small Cap
  '120508', // HDFC Small Cap Fund
  '122641', // ICICI Pru Smallcap Fund
  '118991', // SBI Small Cap Fund
  // Flexi Cap
  '120504', // HDFC Flexi Cap Fund
  '122642', // ICICI Pru Flexicap Fund
  '118992', // SBI Flexi Cap Fund
  // ELSS
  '120511', // HDFC Tax Saver Fund
  '122643', // ICICI Pru Long Term Equity
  '118993', // SBI Long Term Equity Fund
];

// Load category mappings
const categoryMappings = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/fundCategories.json'), 'utf-8')
).mappings;

// Rate limiting configuration
const REQUEST_DELAY_MS = 200; // 200ms between requests
const MAX_RETRIES = 3;

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, retries = MAX_RETRIES): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Request failed (attempt ${i + 1}/${retries}):`, error);
      if (i === retries - 1) throw error;
      await delay(1000 * (i + 1)); // Exponential backoff
    }
  }
  throw new Error('Max retries exceeded');
}

function parseAMCName(schemeName: string): string {
  // Extract AMC name from scheme name
  // Common patterns: "HDFC Large Cap Fund", "ICICI Pru Bluechip Fund", etc.
  const parts = schemeName.split(' ');
  if (parts.length >= 2) {
    return parts.slice(0, 2).join(' ');
  }
  return 'Unknown AMC';
}

function getCategoryFromMapping(schemeCode: string): { category: string; subCategory: string } | null {
  return categoryMappings[schemeCode] || null;
}

function inferCategoryFromName(schemeName: string): { category: string; subCategory: string; isHeuristic: boolean } {
  const lowerName = schemeName.toLowerCase();

  // Heuristic categorization (fallback, marked as unverified)
  if (lowerName.includes('elss') || lowerName.includes('tax saving')) {
    return { category: 'ELSS', subCategory: 'ELSS (Tax Saving)', isHeuristic: true };
  }
  if (lowerName.includes('large cap') || lowerName.includes('largecap')) {
    return { category: 'LargeCap', subCategory: 'Large Cap', isHeuristic: true };
  }
  if (lowerName.includes('mid cap') || lowerName.includes('midcap')) {
    return { category: 'MidCap', subCategory: 'Mid Cap', isHeuristic: true };
  }
  if (lowerName.includes('small cap') || lowerName.includes('smallcap')) {
    return { category: 'SmallCap', subCategory: 'Small Cap', isHeuristic: true };
  }
  if (lowerName.includes('multi cap') || lowerName.includes('multicap')) {
    return { category: 'MultiCap', subCategory: 'Multi Cap', isHeuristic: true };
  }
  if (lowerName.includes('flexi cap') || lowerName.includes('flexicap')) {
    return { category: 'FlexiCap', subCategory: 'Flexi Cap', isHeuristic: true };
  }
  if (lowerName.includes('debt') || lowerName.includes('bond') || lowerName.includes('gilt')) {
    return { category: 'Debt', subCategory: 'Debt Fund', isHeuristic: true };
  }
  if (lowerName.includes('hybrid') || lowerName.includes('balanced')) {
    return { category: 'Hybrid', subCategory: 'Hybrid Fund', isHeuristic: true };
  }
  if (lowerName.includes('index') || lowerName.includes('nifty') || lowerName.includes('sensex')) {
    return { category: 'Index', subCategory: 'Index Fund', isHeuristic: true };
  }

  return { category: 'Other', subCategory: 'Other', isHeuristic: true };
}

async function syncFundList() {
  console.log('Fetching fund list from MFapi.in...');

  try {
    const data = await fetchWithRetry('https://api.mfapi.in/mf');

    if (!Array.isArray(data)) {
      throw new Error('Invalid response format from MFapi.in');
    }

    console.log(`Processing ${data.length} schemes...`);

    let upserted = 0;
    let skipped = 0;

    // For initial sync, process first 100 funds to get some data
    // Remove this limit after confirming the sync works
    const fundsToProcess = data.slice(0, 100);

    for (const scheme of fundsToProcess) {
      const schemeCode = String(scheme.schemeCode);
      const schemeName = scheme.schemeName;

      const amcName = parseAMCName(schemeName);
      const categoryMapping = getCategoryFromMapping(schemeCode);

      let category, subCategory;
      if (categoryMapping) {
        category = categoryMapping.category;
        subCategory = categoryMapping.subCategory;
      } else {
        const heuristic = inferCategoryFromName(schemeName);
        category = heuristic.category;
        subCategory = heuristic.subCategory + (heuristic.isHeuristic ? ' (Unverified)' : '');
      }

      await prisma.fund.upsert({
        where: { schemeCode },
        update: {
          schemeName,
          amcName,
          category: category as any,
          subCategory,
          isActive: true,
        },
        create: {
          schemeCode,
          schemeName,
          amcName,
          category: category as any,
          subCategory,
          isActive: true,
        },
      });

      upserted++;

      if (upserted % 10 === 0) {
        console.log(`Upserted ${upserted} schemes...`);
      }
    }

    console.log(`Fund list sync complete: ${upserted} upserted, ${skipped} skipped`);
  } catch (error) {
    console.error('Error syncing fund list:', error);
    throw error;
  }
}

async function syncNAVHistory() {
  console.log('Fetching NAV history for active funds...');

  const funds = await prisma.fund.findMany({
    where: {
      isActive: true,
    },
    take: 200, // Increased to 200 for more comprehensive data
  });

  console.log(`Processing ${funds.length} funds for NAV history...`);

  let successCount = 0;
  let failCount = 0;

  for (const fund of funds) {
    try {
      const url = `https://api.mfapi.in/mf/${fund.schemeCode}`;
      const data = await fetchWithRetry(url);

      if (!data || !data.data || !Array.isArray(data.data)) {
        console.error(`Invalid NAV data for ${fund.schemeCode}`);
        failCount++;
        continue;
      }

      const navData = data.data;
      let navUpserted = 0;

      for (const nav of navData) {
        const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(nav.date).trim());
        const date = match
          ? new Date(Date.UTC(Number(match[3]), Number(match[2]) - 1, Number(match[1])))
          : new Date(nav.date);
        const navValue = parseFloat(nav.nav);

        if (isNaN(navValue) || isNaN(date.getTime())) {
          continue;
        }

        try {
          await prisma.fundNav.upsert({
            where: {
              fundId_date: {
                fundId: fund.id,
                date,
              },
            },
            update: { nav: navValue },
            create: {
              fundId: fund.id,
              date,
              nav: navValue,
            },
          });

          navUpserted++;
        } catch (error: any) {
          // Ignore unique constraint violations (already exists)
          if (error.code !== 'P2002') {
            throw error;
          }
        }
      }

      console.log(`Upserted ${navUpserted} NAVs for ${fund.schemeCode} (${fund.schemeName.substring(0, 50)}...)`);
      successCount++;

      // Rate limiting
      await delay(REQUEST_DELAY_MS);
    } catch (error) {
      console.error(`Failed to sync NAV for ${fund.schemeCode}:`, error);
      failCount++;
    }
  }

  console.log(`NAV sync complete: ${successCount} succeeded, ${failCount} failed`);
}

async function main() {
  try {
    console.log('Starting fund data sync...');
    console.log('================================');

    await syncFundList();
    console.log('--------------------------------');
    await syncNAVHistory();
    console.log('================================');

    console.log('Fund data sync completed successfully');
  } catch (error) {
    console.error('Fund data sync failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
