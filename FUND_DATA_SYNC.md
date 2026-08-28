# Fund Data Sync - Cron Job Setup

This document explains how to schedule the fund data synchronization jobs on the GoDaddy VPS using cron.

## Overview

The fund intelligence platform requires daily data synchronization to:
1. Fetch latest NAV data from MFapi.in
2. Update benchmark index data
3. Recalculate all fund metrics

## Scripts

- `scripts/syncFunds.ts` - Fetches fund list and NAV history from MFapi.in
- `scripts/syncBenchmark.ts` - Syncs benchmark index data from CSV
- `scripts/recalculateMetrics.ts` - Recalculates all fund metrics

## Cron Job Setup

### Step 1: Edit crontab

SSH into your VPS and run:
```bash
crontab -e
```

### Step 2: Add the cron job

Add the following line to run the sync daily at 9 PM IST (after AMFI's daily NAV publication):

```bash
0 21 * * * cd /path/to/klarityedge && npx tsx scripts/syncFunds.ts && npx tsx scripts/syncBenchmark.ts && npx tsx scripts/recalculateMetrics.ts >> /var/log/klarity-fund-sync.log 2>&1
```

Replace `/path/to/klarityedge` with your actual project directory path.

### Step 3: Verify the cron job

List your cron jobs to verify:
```bash
crontab -l
```

### Step 4: Check logs

Monitor the sync logs:
```bash
tail -f /var/log/klarity-fund-sync.log
```

## Manual Execution

To run the sync manually (for testing or immediate updates):

```bash
cd /path/to/klarityedge
npx tsx scripts/syncFunds.ts
npx tsx scripts/syncBenchmark.ts
npx tsx scripts/recalculateMetrics.ts
```

## Important Notes

- **Timing**: AMFI typically publishes NAV data by 9 PM IST. The cron job is scheduled for 9 PM to capture the latest data.
- **Rate Limiting**: The sync script includes rate limiting (200ms delay between requests) to avoid overwhelming the MFapi.in API.
- **Error Handling**: Failed requests are logged but don't stop the entire sync process.
- **Curated Funds**: Only funds listed in `CURATED_SCHEME_CODES` in `scripts/syncFunds.ts` will have full NAV history synced. This keeps the sync efficient.
- **Benchmark Data**: The benchmark data uses a CSV file (`data/nifty50_benchmark.csv`) as a fallback. Update this file monthly if a better API source is not found.

## Updating the Curated Fund List

To add more funds to the curated list:

1. Edit `scripts/syncFunds.ts`
2. Add scheme codes to the `CURATED_SCHEME_CODES` array
3. Update `data/fundCategories.json` with category mappings for the new funds
4. Run the sync manually to fetch historical data

## Troubleshooting

If the cron job fails:

1. Check the logs: `tail -f /var/log/klarity-fund-sync.log`
2. Verify Node.js and npm are installed: `node --version && npm --version`
3. Test the scripts manually to identify the issue
4. Ensure the database connection is working
5. Check that MFapi.in API is accessible

## Benchmark Data Limitation

Currently, benchmark index data (Nifty 50) is loaded from a manually maintained CSV file. This is a limitation due to the lack of a reliable free API for historical index data. 

**To update the benchmark data:**
1. Download latest Nifty 50 historical data from NSE or another reliable source
2. Update `data/nifty50_benchmark.csv` with the new data
3. Run `npx tsx scripts/syncBenchmark.ts`

This should be done monthly to keep the benchmark data reasonably current.
