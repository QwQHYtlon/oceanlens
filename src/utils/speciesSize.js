// Parse the free-text `size` field into approximate metres for true-size
// comparisons. Ranges use the upper bound as the comparison reference; that
// is explicitly labelled in the UI ("以體長上限對照"). Colony-scale values
// (e.g. coral reefs spanning kilometres) intentionally return usable=false.

const UNIT_METERS = { mm: 0.001, cm: 0.01, m: 1 };

export const formatViewingDistance = (meters) => {
  if (!Number.isFinite(meters) || meters <= 0) return '';
  return meters >= 10
    ? `${Math.round(meters)} m`
    : `${Number(meters.toFixed(1))} m`;
};

export const formatMeters = (meters) => {
  const value = Number(meters);
  if (!Number.isFinite(value) || value <= 0) return '';
  if (value >= 1) return `${Number(value.toFixed(2))} m`;
  if (value >= 0.01) return `${Number((value * 100).toFixed(2))} cm`;
  return `${Number((value * 1000).toFixed(2))} mm`;
};

const getDimensionLabel = (text, speciesName = '') => {
  if (/翼展/.test(text)) return '翼展';
  if (/腿展/.test(text)) return '腿展';
  if (/觸手/.test(text)) return '觸手長度';
  if (/巨藻|海帶|馬尾藻/.test(text)) return '藻體長度';
  if (/海帶|巨藻/.test(speciesName || '')) return '藻體長度';
  return '體長';
};

export const parseSpeciesSize = (sizeText, speciesName = '') => {
  const original = String(sizeText || '').trim();
  const label = getDimensionLabel(original, speciesName);

  if (!original) {
    return {
      text: '',
      label,
      minMeters: null,
      maxMeters: null,
      comparisonMeters: null,
      usable: false,
      reason: '本物種沒有可用的尺寸資料。',
    };
  }

  const compact = original
    .replace(/[，,]/g, '')
    .replace(/[～〜–—至到]/g, '-')
    .replace(/\s+/g, '');

  const vague = /數|幾/.test(compact);
  let minMeters = null;
  let maxMeters = null;

  // "20-100cm" / "1-2mm" / "翼展4-7m": the unit is written once at the end.
  let match = compact.match(
    /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*(mm|cm|m)/i,
  );
  if (match) {
    const unit = UNIT_METERS[match[3].toLowerCase()];
    minMeters = Number(match[1]) * unit;
    maxMeters = Number(match[2]) * unit;
  }

  // "2cm-2m" / "50cm-2m": a unit on both sides.
  if (!match) {
    match = compact.match(
      /(\d+(?:\.\d+)?)\s*(mm|cm|m)\s*-\s*(\d+(?:\.\d+)?)\s*(mm|cm|m)/i,
    );
    if (match) {
      minMeters = Number(match[1]) * UNIT_METERS[match[2].toLowerCase()];
      maxMeters = Number(match[3]) * UNIT_METERS[match[4].toLowerCase()];
    }
  }

  // "可達60m" / "15cm" / "可達1.2m": a single value.
  if (!match) {
    match = compact.match(/(\d+(?:\.\d+)?)\s*(mm|cm|m)/i);
    if (match) {
      const value = Number(match[1]) * UNIT_METERS[match[2].toLowerCase()];
      minMeters = value;
      maxMeters = value;
    }
  }

  // Words like "數公尺", "數公分", "微米-數公里", or a vague upper bound make
  // the numeric comparison unreliable.
  const usable =
    !vague &&
    Number.isFinite(minMeters) &&
    Number.isFinite(maxMeters) &&
    minMeters > 0 &&
    maxMeters >= minMeters;

  if (!usable) {
    return {
      text: original,
      label,
      minMeters: Number.isFinite(minMeters) ? minMeters : null,
      maxMeters: null,
      comparisonMeters: null,
      usable: false,
      reason: '此尺寸是群落或範圍過大，無法換算成單一長度。',
    };
  }

  return {
    text: original,
    label,
    minMeters,
    maxMeters,
    comparisonMeters: maxMeters,
    comparisonBasis: 'upper',
    usable: true,
    reason: '',
  };
};

export const formatComparisonRange = (sizeInfo) => {
  if (!sizeInfo || !sizeInfo.usable) return '';
  return `${formatMeters(sizeInfo.minMeters)}–${formatMeters(sizeInfo.maxMeters)}`;
};

// Select a familiar reference object so small animals do not disappear beside
// a 1.7 m human. The reference world length is in metres.
export const getSizeReference = (sizeInfo) => {
  if (!sizeInfo?.usable) return null;
  const meters = sizeInfo.comparisonMeters;
  if (meters >= 0.8) return { key: 'human', label: '成人 1.7 m', meters: 1.7, axis: 'height' };
  if (meters >= 0.08) return { key: 'ruler-30', label: '30 cm 尺標', meters: 0.3, axis: 'height' };
  if (meters >= 0.01) return { key: 'ruler-3', label: '3 cm 尺標', meters: 0.03, axis: 'height' };
  return { key: 'ruler-3mm', label: '3 mm 尺標', meters: 0.003, axis: 'height' };
};

// Display units per real metre for a true-size comparison. The larger of the
// animal and the reference is mapped to 2.4 scene units so both fit on screen.
export const getComparisonLayout = (sizeInfo, reference) => {
  if (!sizeInfo?.usable || !reference) return null;
  const maxMeters = Math.max(sizeInfo.comparisonMeters, reference.meters);
  const displayPerMeter = 2.4 / maxMeters;
  return {
    displayPerMeter,
    animalDisplayLongest: sizeInfo.comparisonMeters * displayPerMeter,
    animalGroupScale: (sizeInfo.comparisonMeters * displayPerMeter) / 2,
    referenceScale: displayPerMeter,
    referenceDisplayHeight: reference.meters * displayPerMeter,
  };
};


// A comfortable AR viewing distance for a 1:1 model. Fit the animal across
// the narrower (usually horizontal) field of view, with a 15% margin, and keep
// tiny species at arm's length. The caller passes the live camera's aspect and
// vertical FOV; the defaults assume a portrait phone.
export const getTrueSizeViewDistance = (
  meters,
  { aspect = 0.462, fovDegrees = 60 } = {},
) => {
  if (!Number.isFinite(meters) || meters <= 0) return null;
  const halfFov = (fovDegrees * Math.PI) / 360;
  const halfHorizontal = Math.atan(Math.tan(halfFov) * Math.max(aspect, 0.2));
  const distance = (meters / 2 / Math.tan(halfHorizontal)) * 1.15 + 0.3;
  return Math.min(160, Math.max(0.9, distance));
};
