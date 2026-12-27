// Fetch the IMOS/AODN Reef Life Survey (RLS) fish abundance & biomass dataset
// and aggregate effort-normalized fish baselines for the same two reef boxes
// used by the NOAA CRW and OBIS snapshots.
//
// Usage:
//   node scripts/fetch-rls-snapshot.mjs
//   node scripts/fetch-rls-snapshot.mjs --cache-dir /tmp/rls-parquet
//
// The public AODN cloud-optimised Parquet dataset is partitioned by survey
// timestamp and survey polygon. We read all ~445 partitions (about 25 MB of
// Parquet) and filter to method 1 (fish transects), RLS, inside the two boxes.
// Each survey has two 50 m × 5 m blocks (250 m² each). Per-block abundance is
// the sum of `total` individuals across species / size classes; biomass is the
// sum of estimated grams; species richness is the number of unique species.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ACCESS_DATE = process.env.RLS_ACCESS_DATE || '2026-12-27';
const PREFIX = 'diver_reef_fish_abundance_biomass_qc.parquet/';
const S3_BASE = 'https://aodn-cloud-optimised.s3.ap-southeast-2.amazonaws.com/';
const LIST_URL = `${S3_BASE}?list-type=2&prefix=${encodeURIComponent(PREFIX)}`;

const REGIONS = [
  {
    id: 'gbr-cairns',
    key: 'gbr',
    bounds: { south: -17.2, north: -15.5, west: 145.5, east: 147.0 },
  },
  {
    id: 'belize-barrier-reef',
    key: 'belize',
    bounds: { south: 16.2, north: 17.8, west: -88.4, east: -87.4 },
  },
];

const AREA_PER_BLOCK_M2 = 250;

const args = process.argv.slice(2);
const cacheDirIndex = args.indexOf('--cache-dir');
const cacheDir = cacheDirIndex >= 0 ? args[cacheDirIndex + 1] : null;

const round1 = (value) => Math.round(value * 10) / 10;
const round2 = (value) => Math.round(value * 100) / 100;
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const quantile = (values, probability) => {
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
};
const inBounds = (row, bounds) =>
  Number.isFinite(row.latitude) &&
  Number.isFinite(row.longitude) &&
  row.latitude >= bounds.south &&
  row.latitude <= bounds.north &&
  row.longitude >= bounds.west &&
  row.longitude <= bounds.east;

const listParquetKeys = async () => {
  const response = await fetch(LIST_URL);
  if (!response.ok) throw new Error(`S3 list failed: HTTP ${response.status}`);
  const xml = await response.text();
  return [...xml.matchAll(/<Key>([^<]+)<\/Key>/g)]
    .map((match) => match[1])
    .filter((key) => key.endsWith('.parquet'));
};

const readRows = async (filePath) => {
  const buffer = await fs.promises.readFile(filePath);
  const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  return parquetReadObjects({
    file: arrayBuffer,
    compressors,
    columns: [
      'latitude',
      'longitude',
      'survey_id',
      'block',
      'species_name',
      'total',
      'biomass',
      'method',
      'program',
      'survey_date',
      'site_code',
      'site_name',
      'family',
      'depth',
    ],
  });
};

