import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';

const prisma = new PrismaClient();

interface BenchmarkRow {
  date: string;
  nav: string;
}

async function syncBenchmarkFromCSV() {
  console.log('Syncing benchmark data from CSV...');
  
  const csvFilePath = path.join(__dirname, '../data/nifty50_benchmark.csv');
  
  if (!fs.existsSync(csvFilePath)) {
    console.error('Benchmark CSV file not found:', csvFilePath);
    throw new Error('Benchmark CSV file not found');
  }

  const benchmarkName = 'Nifty 50';
  let upserted = 0;
  let skipped = 0;

  return new Promise<void>((resolve, reject) => {
    const results: BenchmarkRow[] = [];
    
    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (row: BenchmarkRow) => {
        results.push(row);
      })
      .on('end', async () => {
        try {
          for (const row of results) {
            const date = new Date(row.date);
            // Normalize date to midnight to avoid timezone issues
            date.setHours(0, 0, 0, 0);
            const navValue = parseFloat(row.nav);

            if (isNaN(navValue) || isNaN(date.getTime())) {
              skipped++;
              continue;
            }

            try {
              await prisma.benchmarkNav.upsert({
                where: {
                  name_date: {
                    name: benchmarkName,
                    date,
                  },
                },
                update: { nav: navValue },
                create: {
                  name: benchmarkName,
                  date,
                  nav: navValue,
                },
              });

              upserted++;
              
              if (upserted % 10 === 0) {
                console.log(`Upserted ${upserted} benchmark NAVs...`);
              }
            } catch (error: any) {
              // Ignore unique constraint violations (already exists)
              if (error.code !== 'P2002') {
                throw error;
              }
            }
          }
          
          console.log(`Benchmark sync complete: ${upserted} upserted, ${skipped} skipped`);
          resolve();
        } catch (error) {
          reject(error);
        }
      })
      .on('error', (error) => {
        console.error('Error reading CSV:', error);
        reject(error);
      });
  });
}

async function main() {
  try {
    console.log('Starting benchmark data sync...');
    console.log('================================');
    
    await syncBenchmarkFromCSV();
    console.log('================================');
    
    console.log('Benchmark data sync completed successfully');
  } catch (error) {
    console.error('Benchmark data sync failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
