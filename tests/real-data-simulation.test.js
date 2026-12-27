import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

test('NOAA CRW real-data snapshot has two complete reef regions with provenance', async () => {
  const { CRW_SNAPSHOT, CRW_BAA_LEVELS, CRW_REGIONS, getCrwRegion } = await import(
    '../src/data/simulationRealData.js'
  );

  assert.equal(CRW_REGIONS.length, 2);
  assert.deepEqual(
    CRW_REGIONS.map((region) => region.id),
    ['gbr-cairns', 'belize-barrier-reef'],
  );
  assert.equal(getCrwRegion('missing-region').id, 'gbr-cairns');
  assert.equal(getCrwRegion('belize-barrier-reef').id, 'belize-barrier-reef');

  const { source, timeRange } = CRW_SNAPSHOT;
  assert.match(source.name, /NOAA Coral Reef Watch/);
  assert.equal(source.version, 'v3.1');
  assert.match(source.productUrl, /^https:\/\/coralreefwatch\.noaa\.gov\//);
  assert.match(source.datasetUrl, /coastwatch\.pfeg\.noaa\.gov\/erddap\/griddap\/NOAA_DHW/);
  assert.equal(source.accessDate, '2026-12-27');
  assert.match(source.resolution, /5 km/);
  assert.equal(timeRange.start, '2026-09-28');
  assert.equal(timeRange.end, '2026-12-25');
  assert.equal(timeRange.recordedDays, 84);
  assert.equal(timeRange.spanDays, 89);
  assert.equal(timeRange.missingDates.length, 5);

  assert.deepEqual(
    CRW_BAA_LEVELS.map((level) => level.code),
    [0, 1, 2, 3, 4],
  );
  assert.equal(CRW_BAA_LEVELS[2].labelEn, 'Bleaching Warning');

  for (const region of CRW_REGIONS) {
    assert.equal(region.history.length, 84, `${region.id} history days`);
    assert.equal(region.latest.date, timeRange.end);
    assert.equal(region.latest.validCells > 0, true);
    assert.equal(region.latest.totalCells > region.latest.validCells, true);
    assert.ok(region.latest.validCells / region.latest.totalCells > 0.9);

    const dates = region.history.map((point) => point.date);
    assert.equal(new Set(dates).size, 84);
    assert.deepEqual([...dates].sort(), dates);
    for (const date of dates) {
      assert.match(date, ISO_DATE);
      assert.equal(timeRange.missingDates.includes(date), false);
    }

    for (const point of region.history) {
      for (const key of ['meanDhw', 'maxDhw', 'meanSstAnomaly', 'maxSstAnomaly']) {
        assert.equal(Number.isFinite(point[key]), true, `${region.id} ${point.date} ${key}`);
      }
      assert.ok(point.meanDhw <= point.maxDhw + 0.011, `${region.id} ${point.date} DHW order`);
      assert.ok(point.meanSstAnomaly <= point.maxSstAnomaly + 0.011, `${region.id} ${point.date} SST order`);
      assert.equal(point.baaCounts.reduce((sum, count) => sum + count, 0), region.latest.validCells);
      assert.equal(
        point.baaMax,
        point.baaCounts.reduce((maxCode, count, code) => (count > 0 ? code : maxCode), 0),
      );
      assert.ok(point.baaWatchPct >= 0 && point.baaWatchPct <= 100);
      assert.ok(point.baaWarningPct <= point.baaWatchPct + 0.01);
      assert.ok(point.baaAlertPct <= point.baaWarningPct + 0.01);
    }

    const last = region.history.at(-1);
    assert.equal(region.latest.meanDhw, last.meanDhw);
    assert.equal(region.latest.maxDhw, last.maxDhw);
    assert.equal(region.latest.meanSstAnomaly, last.meanSstAnomaly);
    assert.equal(region.latest.maxSstAnomaly, last.maxSstAnomaly);
    assert.deepEqual(region.latest.baaCounts, last.baaCounts);
    assert.equal(region.latest.baaMax, last.baaMax);
    assert.equal(region.latest.baaCounts.reduce((sum, count) => sum + count, 0), region.latest.validCells);
  }
});

test('real-data snapshot preserves the expected 2026-12-25 values and BAA distribution', async () => {
  const { CRW_REGIONS } = await import('../src/data/simulationRealData.js');
  const gbr = CRW_REGIONS.find((region) => region.id === 'gbr-cairns');
  const belize = CRW_REGIONS.find((region) => region.id === 'belize-barrier-reef');

  assert.deepEqual(
    {
      meanDhw: gbr.latest.meanDhw,
      maxDhw: gbr.latest.maxDhw,
      meanSstAnomaly: gbr.latest.meanSstAnomaly,
      maxSstAnomaly: gbr.latest.maxSstAnomaly,
      validCells: gbr.latest.validCells,
      totalCells: gbr.latest.totalCells,
      baaCounts: gbr.latest.baaCounts,
      baaMax: gbr.latest.baaMax,
    },
    {
      meanDhw: 0.17,
      maxDhw: 0.88,
      meanSstAnomaly: 1.39,
      maxSstAnomaly: 1.96,
      validCells: 1049,
      totalCells: 1116,
      baaCounts: [0, 786, 263, 0, 0],
      baaMax: 2,
    },
  );

  assert.deepEqual(
    {
      meanDhw: belize.latest.meanDhw,
      maxDhw: belize.latest.maxDhw,
      meanSstAnomaly: belize.latest.meanSstAnomaly,
      maxSstAnomaly: belize.latest.maxSstAnomaly,
      validCells: belize.latest.validCells,
      totalCells: belize.latest.totalCells,
      baaCounts: belize.latest.baaCounts,
      baaMax: belize.latest.baaMax,
    },
    {
      meanDhw: 1.68,
      maxDhw: 2.87,
      meanSstAnomaly: 1.64,
      maxSstAnomaly: 1.97,
      validCells: 622,
      totalCells: 672,
      baaCounts: [622, 0, 0, 0, 0],
      baaMax: 0,
    },
  );

  assert.equal(gbr.summary.recordedDays, 84);
  assert.equal(gbr.summary.warningDays, 7);
  assert.equal(gbr.summary.alertDays, 0);
  assert.equal(gbr.summary.missingDates.length, 5);
  assert.ok(gbr.summary.peakMeanDhw.value >= gbr.latest.meanDhw);
});

test('the real-data section is wired into /simulation with provenance and uncertainty copy', () => {
  const page = read('src/pages/Simulation.jsx');
  const component = read('src/components/RealDataScenario/RealDataScenario.jsx');
  const css = read('src/components/RealDataScenario/RealDataScenario.css');
  const etl = read('scripts/fetch-crw-snapshot.mjs');
  const doc = read('docs/REAL_DATA_SIMULATION.md');

  assert.match(page, /import RealDataScenario from/);
  assert.match(page, /<RealDataScenario \/>/);
  assert.match(page, /NOAA Coral Reef Watch 5 km 觀測快照/);
  assert.match(page, /範圍聲明/);
  assert.match(page, /不能與公式模型的數字混用/);

  assert.match(component, /CRW_SNAPSHOT/);
  assert.match(component, /role="img"/);
  assert.match(component, /aria-pressed=/);
  assert.match(component, /data-realdata-metric/);
  assert.match(component, /data-realdata-region/);
  assert.match(component, /role="status"/);
  assert.match(component, /<table>/);
  assert.match(component, /最高白化警戒/);
  assert.match(component, /誤差區間/);
  assert.match(component, /不是整全生態模型/);
  assert.match(component, /fetch-crw-snapshot\.mjs/);
  assert.match(css, /realdata__metrics/);
  assert.match(css, /@media \(max-width: 900px\)/);

  assert.match(etl, /NOAA_DHW\.csv/);
  assert.match(etl, /15149:1:15232/);
  assert.match(etl, /CRW_DHW/);
  assert.match(etl, /CRW_SSTANOMALY/);
  assert.match(etl, /CRW_BAA/);
  assert.match(etl, /simulationRealData\.js/);

  assert.match(doc, /NOAA Coral Reef Watch/);
  assert.match(doc, /2026-12-25/);
  assert.match(doc, /大堡礁/);
  assert.match(doc, /貝里斯堡礁/);
  assert.match(doc, /不能|不是|不代表/);
});
