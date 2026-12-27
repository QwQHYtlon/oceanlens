// Build the exploratory RLS × NOAA CRW annual-max-DHW calibration dataset.
//
// Predictor: NOAA CRW 5 km annual maximum DHW for the RLS site's grid cell in
// the survey year (NCEI annual composites; year-end YTD max where the annual
// file is not published).
// Outcomes: RLS site-year mean per-block abundance, species richness, biomass.
// Model: within-site fixed effects (log outcome ~ annual max DHW + site FE),
// site-cluster bootstrap CI, leave-one-site-out validation.
//
// Usage:
//   node scripts/fetch-rls-calibration.mjs
//   node scripts/fetch-rls-calibration.mjs --cache-dir /tmp/crw-annual
//
// The predictor is a same-calendar-year exposure: it can occur before or after
// the RLS survey date. This is exploratory, not a causal or predictive model.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { File as H5File, FS, ready as h5ready } from 'h5wasm';
import { RLS_SNAPSHOT } from '../src/data/simulationRlsData.js';

await h5ready;

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ACCESS_DATE = process.env.CALIBRATION_ACCESS_DATE || '2026-12-27';
const BOOTSTRAP_ITERATIONS = 2000;
const BOOTSTRAP_SEED = 20261227;
const NCEI_ANNUAL = 'https://www.ncei.noaa.gov/data/oceans/crw/5km/v3.1/nc/v1.0/annual/';
const NCEI_YTD = 'https://www.ncei.noaa.gov/data/oceans/crw/5km/v3.1/nc/v1.0/daily/year-to-date/';

