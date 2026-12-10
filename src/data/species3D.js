// 3D model configuration for the species detail viewer.
// Coral entries use museum/scan GLBs. The 12 hero species below use the
// CC0 low-poly ocean packs from 3dassets.dev.

const LOWPOLY_CAMERA = {
  position: [2.8, 1.0, 2.0],
  target: [0, 0.65, 0],
};

const lowpoly = (id, model, modelName, source, type = 'fish') => ({
  id,
  type,
  model,
  modelName,
  credit: '3D Assets',
  license: 'CC0 1.0',
  source,
  scale: 1,
  rotation: [0, 0, 0],
  position: [0, 0, 0],
  camera: LOWPOLY_CAMERA,
  placeholder: false,
});

export const species3DData = {
  whale: lowpoly(
    'whale',
    '/models/whale.glb',
    'Blue Whale',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-blue-whale-fe73dc4a',
    'whale',
  ),
  'sperm-whale': lowpoly(
    'sperm-whale',
    '/models/sperm-whale.glb',
    'Sperm Whale',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-sperm-whale-ba965812',
    'whale',
  ),
  orca: lowpoly(
    'orca',
    '/models/orca.glb',
    'Orca',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-orca-983c3514',
    'whale',
  ),
  shark: lowpoly(
    'shark',
    '/models/shark.glb',
    'Great White Shark',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-great-white-shark-3cb0a8f2',
    'shark',
  ),
  'whale-shark': lowpoly(
    'whale-shark',
    '/models/whale-shark.glb',
    'Whale Shark',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-whale-shark-4fb7587f',
    'shark',
  ),
  'manta-ray': lowpoly(
    'manta-ray',
    '/models/manta-ray.glb',
    'Manta Ray',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-manta-ray-fab4463c',
  ),
  turtle: lowpoly(
    'turtle',
    '/models/turtle.glb',
    'Green Sea Turtle',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-green-sea-turtle-6b07ba8e',
    'turtle',
  ),
  jellyfish: lowpoly(
    'jellyfish',
    '/models/jellyfish.glb',
    'Moon Jellyfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-moon-jellyfish-cdc08d19',
    'jellyfish',
  ),
  anglerfish: lowpoly(
    'anglerfish',
    '/models/anglerfish.glb',
    'Anglerfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-anglerfish-b6ecb869',
    'anglerfish',
  ),
  'colossal-squid': lowpoly(
    'colossal-squid',
    '/models/colossal-squid.glb',
    'Giant Squid',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-giant-squid-54115d2b',
  ),
  'common-octopus': lowpoly(
    'common-octopus',
    '/models/common-octopus.glb',
    'Common Octopus',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-common-octopus-eb5e58ed',
  ),
  seahorse: lowpoly(
    'seahorse',
    '/models/seahorse.glb',
    'Big-belly Seahorse',
    'https://3dassets.dev/assets/ocean-giants-kit-big-belly-seahorse-684786b9',
  ),

  coral: {
    id: 'coral',
    type: 'coral',
    model: '/models/coral.glb',
    modelName: 'Acropora cytherea',
    credit: 'Komang / Dina3D · Dinacon 2025',
    license: 'MIT',
    source: 'https://scan3d.dinacon.org/',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 0.9, 3.0], target: [0, 0.45, 0] },
    placeholder: false,
  },
  'red-coral': {
    id: 'red-coral',
    type: 'coral',
    model: '/models/red-coral.glb',
    modelName: 'Pleurocorallium niveum',
    credit: 'Smithsonian NMNH, USNM 56807',
    license: 'CC0',
    source:
      'https://www.si.edu/object/3d/corallium-sp%3A7fd1cb15-599b-44e5-8a14-579dfb749434',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 1.3, 3.4], target: [0, 0.9, 0] },
    placeholder: false,
  },
  'cold-water-coral': {
    id: 'cold-water-coral',
    type: 'coral',
    model: '/models/cold-water-coral.glb',
    modelName: 'Desmophyllum pertusum',
    credit: 'Smithsonian NMNH, USNM 1071877',
    license: 'CC0',
    source:
      'https://3d.si.edu/object/3d/lophelia-pertusa%3A212a8c08-42e9-4895-803b-2bfc54e82c22',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 1.4, 3.5], target: [0, 1.0, 0] },
    placeholder: false,
  },
  'indian-ocean-coral': {
    id: 'indian-ocean-coral',
    type: 'coral',
    model: '/models/indian-ocean-coral.glb',
    modelName: 'Porites lutea',
    credit: 'Anten / Dina3D · Dinacon 2025',
    license: 'MIT',
    source: 'https://scan3d.dinacon.org/',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 1.0, 3.1], target: [0, 0.5, 0] },
    placeholder: false,
  },
};

// Return a real GLB configuration only when the species has a dedicated asset.
export const getSpecies3DModel = (speciesId) => {
  const data = species3DData[speciesId];
  return data && !data.placeholder && data.model ? data : null;
};

// Helper function to get creature type from species ID
export const getCreatureType = (speciesId) => {
  const data = species3DData[speciesId];
  return data ? data.type : 'fish';
};

// Helper function to check if model is placeholder
export const isPlaceholderModel = (speciesId) => {
  const data = species3DData[speciesId];
  return data ? data.placeholder : true;
};

// Pick a sensible placeholder shape for every species, even when a dedicated
// model does not exist yet.
export const getCreatureTypeForSpecies = (species) => {
  if (!species) return 'fish';

  const data = species3DData[species.id];
  if (data) return data.type;

  if (species.category === '爬行動物') return 'turtle';
  if (species.category === '哺乳動物') return 'whale';
  if (species.category === '珊瑚礁' && species.name.includes('珊瑚')) return 'coral';

  return 'fish';
};