const summarizeRegion = (blocks) => {
  const values = [...blocks.values()];
  const abundance = values.map((block) => block.abundance);
  const richness = values.map((block) => block.species.size);
  const biomassKg = values.map((block) => block.biomassG / 1000);

  const summary = (list) => ({
    median: round1(quantile(list, 0.5)),
    q1: round1(quantile(list, 0.25)),
    q3: round1(quantile(list, 0.75)),
    mean: round1(mean(list)),
    min: round1(Math.min(...list)),
    max: round1(Math.max(...list)),
  });

  const topSpecies = [...speciesMap.values()]
    .sort((a, b) => b.abundance - a.abundance)
    .slice(0, 6)
    .map((row) => ({
      name: row.name,
      abundance: row.abundance,
      blocks: row.blocks.size,
      sharePct: round2((row.abundance / totalAbundance) * 100),
    }));

  const topFamilies = [...familyMap.values()]
    .sort((a, b) => b.abundance - a.abundance)
    .slice(0, 5)
    .map((row) => ({
      name: row.name,
      abundance: row.abundance,
      blocks: row.blocks.size,
      sharePct: round2((row.abundance / totalAbundance) * 100),
    }));

  const byYear = new Map();
  for (const block of values) {
    if (!byYear.has(block.year)) {
      byYear.set(block.year, { year: block.year, surveys: new Set(), blocks: [], abundance: [], richness: [] });
    }
    const year = byYear.get(block.year);
    year.surveys.add(block.surveyId);
    year.blocks.push(block);
    year.abundance.push(block.abundance);
    year.richness.push(block.species.size);
  }
  const yearly = [...byYear.values()]
    .sort((a, b) => Number(a.year) - Number(b.year))
    .map((row) => ({
      year: Number(row.year),
      surveys: row.surveys.size,
      blocks: row.blocks.length,
      medianAbundance: round1(quantile(row.abundance, 0.5)),
      medianRichness: round1(quantile(row.richness, 0.5)),
    }));

  const dates = values.map((block) => block.date).filter(Boolean).sort();
  const sites = new Set(values.map((block) => block.siteCode).filter(Boolean));
  const species = new Set();
  const families = new Set();
  for (const block of values) {
    for (const name of block.species) species.add(name);
    for (const family of block.families) families.add(family);
  }

  // Site-year rows are also consumed by the optional exploratory DHW
  // calibration step (scripts/fetch-rls-calibration.mjs).
  const siteYearMap = new Map();
  for (const block of values) {
    const key = `${block.siteCode}|${block.year}`;
    if (!siteYearMap.has(key)) {
      siteYearMap.set(key, {
        siteCode: block.siteCode,
        siteName: block.siteName,
        year: Number(block.year),
        latitude: block.latitude,
        longitude: block.longitude,
        surveyIds: new Set(),
        abundance: [],
        richness: [],
        biomassKg: [],
      });
    }
    const row = siteYearMap.get(key);
    row.surveyIds.add(block.surveyId);
    row.abundance.push(block.abundance);
    row.richness.push(block.species.size);
    row.biomassKg.push(block.biomassG / 1000);
  }
  const siteYears = [...siteYearMap.values()]
    .map((row) => ({
      siteCode: row.siteCode,
      siteName: row.siteName,
      year: row.year,
      latitude: row.latitude,
      longitude: row.longitude,
      surveys: row.surveyIds.size,
      blocks: row.abundance.length,
      meanAbundance: round2(mean(row.abundance)),
      meanRichness: round2(mean(row.richness)),
      meanBiomassKg: round2(mean(row.biomassKg)),
    }))
    .sort((a, b) => a.year - b.year || String(a.siteCode).localeCompare(String(b.siteCode)));

  return {
    effort: {
      surveys: new Set(values.map((block) => block.surveyId)).size,
      blocks: values.length,
      blocksPerSurvey: 2,
      blockAreaM2: AREA_PER_BLOCK_M2,
      areaM2: values.length * AREA_PER_BLOCK_M2,
      sites: sites.size,
      species: species.size,
      families: families.size,
      firstSurvey: dates[0] ?? null,
      lastSurvey: dates.at(-1) ?? null,
      years: yearly.map((row) => row.year),
    },
    totalAbundance,
    totalBiomassG: Math.round(totalBiomassG),
    perBlock: {
      abundance: summary(abundance),
      speciesRichness: summary(richness),
      biomassKg: summary(biomassKg),
    },
    topSpecies,
    topFamilies,
    yearly,
    siteYears,
  };
};

const speciesMap = new Map();
const familyMap = new Map();
let totalAbundance = 0;
let totalBiomassG = 0;

const aggregateRegion = (rows) => {
  // Reset shared maps for each region.
  speciesMap.clear();
  familyMap.clear();
  totalAbundance = 0;
  totalBiomassG = 0;

  const blocks = new Map();
  for (const row of rows) {
    const key = `${row.survey_id}|${row.block}`;
    if (!blocks.has(key)) {
      blocks.set(key, {
        surveyId: row.survey_id,
        block: row.block,
        date: row.survey_date || null,
        year: row.survey_date ? row.survey_date.slice(0, 4) : null,
        siteCode: row.site_code || null,
        siteName: row.site_name || null,
        latitude: row.latitude ?? null,
        longitude: row.longitude ?? null,
        abundance: 0,
        biomassG: 0,
        species: new Set(),
        families: new Set(),
      });
    }
    const block = blocks.get(key);
    const quantity = Number(row.total) || 0;
    const biomass = Number(row.biomass) || 0;
    const speciesName = row.species_name || 'Unknown';
    block.abundance += quantity;
    block.biomassG += biomass;
    block.species.add(speciesName);
    if (row.family) block.families.add(row.family);

    totalAbundance += quantity;
    totalBiomassG += biomass;

    if (!speciesMap.has(speciesName)) {
      speciesMap.set(speciesName, { name: speciesName, abundance: 0, blocks: new Set() });
    }
    const species = speciesMap.get(speciesName);
    species.abundance += quantity;
    species.blocks.add(key);

    const familyName = row.family || 'Unknown';
    if (!familyMap.has(familyName)) {
      familyMap.set(familyName, { name: familyName, abundance: 0, blocks: new Set() });
    }
    const family = familyMap.get(familyName);
    family.abundance += quantity;
    family.blocks.add(key);
  }

  return { ...summarizeRegion(blocks), inputRows: rows.length };
};

