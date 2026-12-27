// Fetch aggregate OBIS occurrence statistics for the same two reef boxes used by
// the NOAA CRW snapshot. Writes src/data/simulationObisData.js.
//
// Usage: node scripts/fetch-obis-snapshot.mjs
//
// OBIS is a continuously updated, presence-only occurrence database. These
// numbers are a point-in-time snapshot and must not be read as abundance or
// as a standardized biodiversity survey.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.obis.org/v3';
const ACCESS_DATE = process.env.OBIS_ACCESS_DATE || '2026-12-27';
const USER_AGENT = 'OceanLens OBIS snapshot builder (editorial prototype)';

const REGIONS = [
  {
    id: 'gbr-cairns',
    key: 'gbr',
    geometry: 'POLYGON((145.5 -17.2,147.0 -17.2,147.0 -15.5,145.5 -15.5,145.5 -17.2))',
  },
  {
    id: 'belize-barrier-reef',
    key: 'belize',
    geometry: 'POLYGON((-88.4 16.2,-87.4 16.2,-87.4 17.8,-88.4 17.8,-88.4 16.2))',
  },
];

const BASIS_LABELS = {
  material_sample: '材料樣本',
  humanobservation: '人類觀察',
  preservedspecimen: '保存標本',
  machineobservation: '機器觀察',
  occurrence: '其他 occurrence',
  livingspecimen: '活體標本',
};

const round2 = (value) => Math.round(value * 100) / 100;
const share = (records, total) => (total > 0 ? round2((records / total) * 100) : 0);

const apiGet = async (endpoint, params = {}) => {
  const url = `${API}/${endpoint}?${new URLSearchParams(params).toString()}`;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn(`  ${endpoint} attempt ${attempt} failed: ${error.message}`);
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }
  }
  throw new Error('unreachable');
};

const fetchRegion = async (region) => {
  console.log(`Fetching OBIS ${region.id}…`);
  const params = { geometry: region.geometry };
  const stats = await apiGet('statistics', params);
  const speciesFacets = await apiGet('facet', { ...params, facets: 'species,dataset_id' });
  const taxonomyFacets = await apiGet('facet', { ...params, facets: 'phylum,basisOfRecord' });

  const speciesResults = speciesFacets.results?.species ?? [];
  const datasetResults = speciesFacets.results?.dataset_id ?? [];
  const phylumResults = taxonomyFacets.results?.phylum ?? [];
  const basisRaw = taxonomyFacets.results?.basisOfRecord ?? [];

  const topSpecies = speciesResults.slice(0, 6).map((row) => ({
    name: row.key,
    records: row.records,
    sharePct: share(row.records, stats.records),
  }));

  const topDatasets = [];
  for (const row of datasetResults.slice(0, 4)) {
    let title = null;
    let url = null;
    try {
      const detail = await apiGet(`dataset/${encodeURIComponent(row.key)}`);
      const dataset = detail.results?.[0];
      title = dataset?.title || null;
      url = `https://obis.org/dataset/${row.key}`;
    } catch (error) {
      console.warn(`  dataset title ${row.key} failed: ${error.message}`);
    }
    topDatasets.push({
      id: row.key,
      title,
      records: row.records,
      sharePct: share(row.records, stats.records),
      url,
    });
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  const basisMap = new Map();
  for (const row of basisRaw) {
    const normalized = String(row.key || '').toLowerCase().replace(/[^a-z]/g, '');
    const labelKey =
      normalized === 'materialsample' ? 'material_sample' :
      normalized === 'preservedspecimen' ? 'preservedspecimen' :
      normalized === 'humanobservation' ? 'humanobservation' :
      normalized === 'machineobservation' ? 'machineobservation' :
      normalized === 'livingspecimen' ? 'livingspecimen' :
      normalized === 'occurrence' ? 'occurrence' : normalized;
    const label = BASIS_LABELS[labelKey] || row.key || '其他';
    if (!basisMap.has(labelKey)) basisMap.set(labelKey, { key: labelKey, label, records: 0 });
    basisMap.get(labelKey).records += row.records;
  }
  const basis = [...basisMap.values()]
    .sort((a, b) => b.records - a.records)
    .slice(0, 4)
    .map((row) => ({ ...row, sharePct: share(row.records, stats.records) }));

  const phyla = phylumResults.slice(0, 5).map((row) => ({
    name: row.key,
    records: row.records,
    sharePct: share(row.records, stats.records),
  }));

  return {
    id: region.id,
    stats: {
      records: stats.records,
      species: stats.species,
      taxa: stats.taxa,
      datasets: stats.datasets,
      speciesLevel: stats.specieslevel,
      speciesLevelSharePct: share(stats.specieslevel, stats.records),
      yearRange: stats.yearrange,
    },
    topSpecies,
    topDatasets,
    phyla,
    basisOfRecord: basis,
  };
};

const regions = [];
for (const region of REGIONS) regions.push(await fetchRegion(region));

const snapshot = {
  source: {
    name: 'Ocean Biodiversity Information System (OBIS)',
    shortName: 'OBIS',
    version: 'v3 API',
    provider: 'OBIS / IOC-UNESCO',
    portalUrl: 'https://obis.org/',
    apiUrl: 'https://api.obis.org/v3/',
    apiDocsUrl: 'https://api.obis.org/v3/obis_v3.yml',
    accessDate: ACCESS_DATE,
    note: 'Presence-only occurrence records aggregated by OBIS for the same two reef bounding boxes; records are not abundance and depend on sampling effort.',
  },
  regions: Object.fromEntries(regions.map((region) => [region.id, region])),
};

const output = `// Generated by scripts/fetch-obis-snapshot.mjs on ${ACCESS_DATE}.
// OBIS v3 occurrence availability snapshot for the two reef boxes used by
// the NOAA CRW section. These are presence-only records, not abundance.
// Do not edit by hand — rerun the script to refresh.
export const OBIS_SNAPSHOT = ${JSON.stringify(snapshot, null, 2)};

export const getObisRegion = (regionId) => OBIS_SNAPSHOT.regions[regionId] ?? null;
`;

fs.writeFileSync(path.join(REPO, 'src/data/simulationObisData.js'), output, 'utf8');
console.log('Wrote src/data/simulationObisData.js');
for (const region of regions) {
  console.log(
    region.id,
    region.stats.records,
    'records,',
    region.stats.species,
    'species,',
    region.stats.datasets,
    'datasets,',
    'top species:',
    region.topSpecies[0]?.name,
  );
}