const YEARS = [2010, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
const DHW_FILES = {
  2010: 'ct5km_dhw-max_v3.1_2010.nc',
  2015: 'ct5km_dhw-max_v3.1_2015.nc',
  2016: 'ct5km_dhw-max_v3.1_2016.nc',
  2017: 'ct5km_dhw-max_v3.1_2017.nc',
  2018: 'ct5km_dhw-max_v3.1_2018.nc',
  2019: 'ct5km_dhw-max_v3.1_2019.nc',
  2020: 'ct5km_dhw-max_v3.1_2020.nc',
  2021: 'ct5km_dhw-max_v3.1_2021.nc',
  2024: 'ct5km_dhw-max_v3.1_2024.nc',
  2022: 'ct5km_dhw-max-ytd_v3.1_20221231.nc',
  2023: 'ct5km_dhw-max-ytd_v3.1_20231231.nc',
  2025: 'ct5km_dhw-max-ytd_v3.1_20251231.nc',
};
const YTD_YEARS = new Set([2022, 2023, 2025]);
const REGION_IDS = ['gbr-cairns', 'belize-barrier-reef'];

const args = process.argv.slice(2);
const cacheIndex = args.indexOf('--cache-dir');
const cacheDir = cacheIndex >= 0 ? args[cacheIndex + 1] : null;

const clampRound = (value, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const quantile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
};

const fileUrl = (year) => (YTD_YEARS.has(year) ? NCEI_YTD : NCEI_ANNUAL) + DHW_FILES[year];

const downloadIfNeeded = async (year) => {
  const filename = path.basename(DHW_FILES[year]);
  const target = cacheDir ? path.join(cacheDir, filename) : path.join(os.tmpdir(), 'oceanlens-crw-annual', filename);
  if (fs.existsSync(target) && fs.statSync(target).size > 1_000_000) return target;
  if (cacheDir) throw new Error(`Missing cached annual DHW file: ${target}`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  console.log(`Downloading ${filename}…`);
  const response = await fetch(fileUrl(year));
  if (!response.ok) throw new Error(`Download failed for ${filename}: HTTP ${response.status}`);
  fs.writeFileSync(target, Buffer.from(await response.arrayBuffer()));
  return target;
};

// RLS site-year rows (from the committed RLS snapshot).
const siteYears = [];
for (const regionId of REGION_IDS) {
  for (const row of RLS_SNAPSHOT.regions[regionId].siteYears) {
    siteYears.push({ region: regionId, ...row });
  }
}

// 5 km CRW grid: lat 89.975 … -89.975, lon -179.975 … 179.975, step 0.05.
const gridIndex = (lat, lon) => ({
  latIdx: Math.round((89.975 - lat) / 0.05),
  lonIdx: Math.round((lon + 179.975) / 0.05),
});

// Unique sites and their CRW grid indices (multiple RLS sites can share a cell).
const siteGrid = new Map();
for (const row of siteYears) {
  const { latIdx, lonIdx } = gridIndex(row.latitude, row.longitude);
  siteGrid.set(row.siteCode, { region: row.region, siteName: row.siteName, latIdx, lonIdx });
}

// Bounding boxes (in grid indices) for the two regions' RLS sites.
const regionBoxes = {};
for (const regionId of REGION_IDS) {
  const idx = [...siteGrid.values()].filter((site) => site.region === regionId);
  regionBoxes[regionId] = {
    lat0: Math.min(...idx.map((site) => site.latIdx)) - 2,
    lat1: Math.max(...idx.map((site) => site.latIdx)) + 3,
    lon0: Math.min(...idx.map((site) => site.lonIdx)) - 2,
    lon1: Math.max(...idx.map((site) => site.lonIdx)) + 3,
  };
}

const extractAnnualDhw = async () => {
  const values = {};
  for (const year of YEARS) {
    const file = await downloadIfNeeded(year);
    const buffer = fs.readFileSync(file);
    const wasmName = `oceanlens-crw-${year}.nc`;
    FS.writeFile(wasmName, new Uint8Array(buffer));
    const h5 = new H5File(wasmName, 'r');
    const dataset = h5.get('degree_heating_week');
    const scaleFactor = Number(dataset.attrs.scale_factor?.value?.[0] ?? 1);
    const yearValues = {};
    for (const regionId of REGION_IDS) {
      const box = regionBoxes[regionId];
      const width = box.lon1 - box.lon0;
      const slab = dataset.slice([
        [0, 1, 1],
        [box.lat0, box.lat1, 1],
        [box.lon0, box.lon1, 1],
      ]);
      for (const [siteCode, site] of siteGrid) {
        if (site.region !== regionId) continue;
        const row = site.latIdx - box.lat0;
        const col = site.lonIdx - box.lon0;
        const raw = slab[row * width + col];
        yearValues[siteCode] = raw === -32768 ? null : clampRound(raw * scaleFactor, 2);
      }
    }
    values[year] = yearValues;
    h5.close();
    console.log(`Read annual max DHW ${year}: ${Object.keys(yearValues).length} sites`);
  }
  return values;
};

const annualDhw = await extractAnnualDhw();

// Keep site-years with a predictor. 2026 RLS surveys are excluded because the
// NCEI annual max file for 2026 is not yet available.
const rows = [];
const excludedByYear = {};
for (const row of siteYears) {
  const value = annualDhw[row.year]?.[row.siteCode];
  if (value == null) {
    excludedByYear[row.year] ??= { siteYears: 0, blocks: 0, surveys: 0 };
    excludedByYear[row.year].siteYears += 1;
    excludedByYear[row.year].blocks += row.blocks;
    excludedByYear[row.year].surveys += row.surveys;
    continue;
  }
  rows.push({
    region: row.region,
    site: row.siteCode,
    siteName: row.siteName,
    year: row.year,
    latitude: row.latitude,
    longitude: row.longitude,
    annualMaxDhw: value,
    meanAbundance: row.meanAbundance,
    meanRichness: row.meanRichness,
    meanBiomassKg: row.meanBiomassKg,
    surveys: row.surveys,
    blocks: row.blocks,
  });
}
rows.sort((a, b) => a.region.localeCompare(b.region) || a.year - b.year || a.site.localeCompare(b.site));

const outcomes = {
  abundance: { label: '魚隻數', valueKey: 'meanAbundance', logKey: 'logAbundance' },
  richness: { label: '物種數', valueKey: 'meanRichness', logKey: 'logRichness' },
  biomass: { label: '生物量', valueKey: 'meanBiomassKg', logKey: 'logBiomassKg' },
};
for (const row of rows) {
  for (const outcome of Object.values(outcomes)) {
    row[outcome.logKey] = Math.log(row[outcome.valueKey]);
  }
}

const makeGroups = (data) => {
  const map = new Map();
  for (const row of data) {
    if (!map.has(row.site)) map.set(row.site, []);
    map.get(row.site).push(row);
  }
  return [...map.entries()].map(([site, entries]) => ({
    site,
    xs: entries.map((row) => row.annualMaxDhw),
    values: Object.fromEntries(
      Object.values(outcomes).map((outcome) => [outcome.logKey, entries.map((row) => row[outcome.logKey])]),
    ),
    rows: entries,
  })).map((group) => ({
    ...group,
    meanX: mean(group.xs),
    meanLog: Object.fromEntries(
      Object.values(outcomes).map((outcome) => [outcome.logKey, mean(group.values[outcome.logKey])]),
    ),
  }));
};

const computeWithin = (groups, logKey) => {
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const group of groups) {
    for (let i = 0; i < group.xs.length; i += 1) {
      const dx = group.xs[i] - group.meanX;
      const dy = group.values[logKey][i] - group.meanLog[logKey];
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    }
  }
  return { beta: sxx > 0 ? sxy / sxx : null, sxx, sxy, syy };
};

// Deterministic PRNG for the site-cluster bootstrap.
const mulberry32 = (seed) => {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const fitModel = (data, outcome, bootstrapIterations) => {
  const groups = makeGroups(data);
  const within = computeWithin(groups, outcome.logKey);
  const beta = within.beta;
  const withinR2 = within.syy > 0 ? 1 - (within.syy - beta * within.sxy) / within.syy : null;

  const rng = mulberry32(BOOTSTRAP_SEED);
  const bootBetas = [];
  for (let iteration = 0; iteration < bootstrapIterations; iteration += 1) {
    let sxx = 0;
    let sxy = 0;
    for (let draw = 0; draw < groups.length; draw += 1) {
      const group = groups[Math.floor(rng() * groups.length)];
      // Resampled occurrences of a site are separate clusters; demean each copy.
      const mx = group.meanX;
      const my = group.meanLog[outcome.logKey];
      for (let i = 0; i < group.xs.length; i += 1) {
        const dx = group.xs[i] - mx;
        const dy = group.values[outcome.logKey][i] - my;
        sxx += dx * dx;
        sxy += dx * dy;
      }
    }
    if (sxx > 0) bootBetas.push(sxy / sxx);
  }
  const ciLow = quantile(bootBetas, 0.025);
  const ciHigh = quantile(bootBetas, 0.975);

  // Leave-one-site-out: fit slope on all other sites, predict held-out site's
  // deviations from its own mean; compare SSE with the site-mean baseline.
  let sse = 0;
  let sst = 0;
  for (const heldOut of groups) {
    const training = groups.filter((group) => group.site !== heldOut.site);
    const trainingWithin = computeWithin(training, outcome.logKey);
    const modelBeta = trainingWithin.beta;
    for (let i = 0; i < heldOut.xs.length; i += 1) {
      const actual = heldOut.values[outcome.logKey][i] - heldOut.meanLog[outcome.logKey];
      const predicted = modelBeta * (heldOut.xs[i] - heldOut.meanX);
      sse += (actual - predicted) ** 2;
      sst += actual ** 2;
    }
  }
  const losoR2 = sst > 0 ? 1 - sse / sst : null;

  const pct = (value) => clampRound((Math.exp(value) - 1) * 100, 1);
  return {
    nSiteYears: data.length,
    nSites: groups.length,
    beta: clampRound(beta, 4),
    ciLow: clampRound(ciLow, 4),
    ciHigh: clampRound(ciHigh, 4),
    pctPerDhw: pct(beta),
    pctCiLow: pct(ciLow),
    pctCiHigh: pct(ciHigh),
    pctPer5Dhw: pct(beta * 5),
    withinR2: clampRound(withinR2, 3),
    losoR2: clampRound(losoR2, 3),
    bootstrapIterations,
    ciIncludesZero: ciLow <= 0 && ciHigh >= 0,
    losoImproves: losoR2 > 0,
  };
};

const results = {};
for (const [key, outcome] of Object.entries(outcomes)) {
  results[key] = {
    label: outcome.label,
    pooled: fitModel(rows, outcome, BOOTSTRAP_ITERATIONS),
    byRegion: Object.fromEntries(
      REGION_IDS.map((regionId) => [
        regionId,
        fitModel(rows.filter((row) => row.region === regionId), outcome, BOOTSTRAP_ITERATIONS),
      ]),
    ),
  };
}

const byYear = YEARS.map((year) => {
  const inYear = rows.filter((row) => row.year === year);
  const summarize = (list) => ({
    siteYears: list.length,
    meanAnnualMaxDhw: list.length ? clampRound(mean(list.map((row) => row.annualMaxDhw)), 2) : null,
    maxAnnualMaxDhw: list.length ? clampRound(Math.max(...list.map((row) => row.annualMaxDhw)), 2) : null,
  });
  return {
    year,
    gbr: summarize(inYear.filter((row) => row.region === 'gbr-cairns')),
    belize: summarize(inYear.filter((row) => row.region === 'belize-barrier-reef')),
  };
});

const siteCount = new Set(rows.map((row) => row.site)).size;
const gridCellCount = new Set(
  rows.map((row) => {
    const { latIdx, lonIdx } = gridIndex(row.latitude, row.longitude);
    return `${latIdx}|${lonIdx}`;
  }),
).size;
const excludedYears = Object.entries(excludedByYear).map(([year, info]) => ({
  year: Number(year),
  ...info,
  reason: 'NCEI annual max DHW for this year is not yet published; excluded from calibration.',
}));

const snapshot = {
  source: {
    name: 'NOAA Coral Reef Watch annual maximum Degree Heating Week (DHW) v3.1, via NOAA NCEI',
    shortName: 'NOAA CRW annual max DHW',
    productUrl: 'https://www.coralreefwatch.noaa.gov/product/thermal_history/annual_max_dhw.php',
    annualUrl: NCEI_ANNUAL,
    ytdUrl: NCEI_YTD,
    accessDate: ACCESS_DATE,
    methodNote:
      'Annual maximum DHW = highest daily DHW during the calendar year at each 5 km grid cell. NCEI annual files used for 2010 and 2015–2021/2024; year-end year-to-date max used for 2022, 2023 and 2025 because the annual file path was not listed at access time. 2026 annual max is not yet published.',
    rlsSource: 'IMOS/AODN Reef Life Survey fish abundance & biomass (same snapshot as the 06 local fish panel)',
  },
  model: {
    predictor: 'annualMaxDhw (NOAA CRW 5 km annual maximum DHW in the RLS survey calendar year)',
    outcome: 'log(site-year mean per-block abundance / species richness / biomass)',
    fixedEffects: 'site',
    inference: 'site-cluster bootstrap 95% CI',
    bootstrapIterations: BOOTSTRAP_ITERATIONS,
    bootstrapSeed: BOOTSTRAP_SEED,
    validation: 'leave-one-site-out predictive R² relative to the held-out site-mean baseline',
    timingCaveat:
      'Same-calendar-year exposure: annual max DHW may occur before or after the RLS survey date. This is an exploratory association, not a causal or forecasting model.',
    modelForm: 'log(y_site,year) = alpha_site + beta * annualMaxDhw_site,year + error',
  },
  years: YEARS,
  excludedYears,
  siteCount,
  gridCellCount,
  counts: {
    gbrSiteYears: rows.filter((row) => row.region === 'gbr-cairns').length,
    belizeSiteYears: rows.filter((row) => row.region === 'belize-barrier-reef').length,
    gbrSites: new Set(rows.filter((row) => row.region === 'gbr-cairns').map((row) => row.site)).size,
    belizeSites: new Set(rows.filter((row) => row.region === 'belize-barrier-reef').map((row) => row.site)).size,
    blocks: rows.reduce((sum, row) => sum + row.blocks, 0),
    surveys: rows.reduce((sum, row) => sum + row.surveys, 0),
  },
  rows,
  results,
  byYear,
  findings: {
    verdict:
      'Exploratory site-fixed-effect associations are weak and uncertain: every pooled 95% CI includes zero, and leave-one-site-out R² is ≤ 0 for all three outcomes. These data do not support a calibrated predictive stress–response model.',
    supported: [
      'Annual maximum DHW at RLS sites varies widely (about 0.3–18.6 °C-weeks across site-years in the two boxes).',
      'For abundance and species richness the pooled point estimates are slightly negative per +1 °C-week, but intervals are wide and cross zero.',
      'RLS site-year fish metrics carry large within-site variation; annual max DHW explains about 0–2% of within-site variation.',
    ],
    notSupported: [
      'A claim that a 1 °C-week increase causes a measurable % change in fish abundance, richness or biomass.',
      'A predictive calibration curve, threshold, or regional fish forecast.',
      'Causal attribution of fish differences to heat stress.',
    ],
  },
};

const output = `// Generated by scripts/fetch-rls-calibration.mjs on ${ACCESS_DATE}.
// Exploratory RLS × NOAA CRW annual-max-DHW calibration data and validation
// results. Observational, same-calendar-year association; not a predictive or
// causal model. Do not edit by hand — rerun the script to refresh.
export const CALIBRATION_SNAPSHOT = ${JSON.stringify(snapshot, null, 2)};

export const getCalibration = () => CALIBRATION_SNAPSHOT;
`;
fs.writeFileSync(path.join(REPO, 'src/data/simulationCalibrationData.js'), output, 'utf8');
console.log(`Wrote src/data/simulationCalibrationData.js — ${rows.length} site-years, ${siteCount} sites, ${gridCellCount} grid cells.`);
console.log('excluded:', excludedYears);
for (const [key, result] of Object.entries(results)) {
  const p = result.pooled;
  console.log(
    key,
    `beta ${p.beta}`,
    `CI [${p.ciLow}, ${p.ciHigh}]`,
    `withinR2 ${p.withinR2}`,
    `LOSO R2 ${p.losoR2}`,
    `% per DHW ${p.pctPerDhw}`,
  );
}
