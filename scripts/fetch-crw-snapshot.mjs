// Fetch the NOAA Coral Reef Watch (CRW) 5-km daily heat-stress snapshot used by
// the "Real-data heat-stress" section of /simulation.
//
// Usage:
//   node scripts/fetch-crw-snapshot.mjs
//   node scripts/fetch-crw-snapshot.mjs --cache-dir /tmp   # reuse local CSVs
//
// The ERDDAP time axis indices below correspond to the 84 available daily
// timesteps from 2026-09-28 to 2026-12-25 (the time axis itself has 5 missing
// days within that span). The NOAA dataset appends new days, so these fixed
// indices keep the committed snapshot reproducible after later updates.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ERDDAP = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/NOAA_DHW.csv';
const TIME_INDEX = '15149:1:15232';
const ACCESS_DATE = process.env.CRW_ACCESS_DATE || '2026-12-27';

const REGIONS = [
  {
    id: 'gbr-cairns',
    cacheKey: 'gbr',
    name: '大堡礁 · 凱恩斯外海',
    shortName: '大堡礁',
    englishName: 'Great Barrier Reef · Cairns',
    ocean: '太平洋',
    bounds: { south: -17.2, north: -15.5, west: 145.5, east: 147.0 },
  },
  {
    id: 'belize-barrier-reef',
    cacheKey: 'belize',
    name: '貝里斯堡礁 · 加勒比海',
    shortName: '貝里斯堡礁',
    englishName: 'Belize Barrier Reef',
    ocean: '大西洋',
    bounds: { south: 16.2, north: 17.8, west: -88.4, east: -87.4 },
  },
];

export const CRW_BAA_LEVELS = [
  {
    code: 0,
    key: 'no-stress',
    labelEn: 'No Stress',
    labelZh: '無壓力',
    description: '未達珊瑚白化熱壓力門檻。',
  },
  {
    code: 1,
    key: 'watch',
    labelEn: 'Bleaching Watch',
    labelZh: '白化觀察',
    description: '已有熱壓力訊號，仍低於白化警告門檻。',
  },
  {
    code: 2,
    key: 'warning',
    labelEn: 'Bleaching Warning',
    labelZh: '白化警告',
    description: '熱壓力累積到 CRW 的白化警告級別。',
  },
  {
    code: 3,
    key: 'alert-level-1',
    labelEn: 'Bleaching Alert Level 1',
    labelZh: '白化警戒第一級',
    description: 'CRW 白化警戒第一級，可能出現白化。',
  },
  {
    code: 4,
    key: 'alert-level-2',
    labelEn: 'Bleaching Alert Level 2',
    labelZh: '白化警戒第二級',
    description: 'CRW 白化警戒第二級，嚴重熱壓力。',
  },
];

const SOURCE = {
  name: 'NOAA Coral Reef Watch Operational Daily Near-Real-Time Global 5-km Satellite Coral Bleaching Monitoring Products',
  shortName: 'NOAA Coral Reef Watch',
  version: 'v3.1',
  provider: 'NOAA Coral Reef Watch (NOAA/NESDIS)',
  productUrl: 'https://coralreefwatch.noaa.gov/product/5km/index.php',
  datasetUrl: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/NOAA_DHW.html',
  infoUrl: 'https://coastwatch.pfeg.noaa.gov/erddap/info/NOAA_DHW/index.html',
  accessDate: ACCESS_DATE,
  resolution: '0.05°（約 5 km）',
  cadence: '每日',
  note: 'ERDDAP NOAA_DHW 資料集；以 NOAA CRW 5 km 珊瑚白化熱壓力產品為來源。',
};

const args = process.argv.slice(2);
const cacheDirIndex = args.indexOf('--cache-dir');
const cacheDir = cacheDirIndex >= 0 ? args[cacheDirIndex + 1] : null;

const round2 = (value) => Math.round(value * 100) / 100;
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

