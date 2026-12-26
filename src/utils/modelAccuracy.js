import { speciesData } from '../data/speciesData.js';
import { getSpecies3DModel } from '../data/species3D.js';

const SCAN_SOURCE_PATTERN = /3d\.si\.edu|(?:^|\/\/)(?:[^/]+\.)?si\.edu|scan3d\.dinacon\.org/i;
const REPRESENTATIVE_PATTERN = /representative/i;

export const MODEL_ACCURACY_META = {
  scan: {
    key: 'scan',
    label: '掃描標本',
    shortLabel: '掃描',
    tone: 'scan',
    description: '由研究機構 3D 掃描的標本模型，形態具參考性；材質與色彩仍是數位重建。',
  },
  dedicated: {
    key: 'dedicated',
    label: '專屬模型',
    shortLabel: '專屬',
    tone: 'dedicated',
    description: '以本物種為主題挑選的模型；目前為低多邊形非掃描資料，形態與色彩仍屬簡化重現。',
  },
  representative: {
    key: 'representative',
    label: '代表模型',
    shortLabel: '代表',
    tone: 'representative',
    description: '以相近物種的模型代表，並非本物種的精確形態或辨識依據。',
  },
  placeholder: {
    key: 'placeholder',
    label: '示意模型',
    shortLabel: '示意',
    tone: 'placeholder',
    description: '目前以通用幾何示意，尚未接入可辨識的物種模型。',
  },
};

export const getModelAccuracy = (modelConfig) => {
  if (!modelConfig?.model) {
    return {
      ...MODEL_ACCURACY_META.placeholder,
      reference: null,
      referenceText: '',
    };
  }

  const isScan = SCAN_SOURCE_PATTERN.test(modelConfig.source || '');
  const isRepresentative = REPRESENTATIVE_PATTERN.test(modelConfig.modelName || '');
  const key = isScan ? 'scan' : isRepresentative ? 'representative' : 'dedicated';
  const reference = isRepresentative
    ? (modelConfig.modelName || '').replace(/\s*\([^)]*\)\s*$/, '').trim() || null
    : null;

  return {
    ...MODEL_ACCURACY_META[key],
    reference,
    referenceText: reference ? `以 ${reference} 模型示意` : '',
  };
};

export const getSpeciesModelAccuracy = (speciesId) =>
  getModelAccuracy(getSpecies3DModel(speciesId));

// Derived once from the same 356-row catalogue used by the pages. If models are
// added later, these numbers update automatically.
export const MODEL_ACCURACY_SUMMARY = (() => {
  const summary = {
    total: 0,
    scan: 0,
    dedicated: 0,
    representative: 0,
    placeholder: 0,
    uniqueModels: 0,
    sharedModels: 0,
  };
  const modelUsers = new Map();

  for (const species of speciesData) {
    const modelConfig = getSpecies3DModel(species.id);
    const accuracy = getModelAccuracy(modelConfig);
    summary.total += 1;
    summary[accuracy.key] += 1;
    if (modelConfig?.model) {
      modelUsers.set(modelConfig.model, (modelUsers.get(modelConfig.model) || 0) + 1);
    }
  }

  summary.uniqueModels = modelUsers.size;
  summary.sharedModels = [...modelUsers.values()].filter((count) => count > 1).length;
  return summary;
})();

export const MODEL_ACCURACY_LEVELS = ['all', 'scan', 'dedicated', 'representative'];
