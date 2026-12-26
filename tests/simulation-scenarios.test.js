import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('simulation scenarios round-trip through the URL', async () => {
  const {
    buildSimulationSearch,
    buildSimulationShareUrl,
    buildSimulationFilename,
    formatScenarioSummary,
    isBaselineSimulation,
    parseSimulationSearch,
    sanitizeScenarioName,
  } = await import('../src/utils/simulationScenarios.js');

  assert.equal(parseSimulationSearch(''), null);
  assert.equal(parseSimulationSearch('?name=only'), null);

  const encoded = new URLSearchParams({
    temperature: '31',
    pollution: '55',
    plastic: '40',
    name: '珊瑚警戒',
  }).toString();
  const parsed = parseSimulationSearch(`?${encoded}`);
  assert.deepEqual(parsed, {
    temperature: 31,
    pollution: 55,
    plastic: 40,
    name: '珊瑚警戒',
  });

  const clamped = parseSimulationSearch('?temperature=999&pollution=-5&plastic=abc');
  assert.equal(clamped.temperature, 32);
  assert.equal(clamped.pollution, 0);
  assert.equal(clamped.plastic, 15);
  assert.equal(clamped.name, '');

  assert.equal(sanitizeScenarioName('  珊瑚   警戒  '), '珊瑚 警戒');
  assert.equal(sanitizeScenarioName(' x '.repeat(100)).length, 48);
  assert.equal(
    buildSimulationSearch(
      { temperature: 31, pollution: 55, plastic: 40, name: '珊瑚警戒' },
      { includeDefaults: false },
    ),
    encoded,
  );

  assert.equal(
    buildSimulationSearch({ temperature: 28, pollution: 20, plastic: 15 }, { includeDefaults: false }),
    '',
  );
  assert.equal(isBaselineSimulation({ temperature: 28, pollution: 20, plastic: 15 }), true);
  assert.equal(isBaselineSimulation({ temperature: 29, pollution: 20, plastic: 15 }), false);

  const shareUrl = buildSimulationShareUrl(
    { temperature: 31, pollution: 55, plastic: 40, name: '珊瑚警戒' },
    'https://oceanlens-zeta.vercel.app/simulation?old=1#charts',
  );
  assert.equal(
    shareUrl,
    `https://oceanlens-zeta.vercel.app/simulation?${encoded}`,
  );

  assert.equal(formatScenarioSummary({ temperature: 31, pollution: 55, plastic: 40 }), '水溫 31°C · 污染 55% · 塑膠 40%');
  assert.equal(
    buildSimulationFilename({ temperature: 31, pollution: 55, plastic: 40 }),
    'oceanlens-simulation-31C-pollution55-plastic40.json',
  );
});

test('saved scenarios validate, persist, and stay bounded', async () => {
  const {
    MAX_SAVED_SCENARIOS,
    SIMULATION_SCENARIO_STORAGE_KEY,
    addScenarioToList,
    createScenario,
    loadSavedScenarios,
    persistSavedScenarios,
  } = await import('../src/utils/simulationScenarios.js');

  const makeStorage = () => {
    const values = new Map();
    return {
      getItem: (key) => (values.has(key) ? values.get(key) : null),
      setItem: (key, value) => values.set(key, value),
      dump: () => values,
    };
  };

  const storage = makeStorage();
  assert.deepEqual(loadSavedScenarios(storage), []);

  const now = new Date('2026-12-26T09:00:00.000Z');
  const scenario = createScenario(
    { name: '  珊瑚   警戒  ', temperature: 31, pollution: 55, plastic: 40 },
    { now, id: 'scenario-1' },
  );
  assert.equal(scenario.id, 'scenario-1');
  assert.equal(scenario.name, '珊瑚 警戒');
  assert.equal(scenario.createdAt, now.toISOString());
  assert.equal(scenario.temperature, 31);

  const untitled = createScenario(
    { temperature: 30, pollution: 10, plastic: 5 },
    { now, id: 'scenario-2' },
  );
  assert.match(untitled.name, /水溫 30°C/);

  assert.equal(persistSavedScenarios([scenario], storage), true);
  assert.ok(storage.dump().get(SIMULATION_SCENARIO_STORAGE_KEY));
  assert.deepEqual(loadSavedScenarios(storage), [scenario]);

  let list = addScenarioToList([scenario], untitled);
  assert.deepEqual(list.map((item) => item.id), ['scenario-2', 'scenario-1']);
  list = addScenarioToList(list, scenario);
  assert.deepEqual(list.map((item) => item.id), ['scenario-1', 'scenario-2']);

  const many = Array.from({ length: MAX_SAVED_SCENARIOS + 3 }, (_, index) =>
    createScenario(
      { temperature: 28, pollution: 20, plastic: 15 },
      { now, id: `s-${index}` },
    ),
  );
  persistSavedScenarios(many, storage);
  assert.equal(loadSavedScenarios(storage).length, MAX_SAVED_SCENARIOS);

  storage.setItem(SIMULATION_SCENARIO_STORAGE_KEY, '{not json');
  assert.deepEqual(loadSavedScenarios(storage), []);

  const mixed = [
    { id: '', temperature: 29, pollution: 20, plastic: 15 },
    { id: 'bad-value', temperature: null, pollution: 20, plastic: 15 },
    { id: 'valid', name: '  Good  ', temperature: '30', pollution: '12.4', plastic: '5' },
  ];
  storage.setItem(SIMULATION_SCENARIO_STORAGE_KEY, JSON.stringify(mixed));
  const loaded = loadSavedScenarios(storage);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, 'valid');
  assert.equal(loaded[0].name, 'Good');
  assert.equal(loaded[0].pollution, 12);

  const throwing = {
    getItem: () => {
      throw new Error('denied');
    },
    setItem: () => {
      throw new Error('quota');
    },
  };
  assert.deepEqual(loadSavedScenarios(throwing), []);
  assert.equal(persistSavedScenarios([scenario], throwing), false);
  assert.equal(persistSavedScenarios([scenario], null), false);
});

