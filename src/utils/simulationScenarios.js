import { simulationData } from '../data/simulationData.js';

export const SIMULATION_SCENARIO_STORAGE_KEY = 'oceanlens.simulation.scenarios.v1';
export const MAX_SAVED_SCENARIOS = 10;
export const SCENARIO_NAME_MAX_LENGTH = 48;

const clampValue = (value, min, max) => Math.min(max, Math.max(min, value));

const toBoundedInteger = (value, range, fallback) => {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.round(clampValue(number, range.min, range.max));
};

export const sanitizeScenarioName = (name) =>
  String(name || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, SCENARIO_NAME_MAX_LENGTH);

export const normalizeSimulationInputs = (input = {}, fallback = simulationData.initial) => {
  const { ranges } = simulationData;
  return {
    temperature: toBoundedInteger(
      input.temperature ?? input.temp,
      ranges.temperature,
      fallback.temperature,
    ),
    pollution: toBoundedInteger(input.pollution, ranges.pollution, fallback.pollution),
    plastic: toBoundedInteger(input.plastic, ranges.plastic, fallback.plastic),
  };
};

export const isBaselineSimulation = (input) => {
  const normalized = normalizeSimulationInputs(input);
  return (
    normalized.temperature === simulationData.initial.temperature &&
    normalized.pollution === simulationData.initial.pollution &&
    normalized.plastic === simulationData.initial.plastic
  );
};

export const getDefaultScenarioName = (input) => {
  const { temperature, pollution, plastic } = normalizeSimulationInputs(input);
  return `水溫 ${temperature}°C · 污染 ${pollution}% · 塑膠 ${plastic}%`;
};

export const formatScenarioSummary = (input) => {
  const { temperature, pollution, plastic } = normalizeSimulationInputs(input);
  return `水溫 ${temperature}°C · 污染 ${pollution}% · 塑膠 ${plastic}%`;
};

const FORM_KEYS = ['temperature', 'pollution', 'plastic'];

export const buildSimulationSearch = (input = {}, { includeDefaults = true } = {}) => {
  const normalized = normalizeSimulationInputs(input);
  const name = sanitizeScenarioName(input.name);
  if (!includeDefaults && isBaselineSimulation(normalized) && !name) return '';

  const params = new URLSearchParams();
  params.set('temperature', String(normalized.temperature));
  params.set('pollution', String(normalized.pollution));
  params.set('plastic', String(normalized.plastic));
  if (name) params.set('name', name);
  return params.toString();
};

export const parseSimulationSearch = (search = '') => {
  const params = new URLSearchParams(search);
  if (!FORM_KEYS.some((key) => params.has(key))) return null;

  const inputs = normalizeSimulationInputs(
    {
      temperature: params.get('temperature'),
      pollution: params.get('pollution'),
      plastic: params.get('plastic'),
    },
    simulationData.initial,
  );
  return { ...inputs, name: sanitizeScenarioName(params.get('name')) };
};

export const buildSimulationShareUrl = (input = {}, baseUrl = 'http://localhost/simulation') => {
  const url = new URL(baseUrl);
  url.search = buildSimulationSearch({ ...input, name: sanitizeScenarioName(input.name) });
  url.hash = '';
  return url.toString();
};

const createScenarioId = (now) => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Math.max(0, Number(now) || Date.now()).toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
};

export const createScenario = (
  input = {},
  { now = new Date(), id = null } = {},
) => {
  const normalized = normalizeSimulationInputs(input);
  const timestamp = now instanceof Date ? now : new Date(now);
  const safeTime = Number.isNaN(timestamp.getTime()) ? new Date() : timestamp;
  return {
    id: id || createScenarioId(safeTime.getTime()),
    name: sanitizeScenarioName(input.name) || getDefaultScenarioName(normalized),
    ...normalized,
    createdAt: safeTime.toISOString(),
  };
};

const isValidScenario = (scenario) =>
  Boolean(scenario) &&
  typeof scenario === 'object' &&
  typeof scenario.id === 'string' &&
  scenario.id.length > 0 &&
  FORM_KEYS.every(
    (key) =>
      scenario[key] !== null &&
      scenario[key] !== undefined &&
      scenario[key] !== '' &&
      Number.isFinite(Number(scenario[key])),
  );