const csvUrl = (variable, bounds) => {
  const lat = `(${bounds.south}):1:(${bounds.north})`;
  const lon = `(${bounds.west}):1:(${bounds.east})`;
  return `${ERDDAP}?${variable}%5B${TIME_INDEX}%5D%5B${lat}%5D%5B${lon}%5D`;
};

const fetchCsv = async (variable, region) => {
  if (cacheDir) {
    const cached = path.join(cacheDir, `crw-${region.cacheKey}-${variable}-84.csv`);
    if (fs.existsSync(cached)) return fs.readFileSync(cached, 'utf8');
    throw new Error(`Missing cached CSV: ${cached}`);
  }
  const url = csvUrl(variable, region.bounds);
  console.log(`Fetching ${region.cacheKey} ${variable}…`);
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'OceanLens CRW snapshot builder (editorial prototype)' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (text.trim().startsWith('Error')) throw new Error(text.slice(0, 300));
      return text;
    } catch (error) {
      console.warn(`  attempt ${attempt} failed: ${error.message}`);
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
    }
  }
  throw new Error('unreachable');
};

const parseCsv = (text) => {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  if (lines.length < 3 || lines[0].startsWith('Error')) {
    throw new Error(`Unexpected ERDDAP response: ${lines.slice(0, 3).join(' ')}`);
  }
  const rows = [];
  const gridKeys = new Set();
  for (const line of lines.slice(2)) {
    if (!line.trim()) continue;
    const [time, latitude, longitude, raw] = line.split(',');
    const value = Number(raw);
    gridKeys.add(`${latitude},${longitude}`);
    // Keep NaN/land cells out of aggregates, but count them via gridKeys so
    // "valid cells / total cells" is meaningful.
    if (!Number.isFinite(value)) continue;
    rows.push({ date: time.slice(0, 10), latitude, longitude, value });
  }
  return { rows, gridKeys };
};

