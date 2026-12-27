import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('RLS fish baseline is effort-normalized from both reef boxes', async () => {
  const { RLS_SNAPSHOT, getRlsRegion } = await import('../src/data/simulationRlsData.js');
  const { CRW_REGIONS } = await import('../src/data/simulationRealData.js');

  assert.match(RLS_SNAPSHOT.source.name, /Reef Life Survey/);
  assert.equal(RLS_SNAPSHOT.source.datasetName, 'diver_reef_fish_abundance_biomass_qc');
  assert.equal(RLS_SNAPSHOT.source.accessDate, '2026-12-27');
  assert.match(RLS_SNAPSHOT.source.portalUrl, /^https:\/\/portal\.aodn\.org\.au\//);
  assert.match(RLS_SNAPSHOT.source.methodNote, /250 m²/);
  assert.match(RLS_SNAPSHOT.source.caveat, /not a random sample|not.*random/i);

  for (const crwRegion of CRW_REGIONS) {
    const region = getRlsRegion(crwRegion.id);
    assert.ok(region, `${crwRegion.id} RLS data`);
    const { effort, perBlock, topSpecies, topFamilies, yearly } = region;

    assert.equal(effort.blocks, effort.surveys * 2);
    assert.equal(effort.blocksPerSurvey, 2);
    assert.equal(effort.blockAreaM2, 250);
    assert.equal(effort.areaM2, effort.blocks * 250);
    assert.ok(effort.sites > 0 && effort.species > 0 && effort.families > 0);
    assert.equal(effort.years.length, yearly.length);
    assert.deepEqual(
      yearly.map((row) => row.year),
      effort.years,
    );
    assert.equal(yearly.reduce((sum, row) => sum + row.surveys, 0), effort.surveys);
    assert.equal(yearly.reduce((sum, row) => sum + row.blocks, 0), effort.blocks);
    assert.equal(region.inputRows > effort.blocks, true);
    assert.equal(region.topSpecies.length, 6);
    assert.equal(region.topFamilies.length, 5);
    assert.ok(yearly.every((row, index) => index === 0 || row.year > yearly[index - 1].year));

    for (const series of [perBlock.abundance, perBlock.speciesRichness, perBlock.biomassKg]) {
      assert.ok(series.q1 <= series.median && series.median <= series.q3);
      assert.ok(series.q1 <= series.mean && series.mean <= series.max + 0.01);
      assert.ok(series.median <= series.max);
      assert.ok(series.min <= series.q1);
      assert.ok(series.max > series.min);
    }
    assert.ok(perBlock.abundance.median > 0);
    assert.ok(perBlock.biomassKg.median > 0);
    assert.equal(region.totalBiomassG > 0, true);

    for (const row of [...topSpecies, ...topFamilies]) {
      assert.ok(row.abundance > 0 && row.abundance <= region.totalAbundance);
      assert.ok(row.blocks > 0 && row.blocks <= effort.blocks);
      assert.ok(row.sharePct > 0 && row.sharePct <= 100);
    }
    assert.equal(region.topSpecies[0].abundance, Math.max(...region.topSpecies.map((row) => row.abundance)));
  }

  const gbr = getRlsRegion('gbr-cairns');
  assert.deepEqual(
    {
      surveys: gbr.effort.surveys,
      blocks: gbr.effort.blocks,
      areaM2: gbr.effort.areaM2,
      sites: gbr.effort.sites,
      species: gbr.effort.species,
      families: gbr.effort.families,
      firstSurvey: gbr.effort.firstSurvey,
      lastSurvey: gbr.effort.lastSurvey,
      inputRows: gbr.inputRows,
    },
    {
      surveys: 184,
      blocks: 368,
      areaM2: 92000,
      sites: 44,
      species: 593,
      families: 54,
      firstSurvey: '2010-07-01',
      lastSurvey: '2026-08-07',
      inputRows: 26746,
    },
  );
  assert.equal(gbr.perBlock.abundance.median, 631.5);
  assert.equal(gbr.perBlock.abundance.q1, 372.5);
  assert.equal(gbr.perBlock.abundance.q3, 1335);
  assert.equal(gbr.perBlock.speciesRichness.median, 45);
  assert.equal(gbr.perBlock.biomassKg.median, 17.9);
  assert.equal(gbr.totalAbundance, 421446);
  assert.equal(gbr.totalBiomassG, 11506554);
  assert.deepEqual(gbr.topSpecies[0], {
    name: 'Neopomacentrus azysron',
    abundance: 69059,
    blocks: 156,
    sharePct: 16.39,
  });
  assert.deepEqual(gbr.topFamilies[0], {
    name: 'Pomacentridae',
    abundance: 331227,
    blocks: 368,
    sharePct: 78.59,
  });
  assert.deepEqual(gbr.yearly.find((row) => row.year === 2022), {
    year: 2022,
    surveys: 1,
    blocks: 2,
    medianAbundance: 2090.5,
    medianRichness: 60.5,
  });
  assert.deepEqual(gbr.yearly.at(-1), {
    year: 2026,
    surveys: 4,
    blocks: 8,
    medianAbundance: 538,
    medianRichness: 39,
  });

  const belize = getRlsRegion('belize-barrier-reef');
  assert.deepEqual(
    {
      surveys: belize.effort.surveys,
      blocks: belize.effort.blocks,
      areaM2: belize.effort.areaM2,
      sites: belize.effort.sites,
      species: belize.effort.species,
      families: belize.effort.families,
      firstSurvey: belize.effort.firstSurvey,
      lastSurvey: belize.effort.lastSurvey,
      inputRows: belize.inputRows,
    },
    {
      surveys: 123,
      blocks: 246,
      areaM2: 61500,
      sites: 28,
      species: 179,
      families: 49,
      firstSurvey: '2015-09-17',
      lastSurvey: '2024-12-11',
      inputRows: 11083,
    },
  );
  assert.equal(belize.perBlock.abundance.median, 379.5);
  assert.equal(belize.perBlock.abundance.q1, 244);
  assert.equal(belize.perBlock.abundance.q3, 608.5);
  assert.equal(belize.perBlock.speciesRichness.median, 25);
  assert.equal(belize.perBlock.biomassKg.median, 6);
  assert.equal(belize.topSpecies[0].name, 'Stegastes partitus');
  assert.equal(belize.topSpecies[0].abundance, 23367);
  assert.equal(belize.topSpecies[0].blocks, 190);
  assert.equal(belize.topFamilies[0].name, 'Pomacentridae');
  assert.equal(belize.totalAbundance, 136512);
  assert.deepEqual(belize.yearly.find((row) => row.year === 2022), {
    year: 2022,
    surveys: 44,
    blocks: 88,
    medianAbundance: 293.5,
    medianRichness: 18.5,
  });
  assert.equal(getRlsRegion('not-a-region'), null);
});

test('RLS panel and effort-scenario copy are wired into /simulation', () => {
  const component = read('src/components/RealDataScenario/ObservedFishBaseline.jsx');
  const wrapper = read('src/components/RealDataScenario/RealDataScenario.jsx');
  const page = read('src/pages/Simulation.jsx');
  const css = read('src/components/RealDataScenario/ObservedFishBaseline.css');
  const etl = read('scripts/fetch-rls-snapshot.mjs');
  const doc = read('docs/REAL_DATA_SIMULATION.md');

  assert.match(page, /RLS 魚類基線/);
  assert.match(page, /NOAA CRW 熱壓力、OBIS 物種紀錄與 RLS 魚類基線/);
  assert.match(wrapper, /import ObservedFishBaseline from/);
  assert.match(wrapper, /<ObservedFishBaseline region=\{region\} \/>/);
  assert.match(wrapper, /Reef Life Survey/);
  assert.match(wrapper, /NOAA CRW · OBIS · RLS/);

  assert.match(component, /data-rls-section/);
  assert.match(component, /data-rls-region/);
  assert.match(component, /data-rls-metric/);
  assert.match(component, /data-rls-scenario/);
  assert.match(component, /data-rls-metric="effort"/);
  assert.match(component, /250 m²/);
  assert.match(component, /每 block/);
  assert.match(component, /IQR/);
  assert.match(component, /未校準/);
  assert.match(component, /不是把 BAA 乘以魚類數字/);
  assert.match(component, /不能把每年中位數直接當作時間趨勢/);
  assert.match(component, /不是區域魚類族群估計/);
  assert.match(component, /role="status"/);
  assert.match(css, /\.rls__scenario-grid/);
  assert.match(css, /\.rls__ladder-step\.is-current/);
  assert.match(css, /@media \(max-width: 900px\)/);

  assert.match(etl, /diver_reef_fish_abundance_biomass_qc/);
  assert.match(etl, /aodn-cloud-optimised/);
  assert.match(etl, /method.*1|program.*RLS/s);
  assert.match(etl, /simulationRlsData\.js/);
  assert.match(etl, /250/);

  assert.match(doc, /Reef Life Survey/);
  assert.match(doc, /努力量校準/);
  assert.match(doc, /壓力—反應校準/);
  assert.match(doc, /631\.5/);
  assert.match(doc, /379\.5/);
  assert.match(doc, /尚未做的是壓力—反應校準/);
});