const main = async () => {
  let files = [];
  let tempDir = null;
  if (cacheDir) {
    files = fs
      .readdirSync(cacheDir)
      .filter((name) => name.endsWith('.parquet'))
      .sort()
      .map((name) => path.join(cacheDir, name));
  } else {
    const keys = await listParquetKeys();
    tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'oceanlens-rls-'));
    files = keys.map((_, index) => path.join(tempDir, `${String(index).padStart(4, '0')}.parquet`));
    let cursor = 0;
    const worker = async () => {
      while (cursor < keys.length) {
        const index = cursor;
        cursor += 1;
        const key = keys[index].split('/').map(encodeURIComponent).join('/');
        const response = await fetch(S3_BASE + key);
        if (!response.ok) throw new Error(`Download failed for ${keys[index]}: HTTP ${response.status}`);
        fs.writeFileSync(files[index], Buffer.from(await response.arrayBuffer()));
      }
    };
    console.log(`Downloading ${keys.length} RLS parquet partitions…`);
    await Promise.all(Array.from({ length: 8 }, worker));
  }

  const rowsByRegion = Object.fromEntries(REGIONS.map((region) => [region.id, []]));
  let totalRows = 0;
  let fishRows = 0;
  for (let index = 0; index < files.length; index += 1) {
    const rows = await readRows(files[index]);
    totalRows += rows.length;
    for (const row of rows) {
      if (Number(row.method) !== 1 || row.program !== 'RLS') continue;
      fishRows += 1;
      for (const region of REGIONS) {
        if (inBounds(row, region.bounds)) rowsByRegion[region.id].push(row);
      }
    }
    if ((index + 1) % 100 === 0) console.log(`Read ${index + 1}/${files.length} partitions (${totalRows} rows)`);
  }

  const regions = {};
  for (const region of REGIONS) {
    console.log(`Aggregating ${region.id}: ${rowsByRegion[region.id].length} fish rows…`);
    regions[region.id] = aggregateRegion(rowsByRegion[region.id]);
  }

  const snapshot = {
    source: {
      name: 'IMOS National Reef Monitoring Network — Reef Life Survey (RLS) global reef fish abundance and biomass',
      shortName: 'RLS · AODN',
      provider: 'IMOS / Australian Ocean Data Network (AODN); Reef Life Survey (RLS)',
      datasetName: 'diver_reef_fish_abundance_biomass_qc',
      portalUrl: 'https://portal.aodn.org.au/search?uuid=b273fafa-03d6-4fc2-9acf-39d8c06581e5',
      s3Url: LIST_URL,
      notebookUrl: 'https://github.com/aodn/aodn_cloud_optimised/blob/main/notebooks/diver_reef_fish_abundance_biomass_qc.ipynb',
      methodsUrl: 'https://reeflifesurvey.com/wp-content/uploads/2023/03/NEW-Methods-Manual_010223.pdf',
      accessDate: ACCESS_DATE,
      methodNote:
        'RLS method 1 fish transect surveys; 2 blocks per survey; each block is 50 m × 5 m (250 m²). total = individuals per row; biomass = estimated grams for those individuals. Per-block abundance sums total individuals across species and size classes; richness is unique species per block.',
      caveat:
        'Reef Life Survey sites are not a random sample of all reef habitats. Years and number of surveys are uneven; this is an effort-normalized local baseline, not a regional fish population estimate or a trend.',
    },
    regions,
  };

  const output = `// Generated by scripts/fetch-rls-snapshot.mjs on ${ACCESS_DATE}.
// IMOS/AODN Reef Life Survey fish abundance & biomass snapshot for the same
// two reef bounding boxes. Aggregated to block-level (250 m²) effort-normalized
// summaries. Presence, abundance and biomass are survey-based; see source caveats.
export const RLS_SNAPSHOT = ${JSON.stringify(snapshot, null, 2)};

export const getRlsRegion = (regionId) => RLS_SNAPSHOT.regions[regionId] ?? null;
`;
  fs.writeFileSync(path.join(REPO, 'src/data/simulationRlsData.js'), output, 'utf8');
  console.log(`Wrote src/data/simulationRlsData.js (${fishRows}/${totalRows} method-1 RLS rows scanned; box-filtered rows aggregated).`);
  for (const [id, region] of Object.entries(regions)) {
    console.log(
      id,
      `${region.effort.surveys} surveys`,
      `${region.effort.blocks} blocks`,
      `median ${region.perBlock.abundance.median} fish / ${region.perBlock.speciesRichness.median} species per block`,
      `top species ${region.topSpecies[0]?.name}`,
    );
  }
  if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
};

await main();