const aggregateRegion = async (region) => {
  const [dhwText, sstText, baaText] = await Promise.all([
    fetchCsv('CRW_DHW', region),
    fetchCsv('CRW_SSTANOMALY', region),
    fetchCsv('CRW_BAA', region),
  ]);
  const dhwCsv = parseCsv(dhwText);
  const sstCsv = parseCsv(sstText);
  const baaCsv = parseCsv(baaText);
  const dhwRows = dhwCsv.rows;
  const sstRows = sstCsv.rows;
  const baaRows = baaCsv.rows;

  const group = (rows, mapper) => {
    const byDate = new Map();
    for (const row of rows) {
      if (!byDate.has(row.date)) byDate.set(row.date, []);
      byDate.get(row.date).push(mapper(row));
    }
    return byDate;
  };

  const dhwByDate = group(dhwRows, (row) => row.value);
  const sstByDate = group(sstRows, (row) => row.value);
  const baaByDate = group(baaRows, (row) => Math.round(row.value));

  const dates = [...dhwByDate.keys()].sort();
  if (dates.length !== 84) throw new Error(`${region.id}: expected 84 days, got ${dates.length}`);
  for (const date of dates) {
    if (!sstByDate.has(date) || !baaByDate.has(date)) {
      throw new Error(`${region.id}: missing variable for ${date}`);
    }
  }

  // The full 5-km grid includes land/no-data cells that are excluded from the
  // numeric aggregates; use the CSV grid keys for the total cell count.
  const latestGridKeys = baaCsv.gridKeys;

  const history = dates.map((date) => {
    const dhw = dhwByDate.get(date);
    const sst = sstByDate.get(date);
    const baa = baaByDate.get(date);
    const counts = [0, 0, 0, 0, 0];
    for (const code of baa) {
      if (code >= 0 && code <= 4) counts[code] += 1;
    }
    const totalBaa = counts.reduce((sum, value) => sum + value, 0);
    return {
      date,
      meanDhw: round2(mean(dhw)),
      maxDhw: round2(Math.max(...dhw)),
      meanSstAnomaly: round2(mean(sst)),
      maxSstAnomaly: round2(Math.max(...sst)),
      baaCounts: counts,
      baaMax: counts.reduce((maxCode, count, index) => (count > 0 ? index : maxCode), 0),
      baaWatchPct: round2(((totalBaa - counts[0]) / totalBaa) * 100),
      baaWarningPct: round2(((totalBaa - counts[0] - counts[1]) / totalBaa) * 100),
      baaAlertPct: round2(((totalBaa - counts[0] - counts[1] - counts[2]) / totalBaa) * 100),
    };
  });

  const latestRaw = history[history.length - 1];
  const latestBaaCounts = latestRaw.baaCounts;
  const validCells = latestBaaCounts.reduce((sum, value) => sum + value, 0);
  const totalCells = latestGridKeys.size;
  const latest = {
    date: latestRaw.date,
    validCells,
    totalCells,
    meanDhw: latestRaw.meanDhw,
    maxDhw: latestRaw.maxDhw,
    meanSstAnomaly: latestRaw.meanSstAnomaly,
    maxSstAnomaly: latestRaw.maxSstAnomaly,
    baaCounts: latestBaaCounts,
    baaMax: latestRaw.baaMax,
  };

  // Calendar coverage: distinguish 84 available timesteps from the 89-day span.
  const start = new Date(`${dates[0]}T00:00:00Z`);
  const end = new Date(`${dates[dates.length - 1]}T00:00:00Z`);
  const spanDays = Math.round((end - start) / 86_400_000) + 1;
  const missingDates = [];
  for (let cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const iso = cursor.toISOString().slice(0, 10);
    if (!dates.includes(iso)) missingDates.push(iso);
  }

  const peakMeanDhw = history.reduce((best, point) =>
    point.meanDhw > best.meanDhw ? point : best,
  );
  const peakMeanSstAnomaly = history.reduce((best, point) =>
    point.meanSstAnomaly > best.meanSstAnomaly ? point : best,
  );

  return {
    ...region,
    latest,
    history,
    summary: {
      recordedDays: history.length,
      spanDays,
      missingDates,
      peakMeanDhw: { date: peakMeanDhw.date, value: peakMeanDhw.meanDhw },
      peakMeanSstAnomaly: { date: peakMeanSstAnomaly.date, value: peakMeanSstAnomaly.meanSstAnomaly },
      warningDays: history.filter((point) => point.baaMax >= 2).length,
      alertDays: history.filter((point) => point.baaMax >= 3).length,
    },
  };
};

const regions = [];
for (const region of REGIONS) {
  console.log(`Aggregating ${region.id}…`);
  regions.push(await aggregateRegion(region));
}

const timeRange = {
  start: regions[0].history[0].date,
  end: regions[0].latest.date,
  recordedDays: regions[0].summary.recordedDays,
  spanDays: regions[0].summary.spanDays,
  missingDates: regions[0].summary.missingDates,
};

const snapshot = {
  source: SOURCE,
  timeRange,
  baaLevels: CRW_BAA_LEVELS,
  regions,
};

const output = `// Generated by scripts/fetch-crw-snapshot.mjs on ${ACCESS_DATE}.
// NOAA Coral Reef Watch 5-km (v3.1) daily heat-stress snapshot; region stats
// are aggregated from the ERDDAP NOAA_DHW grids. Do not edit by hand — rerun
// the script (or see docs/REAL_DATA_SIMULATION.md) to refresh.
export const CRW_SNAPSHOT = ${JSON.stringify(snapshot, null, 2)};

export const CRW_REGIONS = CRW_SNAPSHOT.regions;
export const CRW_BAA_LEVELS = CRW_SNAPSHOT.baaLevels;
export const getCrwRegion = (regionId) =>
  CRW_REGIONS.find((region) => region.id === regionId) ?? CRW_REGIONS[0];
`;

fs.writeFileSync(path.join(REPO, 'src/data/simulationRealData.js'), output, 'utf8');
console.log(
  `Wrote src/data/simulationRealData.js — ${regions.length} regions, ${regions[0].history.length} days, snapshot ${timeRange.end}.`,
);
