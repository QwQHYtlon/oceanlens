import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('OBIS occurrence snapshot covers both reef boxes with plausible aggregates', async () => {
  const { OBIS_SNAPSHOT, getObisRegion } = await import('../src/data/simulationObisData.js');
  const { CRW_REGIONS } = await import('../src/data/simulationRealData.js');

  assert.match(OBIS_SNAPSHOT.source.name, /Ocean Biodiversity Information System/);
  assert.equal(OBIS_SNAPSHOT.source.accessDate, '2026-12-27');
  assert.match(OBIS_SNAPSHOT.source.portalUrl, /^https:\/\/obis\.org\//);
  assert.match(OBIS_SNAPSHOT.source.apiDocsUrl, /api\.obis\.org\/v3\//);

  for (const crwRegion of CRW_REGIONS) {
    const region = getObisRegion(crwRegion.id);
    assert.ok(region, `${crwRegion.id} OBIS data`);
    assert.deepEqual(region.topSpecies.length, 6);
    assert.deepEqual(region.topDatasets.length, 4);
    assert.deepEqual(region.phyla.length, 5);
    assert.deepEqual(region.basisOfRecord.length, 4);

    const { stats } = region;
    assert.ok(stats.records > stats.species);
    assert.ok(stats.taxa >= stats.species);
    assert.ok(stats.datasets > 0);
    assert.ok(stats.speciesLevel <= stats.records);
    assert.equal(stats.yearRange.length, 2);
    assert.ok(stats.yearRange[0] < stats.yearRange[1]);
    assert.ok(stats.speciesLevelSharePct > 0 && stats.speciesLevelSharePct <= 100);

    for (const row of [...region.topSpecies, ...region.phyla, ...region.basisOfRecord]) {
      assert.ok(row.records > 0);
      assert.ok(row.sharePct > 0 && row.sharePct <= 100);
    }
    for (const dataset of region.topDatasets) {
      assert.ok(dataset.title && dataset.title.length > 5);
      assert.ok(dataset.records > 0);
      assert.match(dataset.url, /^https:\/\/obis\.org\/dataset\//);
    }
    assert.equal(region.topDatasets[0].records, Math.max(...region.topDatasets.map((d) => d.records)));
  }

  const gbr = getObisRegion('gbr-cairns');
  assert.deepEqual(
    {
      records: gbr.stats.records,
      species: gbr.stats.species,
      taxa: gbr.stats.taxa,
      datasets: gbr.stats.datasets,
      speciesLevel: gbr.stats.speciesLevel,
      yearRange: gbr.stats.yearRange,
    },
    {
      records: 1016291,
      species: 7079,
      taxa: 10208,
      datasets: 161,
      speciesLevel: 245396,
      yearRange: [1871, 2026],
    },
  );
  assert.match(gbr.topDatasets[0].title, /Australian Microbiome 16S/);
  assert.equal(gbr.topSpecies[0].name, 'Larus novaehollandiae');
  assert.equal(gbr.topSpecies[0].records, 7286);

  const belize = getObisRegion('belize-barrier-reef');
  assert.equal(belize.stats.records, 66788);
  assert.equal(belize.stats.species, 2533);
  assert.equal(belize.stats.datasets, 77);
  assert.equal(belize.stats.speciesLevel, 36170);
  assert.deepEqual(belize.stats.yearRange, [1935, 2026]);
  assert.match(belize.topDatasets[0].title, /UNESCO eDNA expedition in Belize/);
  assert.equal(belize.topSpecies[0].name, 'Acanthurus coeruleus');
  assert.equal(belize.topSpecies[0].records, 647);
  assert.equal(getObisRegion('not-a-region'), null);
});

test('OBIS snapshot is integrated with the shared region selector and carries limitations', () => {
  const component = read('src/components/RealDataScenario/ObservedBiodiversity.jsx');
  const wrapper = read('src/components/RealDataScenario/RealDataScenario.jsx');
  const page = read('src/pages/Simulation.jsx');
  const css = read('src/components/RealDataScenario/ObservedBiodiversity.css');
  const etl = read('scripts/fetch-obis-snapshot.mjs');
  const doc = read('docs/REAL_DATA_SIMULATION.md');

  assert.match(page, /import RealDataScenario from/);
  assert.match(wrapper, /import ObservedBiodiversity from/);
  assert.match(wrapper, /<ObservedBiodiversity region=\{region\} \/>/);
  assert.match(wrapper, /NOAA CRW.*OBIS/);
  assert.match(wrapper, /時間尺度與取樣方法不同/);

  assert.match(component, /data-obis-section/);
  assert.match(component, /data-obis-metric/);
  assert.match(component, /OBIS_SNAPSHOT/);
  assert.match(component, /presence-only/);
  assert.match(component, /不是 2026-12-25 單日資料/);
  assert.match(component, /主要資料集/);
  assert.match(component, /scripts\/fetch-obis-snapshot\.mjs/);
  assert.match(component, /role="status"/);
  assert.match(css, /\.obis__grid/);
  assert.match(css, /\.obis__caveat/);

  assert.match(etl, /api\.obis\.org\/v3/);
  assert.match(etl, /species,dataset_id/);
  assert.match(etl, /phylum,basisOfRecord/);
  assert.match(etl, /simulationObisData\.js/);

  assert.match(doc, /OBIS/);
  assert.match(doc, /1,016,291/);
  assert.match(doc, /presence-only/);
});