const normalizeStoredScenario = (scenario) => {
  const normalized = normalizeSimulationInputs(scenario);
  return {
    id: String(scenario.id || ''),
    name: sanitizeScenarioName(scenario.name) || getDefaultScenarioName(normalized),
    ...normalized,
    createdAt:
      typeof scenario.createdAt === 'string' && !Number.isNaN(Date.parse(scenario.createdAt))
        ? scenario.createdAt
        : '',
  };
};

const getDefaultStorage = () => {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
};

export const loadSavedScenarios = (storage = getDefaultStorage()) => {
  if (!storage) return [];
  try {
    const raw = storage.getItem(SIMULATION_SCENARIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidScenario)
      .map(normalizeStoredScenario)
      .slice(0, MAX_SAVED_SCENARIOS);
  } catch {
    return [];
  }
};

export const persistSavedScenarios = (scenarios, storage = getDefaultStorage()) => {
  if (!storage) return false;
  try {
    storage.setItem(
      SIMULATION_SCENARIO_STORAGE_KEY,
      JSON.stringify(scenarios.slice(0, MAX_SAVED_SCENARIOS)),
    );
    return true;
  } catch {
    return false;
  }
};

export const addScenarioToList = (scenarios, scenario) =>
  [scenario, ...scenarios.filter((item) => item.id !== scenario.id)].slice(0, MAX_SAVED_SCENARIOS);

export const formatScenarioDate = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('zh-HK', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
};

export const buildSimulationFilename = (input = {}) => {
  const { temperature, pollution, plastic } = normalizeSimulationInputs(input);
  return `oceanlens-simulation-${temperature}C-pollution${pollution}-plastic${plastic}.json`;
};

export const buildSimulationReport = (
  input = {},
  { now = new Date(), sourceUrl = '' } = {},
) => {
  const normalized = normalizeSimulationInputs(input);
  const timestamp = now instanceof Date ? now : new Date(now);
  const generatedAt = Number.isNaN(timestamp.getTime())
    ? new Date().toISOString()
    : timestamp.toISOString();
  const baseline = simulationData.calculate(
    simulationData.initial.temperature,
    simulationData.initial.pollution,
    simulationData.initial.plastic,
  );
  const metrics = simulationData.calculate(
    normalized.temperature,
    normalized.pollution,
    normalized.plastic,
  );
  const name = sanitizeScenarioName(input.name) || getDefaultScenarioName(normalized);

  return {
    schemaVersion: 1,
    app: 'OceanLens',
    kind: 'simulation-report',
    generatedAt,
    simulated: true,
    disclaimer:
      '本報告由 OceanLens 海洋生態模擬實驗室的簡化公式推演產生，用於探索概念上的壓力關係；不是真實海域監測數據，也不適合作為環境預測或決策依據。',
    scenario: { name, ...normalized },
    baseline,
    metrics,
    delta: Object.fromEntries(
      Object.keys(metrics).map((key) => [key, metrics[key] - baseline[key]]),
    ),
    sourceUrl: sourceUrl || undefined,
    model: {
      description: '前端簡化公式模型；三項輸入（水溫、海洋污染、塑膠污染）推導五項輸出。',
      ranges: simulationData.ranges,
    },
    curves: [
      {
        key: 'temperature',
        title: simulationData.charts.temperature.title,
        xLabel: simulationData.charts.temperature.xLabel,
        lineName: simulationData.charts.temperature.lineName,
        points: simulationData.getTemperatureSeries(normalized.pollution, normalized.plastic),
      },
      {
        key: 'pollution',
        title: simulationData.charts.pollution.title,
        xLabel: simulationData.charts.pollution.xLabel,
        lineName: simulationData.charts.pollution.lineName,
        points: simulationData.getPollutionSeries(normalized.temperature, normalized.plastic),
      },
      {
        key: 'plastic',
        title: simulationData.charts.plastic.title,
        xLabel: simulationData.charts.plastic.xLabel,
        lineName: simulationData.charts.plastic.lineName,
        points: simulationData.getPlasticSeries(normalized.temperature, normalized.pollution),
      },
      {
        key: 'ecosystem',
        title: simulationData.charts.ecosystem.title,
        xLabel: simulationData.charts.ecosystem.xLabel,
        lineName: simulationData.charts.ecosystem.lineName,
        points: simulationData.getPressureMultiplierSeries(
          normalized.temperature,
          normalized.pollution,
          normalized.plastic,
        ),
      },
    ],
  };
};