test('simulation export report includes inputs, outputs, curve points and disclaimer', async () => {
  const { buildSimulationReport } = await import('../src/utils/simulationScenarios.js');
  const { simulationData } = await import('../src/data/simulationData.js');
  const now = new Date('2026-12-26T17:10:00.000Z');
  const report = buildSimulationReport(
    { name: '珊瑚警戒', temperature: 31, pollution: 55, plastic: 40 },
    { now, sourceUrl: 'https://oceanlens-zeta.vercel.app/simulation?temperature=31' },
  );

  assert.equal(report.schemaVersion, 1);
  assert.equal(report.app, 'OceanLens');
  assert.equal(report.kind, 'simulation-report');
  assert.equal(report.generatedAt, now.toISOString());
  assert.equal(report.simulated, true);
  assert.match(report.disclaimer, /不是真實海域監測數據/);
  assert.deepEqual(report.scenario, {
    name: '珊瑚警戒',
    temperature: 31,
    pollution: 55,
    plastic: 40,
  });
  assert.deepEqual(
    report.metrics,
    simulationData.calculate(31, 55, 40),
  );
  assert.deepEqual(
    report.baseline,
    simulationData.calculate(28, 20, 15),
  );
  assert.equal(report.delta.ecosystemHealth, report.metrics.ecosystemHealth - report.baseline.ecosystemHealth);
  assert.equal(report.curves.length, 4);
  assert.deepEqual(
    report.curves.map((curve) => curve.key),
    ['temperature', 'pollution', 'plastic', 'ecosystem'],
  );
  assert.equal(report.curves[0].points.length, 9);
  assert.equal(report.curves[1].points.length, 11);
  assert.equal(report.curves[3].points.length, 16);
  assert.match(report.sourceUrl, /simulation\?temperature=31/);

  const serialized = JSON.parse(JSON.stringify(report));
  assert.equal(serialized.metrics.ecosystemHealth, report.metrics.ecosystemHealth);
  assert.equal(serialized.curves[0].points[0].x, 24);
});

test('simulation scenario UI exposes save, share, export, replay and URL sync', () => {
  const page = read('src/pages/Simulation.jsx');
  const css = read('src/pages/Simulation.css');
  const utility = read('src/utils/simulationScenarios.js');

  assert.match(page, /parseSimulationSearch/);
  assert.match(page, /loadSavedScenarios/);
  assert.match(page, /persistSavedScenarios/);
  assert.match(page, /buildSimulationReport/);
  assert.match(page, /buildSimulationShareUrl/);
  assert.match(page, /window\.history\.replaceState/);
  assert.match(page, /儲存情境/);
  assert.match(page, /分享連結/);
  assert.match(page, /匯出 JSON/);
  assert.match(page, /載入重播/);
  assert.match(page, /已儲存情境/);
  assert.match(page, /data-scenario-id/);
  assert.match(page, /simulation__scenario-notice/);
  assert.match(css, /simulation__scenario-card/);
  assert.match(css, /simulation__scenario-tools/);
  assert.match(utility, /oceanlens\.simulation\.scenarios\.v1/);
  assert.match(utility, /schemaVersion: 1/);
});
