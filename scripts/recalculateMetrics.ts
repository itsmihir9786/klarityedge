import { PrismaClient } from '@prisma/client';
import { calculateAllMetrics, NavDataPoint } from '../utils/fundMetrics';

const prisma = new PrismaClient();

async function recalculateFundMetrics() {
  console.log('Recalculating fund metrics...');
  
  const funds = await prisma.fund.findMany({
    where: { isActive: true },
    include: {
      navs: {
        orderBy: { date: 'asc' },
      },
    },
  });

  console.log(`Processing ${funds.length} funds...`);

  // Fetch benchmark data (Nifty 50)
  const benchmarkNavs = await prisma.benchmarkNav.findMany({
    where: { name: 'Nifty 50' },
    orderBy: { date: 'asc' },
  });

  const benchmarkData: NavDataPoint[] = benchmarkNavs.map(nav => ({
    date: nav.date,
    nav: parseFloat(nav.nav.toString()),
  }));

  let successCount = 0;
  let failCount = 0;

  for (const fund of funds) {
    try {
      if (fund.navs.length < 2) {
        console.log(`Skipping ${fund.schemeCode} - insufficient NAV data`);
        failCount++;
        continue;
      }

      const fundNavData: NavDataPoint[] = fund.navs.map(nav => ({
        date: nav.date,
        nav: parseFloat(nav.nav.toString()),
      }));

      const metrics = calculateAllMetrics(fundNavData, benchmarkData);

      await prisma.fundMetrics.upsert({
        where: { fundId: fund.id },
        update: {
          ...metrics,
          lastCalculated: new Date(),
          navLatest: metrics.navLatest ? metrics.navLatest.toString() : null,
        },
        create: {
          fundId: fund.id,
          ...metrics,
          navLatest: metrics.navLatest ? metrics.navLatest.toString() : null,
        },
      });

      successCount++;
      
      if (successCount % 10 === 0) {
        console.log(`Processed ${successCount} funds...`);
      }
    } catch (error) {
      console.error(`Failed to calculate metrics for ${fund.schemeCode}:`, error);
      failCount++;
    }
  }

  console.log(`Metrics recalculation complete: ${successCount} succeeded, ${failCount} failed`);
}

async function main() {
  try {
    console.log('Starting fund metrics recalculation...');
    console.log('================================');
    
    await recalculateFundMetrics();
    console.log('================================');
    
    console.log('Fund metrics recalculation completed successfully');
  } catch (error) {
    console.error('Fund metrics recalculation failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
