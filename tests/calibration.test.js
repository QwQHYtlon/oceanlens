import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const withinSiteSlope = (rows, logKey) => {
  const bySite = new Map();
  for (const row of rows) {
    if (!bySite.has(row.site)) bySite.set(row.site, []);
    bySite.get(row.site).push(row);
  }
  let sxx = 0;
  let sxy = 0;
  for (const group of bySite.values()) {
    const mx = group.reduce((sum, row) => sum + row.annualMaxDhw, 0) / group.length;
    const my = group.reduce((sum, row) => sum + row[logKey], 0) / group.length;
    for (const row of group) {
      const dx = row.annualMaxDhw - mx;
      const dy = row[logKey] - my;
      sxx += dx * dx;
      sxy += dx * dy;
    }
  }
  return sxy / sxx;
};

test('calibration snapshot joins RLS site-years with annual max DHW and preserves limitations', async () => {
  const { CALIBRATION_SNAPSHOT } = await import('../src/data/simulationCalibrationData.js');
  const { RLS_SNAPSHOT } = await import('../src/data/simulationRlsData.js');
  const c = CALIBRATION_SNAPSHOT;

  assert.match(c.source.name, /NOAA Coral Reef Watch annual maximum Degree Heating Week/);
  assert.equal(c.source.accessDate, '2026-12-27');
  assert.match(c.source.productUrl, /coralreefwatch\.noaa\.gov\/product\/thermal_history\/annual_max_dhw\.php/);
  assert.match(c.source.annualUrl, /ncei\.noaa\.gov\/data\/oceans\/crw\/5km\/v3\.1\/nc\/v1\.0\/annual\//);
  assert.match(c.source.ytdUrl, /daily\/year-to-date\//);
  assert.match(c.model.fixedEffects, /site/);
  assert.match(c.model.validation, /leave-one-site-out/);
  assert.equal(c.model.bootstrapIterations, 2000);
  assert.equal(c.model.bootstrapSeed, 20261227);

  assert.deepEqual(c.years, [2010, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]);
  assert.deepEqual(c.excludedYears, [
    {
      year: 2026,
      siteYears: 2,
      blocks: 8,
      surveys: 4,
      reason: 'NCEI annual max DHW for this year is not yet published; excluded from calibration.',
    },
  ]);
  assert.deepEqual(
    { ...c.counts, siteCount: c.siteCount, gridCellCount: c.gridCellCount },
    {
      gbrSiteYears: 86,
      belizeSiteYears: 70,
      gbrSites: 44,
      belizeSites: 28,
      blocks: 606,
      surveys: 303,
      siteCount: 72,
      gridCellCount: 26,
    },
  );
  assert.equal(c.rows.length, 156);
  assert.equal(c.rows.some((row) => row.year === 2026), false);
  assert.equal(c.rows.every((row) => c.years.includes(row.year)), true);
  assert.equal(c.rows.every((row) => row.annualMaxDhw > 0 && row.meanAbundance > 0 && row.meanRichness > 0 && row.meanBiomassKg > 0), true);
  assert.equal(c.rows.every((row) => Math.abs(Math.exp(row.logAbundance) - row.meanAbundance) < 0.01), true);
  assert.equal(c.rows.every((row) => Math.abs(Math.exp(row.logRichness) - row.meanRichness) < 0.01), true);
  assert.equal(c.rows.every((row) => Math.abs(Math.exp(row.logBiomassKg) - row.meanBiomassKg) < 0.01), true);
  assert.equal(Math.min(...c.rows.map((row) => row.annualMaxDhw)), 0.32);
  assert.equal(Math.max(...c.rows.map((row) => row.annualMaxDhw)), 18.6);
  assert.equal(new Set(c.rows.map((row) => `${row.region}|${row.site}|${row.year}`)).size, 156);

  // Every calibration row is the same site-year aggregate as the RLS snapshot.
  for (const regionId of ['gbr-cairns', 'belize-barrier-reef']) {
    for (const row of c.rows.filter((item) => item.region === regionId)) {
      const source = RLS_SNAPSHOT.regions[regionId].siteYears.find(
        (item) => item.siteCode === row.site && item.year === row.year,
      );
      assert.ok(source, `${regionId} ${row.site} ${row.year} in RLS snapshot`);
      assert.equal(row.meanAbundance, source.meanAbundance);
      assert.equal(row.meanRichness, source.meanRichness);
      assert.equal(row.meanBiomassKg, source.meanBiomassKg);
      assert.equal(row.blocks, source.blocks);
      assert.equal(row.surveys, source.surveys);
    }
  }

  const cbc1 = c.rows.find((row) => row.site === 'CBC1' && row.year === 2015);
  assert.equal(cbc1.annualMaxDhw, 3.54);
  assert.equal(cbc1.meanAbundance, 364.5);
  assert.equal(cbc1.meanRichness, 26.5);
  assert.equal(cbc1.meanBiomassKg, 3.68);
  const gbr200 = c.rows.find((row) => row.site === 'GBR200' && row.year === 2010);
  assert.equal(gbr200.annualMaxDhw, 1.08);
  assert.equal(gbr200.meanAbundance, 1596);
  assert.equal(c.byYear.find((row) => row.year === 2010).gbr.siteYears, 15);
  assert.equal(c.byYear.find((row) => row.year === 2024).belize.siteYears, 13);

  assert.match(c.findings.verdict, /do not support a calibrated predictive/);
  assert.equal(c.findings.supported.length, 3);
  assert.equal(c.findings.notSupported.length, 3);
});

test('exploratory model reports wide CIs and no pooled predictive skill', async () => {
  const { CALIBRATION_SNAPSHOT: c } = await import('../src/data/simulationCalibrationData.js');

  assert.deepEqual(
    {
      beta: c.results.abundance.pooled.beta,
      ciLow: c.results.abundance.pooled.ciLow,
      ciHigh: c.results.abundance.pooled.ciHigh,
      pctPerDhw: c.results.abundance.pooled.pctPerDhw,
      pctCiLow: c.results.abundance.pooled.pctCiLow,
      pctCiHigh: c.results.abundance.pooled.pctCiHigh,
      withinR2: c.results.abundance.pooled.withinR2,
      losoR2: c.results.abundance.pooled.losoR2,
    },
    {
      beta: -0.0098,
      ciLow: -0.0274,
      ciHigh: 0.007,
      pctPerDhw: -1,
      pctCiLow: -2.7,
      pctCiHigh: 0.7,
      withinR2: 0.007,
      losoR2: -0.003,
    },
  );
  assert.equal(c.results.richness.pooled.beta, -0.0025);
  assert.equal(c.results.richness.pooled.pctPerDhw, -0.3);
  assert.equal(c.results.richness.pooled.losoR2, -0.006);
  assert.equal(c.results.biomass.pooled.beta, 0.0075);
  assert.equal(c.results.biomass.pooled.pctPerDhw, 0.8);
  assert.equal(c.results.biomass.pooled.losoR2, -0.011);

  for (const key of ['abundance', 'richness', 'biomass']) {
    const pooled = c.results[key].pooled;
    assert.equal(pooled.ciIncludesZero, true);
    assert.equal(pooled.losoImproves, false);
    assert.ok(pooled.ciLow < 0 && pooled.ciHigh > 0);
    assert.ok(pooled.withinR2 > 0 && pooled.withinR2 < 0.02);
    assert.ok(pooled.losoR2 <= 0);
    assert.equal(pooled.nSiteYears, 156);
    assert.equal(pooled.nSites, 72);
    for (const regionId of ['gbr-cairns', 'belize-barrier-reef']) {
      assert.equal(c.results[key].byRegion[regionId].ciIncludesZero, true);
    }
  }

  assert.equal(c.results.abundance.byRegion['belize-barrier-reef'].losoR2, 0.004);
  assert.equal(c.results.abundance.byRegion['gbr-cairns'].losoR2, -0.079);
  assert.equal(c.results.richness.byRegion['belize-barrier-reef'].losoR2, -0.03);
  assert.equal(c.results.biomass.byRegion['belize-barrier-reef'].losoR2, -0.008);

  // The published beta must be reproducible from the rows by site fixed effects.
  for (const [key, logKey] of [
    ['abundance', 'logAbundance'],
    ['richness', 'logRichness'],
    ['biomass', 'logBiomassKg'],
  ]) {
    const recomputed = withinSiteSlope(c.rows, logKey);
    assert.ok(
      Math.abs(recomputed - c.results[key].pooled.beta) < 0.00011,
      `${key}: ${recomputed} vs ${c.results[key].pooled.beta}`,
    );
  }
});

test('calibration section is wired into /simulation with honest verdict and validation copy', () => {
  const component = read('src/components/RealDataScenario/ExploratoryCalibration.jsx');
  const css = read('src/components/RealDataScenario/ExploratoryCalibration.css');
  const page = read('src/pages/Simulation.jsx');
  const script = read('scripts/fetch-rls-calibration.mjs');
  const doc = read('docs/REAL_DATA_SIMULATION.md');

  assert.match(page, /import ExploratoryCalibration from/);
  assert.match(page, /<ExploratoryCalibration \/>/);
  assert.match(page, /07 探索性壓力—反應校準/);
  assert.match(page, /07 的探索性校準是統計檢定/);
  assert.match(page, /結果不支持預測/);
  assert.match(page, /不能與公式模型的數字混用/);

  assert.match(component, /data-calibration-section/);
  assert.match(component, /data-calibration-verdict/);
  assert.match(component, /data-calibration-result/);
  assert.match(component, /data-calibration-chart/);
  assert.match(component, /ScatterChart/);
  assert.match(component, /role="img"/);
  assert.match(component, /不支持可用的預測校準/);
  assert.match(component, /留一站點/);
  assert.match(component, /CI 跨 0/);
  assert.match(component, /不是預測模型/);
  assert.match(component, /不能把相關當因果/);
  assert.match(component, /尚未做「調查前 12 個月最高 DHW」/);
  assert.match(component, /2026/);
  assert.match(component, /bootstrapIterations/);
  assert.match(component, /cluster bootstrap/);
  assert.match(css, /\.calibration__verdict/);
  assert.match(css, /\.calibration__charts/);
  assert.match(css, /@media \(max-width: 1000px\)/);

  assert.match(script, /ncei\.noaa\.gov\/data\/oceans\/crw/);
  assert.match(script, /h5wasm/);
  assert.match(script, /annualMaxDhw|annual max DHW/);
  assert.match(script, /leave-one-site-out/);
  assert.match(script, /bootstrapIterations|BOOTSTRAP_ITERATIONS/);
  assert.match(script, /2026|excludedYears/);
  assert.match(script, /simulationCalibrationData\.js/);

  assert.match(doc, /探索性壓力—反應校準與驗證/);
  assert.match(doc, /156 個站點年度/);
  assert.match(doc, /不支持一個可用的壓力—反應模型/);
  assert.match(doc, /留一站點/);
  assert.match(doc, /2026 年因年度檔尚未發布而排除/);
});
