import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getSpecies3DModel, species3DData } from '../src/data/species3D.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const CORAL_IDS = ['coral', 'red-coral', 'cold-water-coral', 'indian-ocean-coral'];
const BATCH31_IDS = [
  'coelacanth',
  'sturgeon',
  'fangtooth',
  'barreleye',
  'hatchetfish',
  'dragonfish',
  'copepod',
  'amphipod',
  'barnacle',
  'goose-barnacle',
  'bryozoan',
  'foraminifera',
];

const BATCH30_IDS = [
  'yellow-croaker',
  'small-yellow-croaker',
  'grenadier',
  'black-sea-bream',
  'silver-pomfret',
  'goatfish',
  'firefish',
  'blenny',
  'goby',
  'neon-goby',
  'hawkfish',
  'longnose-hawkfish',
];

const BATCH29_IDS = [
  'atlantic-cod',
  'arctic-cod',
  'remora',
  'milkfish',
  'damselfish',
  'yellowtail-damselfish',
  'three-spot-dascyllus',
  'puffin',
  'thick-billed-murre',
  'blue-footed-booby',
  'red-footed-booby',
  'great-frigatebird',
];

const BATCH28_IDS = [
  'chinook-salmon',
  'atlantic-salmon',
  'wandering-albatross',
  'yellow-bellied-sea-snake',
  'banded-sea-krait',
  'hydra',
  'siphonophore',
  'salp',
  'pyrosome',
  'indian-ocean-mollusk',
  'nori',
  'ice-algae',
];

const BATCH27_IDS = [
  'wrasse',
  'french-angelfish',
  'flame-angelfish',
  'sea-pig',
  'limpet',
  'scaly-foot-snail',
  'rockhopper-penguin',
  'albatross',
  'cormorant',
  'sawfish',
  'rockfish',
  'sea-snake',
];

const BATCH26_IDS = [
  'blue-ringed-octopus',
  'indian-ocean-octopus',
  'mimic-octopus',
  'coconut-octopus',
  'blanket-octopus',
  'humboldt-squid',
  'japanese-spider-crab',
  'yeti-crab',
  'fireworks-jellyfish',
  'giant-phantom-jelly',
  'spiny-dogfish',
  'amazon-river-dolphin',
];

const BATCH25_IDS = [
  'oarfish',
  'lanternfish',
  'glass-sponge',
  'dumbo-octopus',
  'electric-eel',
  'hairtail',
  'japanese-amberjack',
  'pacific-saury',
  'sixbar-wrasse',
  'blue-ring-angelfish',
  'pygmy-killer-whale',
  'greenland-shark',
];

const BATCH24_IDS = [
  'clam',
  'scallop',
  'oyster',
  'conch',
  'abalone',
  'paper-nautilus',
  'krill',
  'arctic-krill',
  'comb-jelly',
  'upside-down-jellyfish',
  'sea-lily',
  'sea-apple',
];

const BATCH23_IDS = [
  'bull-shark',
  'leopard-shark',
  'thresher-shark',
  'epaulette-shark',
  'angelshark',
  'cobia',
  'greater-amberjack',
  'queen-angelfish',
  'cleaner-wrasse',
  'pygmy-sperm-whale',
  'melon-headed-whale',
  'little-blue-penguin',
];

const BATCH22_IDS = [
  'pacific-sea-nettle',
  'immortal-jellyfish',
  'fried-egg-jellyfish',
  'box-jellyfish',
  'peacock-mantis-shrimp',
  'pistol-shrimp',
  'sand-dollar',
  'arctic-sea-cucumber',
  'hagfish',
  'blue-dragon',
  'horseshoe-crab',
  'coconut-crab',
];

const BATCH21_IDS = [
  'albacore',
  'bigeye-tuna',
  'indian-ocean-tuna',
  'wahoo',
  'horse-mackerel',
  'snake-eel',
  'electric-ray',
  'hooded-seal',
  'false-killer-whale',
  'finless-porpoise',
  'arctic-sea-star',
  'arctic-anemone',
];

const BATCH20_IDS = [
  'bonito',
  'skipjack-tuna',
  'triggerfish',
  'tang',
  'emperor-angelfish',
  'blackcap-basslet',
  'spotted-eel',
  'garden-eel',
  'sea-nettle',
  'mantis-shrimp',
  'feather-star',
  'fiddler-crab',
];

const BATCH19_IDS = [
  'flounder',
  'sole',
  'plaice',
  'skate',
  'guitarfish',
  'pipefish',
  'dragonet',
  'filefish',
  'sardine',
  'anchovy',
  'herring',
  'ivory-gull',
];

const BATCH18_IDS = [
  'moon-jellyfish',
  'giant-squid',
  'sea-hare',
  'christmas-tree-worm',
  'deep-sea-isopod',
  'giant-pacific-octopus',
  'flamboyant-cuttlefish',
  'manatee',
  'steller-sea-lion',
  'fur-seal',
  'frogfish',
  'sailfish',
];

const BATCH17_IDS = [
  'oceanic-whitetip-shark',
  'blue-shark',
  'threadfin-butterflyfish',
  'eightband-butterflyfish',
  'arctic-tern',
  'common-tern',
  'north-atlantic-right-whale',
  'north-pacific-right-whale',
  'hawaiian-monk-seal',
  'bearded-seal',
];

const BATCH16_IDS = [
  'elkhorn-coral',
  'pillar-coral',
  'finger-coral',
  'lettuce-coral',
  'fire-coral',
  'sea-whip',
  'common-dolphin',
  'striped-dolphin',
  'indo-pacific-humpback-dolphin',
  'ringed-seal',
  'sei-whale',
  'brydes-whale',
];

const BATCH15_IDS = [
  'pelican',
  'seagull',
  'greater-flamingo',
  'grey-heron',
  'great-egret',
  'osprey',
];

const BATCH14_IDS = [
  'crown-of-thorns-starfish',
  'nautilus',
  'european-lobster',
  'american-lobster',
  'norway-lobster',
  'king-crab',
];

const BATCH13_IDS = [
  'common-cuttlefish',
  'blue-crab',
  'shrimp',
  'moray-eel',
  'firefly-squid',
  'european-eel',
  'conger-eel',
  'indian-ocean-squid',
];

const BATCH12_IDS = [
  'adelie-penguin',
  'gentoo-penguin',
  'lined-seahorse',
  'black-lionfish',
  'zebra-clownfish',
  'saltwater-crocodile',
  'marine-iguana',
  'rock-lobster',
  'yellowfin-tuna',
  'black-marlin',
];

const BATCH11_IDS = [
  'goblin-shark',
  'mandarin-fish',
  'coral-grouper',
  'royal-gramma',
  'turbot',
  'mako-shark',
  'cownose-ray',
  'bluespotted-stingray',
  'whitetip-reef-shark',
  'harbor-porpoise',
  'spotted-lagoon-jellyfish',
  'harp-seal',
];

const BATCH10_IDS = [
  'cardinalfish',
  'red-snapper',
  'snapper',
  'mackerel',
  'atlantic-mackerel',
  'halibut',
  'giant-grouper',
  'green-humphead-parrotfish',
  'sailfin-tang',
  'powder-blue-tang',
  'bicolor-dottyback',
  'angelfish',
];

const BATCH9_IDS = [
  'clownfish',
  'lionfish',
  'butterflyfish',
  'copperband-butterflyfish',
  'yellow-tang',
  'blue-tang',
  'pufferfish',
  'boxfish',
  'blobfish',
  'parrotfish',
  'moorish-idol',
  'humphead-wrasse',
];

const BATCH8_IDS = [
  'giant-kelp',
  'tube-sponge',
  'seagrass',
  'sargassum',
  'polar-bear',
  'weddell-seal',
  'minke-whale',
  'weedy-seadragon',
  'pygmy-seahorse',
  'flatback-turtle',
  'olive-ridley',
  'kemps-ridley',
];

const BATCH7_IDS = [
  'vampire-squid',
  'portuguese-man-of-war',
  'viperfish',
  'gulper-eel',
  'giant-isopod',
  'fin-whale',
  'gray-whale',
  'leafy-seadragon',
  'lions-mane-jellyfish',
  'walrus',
  'leopard-seal',
  'bowhead-whale',
];

const BATCH6_IDS = [
  'starfish',
  'sea-anemone',
  'brittle-star',
  'sea-squirt',
  'hermit-crab',
  'sponge',
  'giant-tube-worm',
  'feather-duster-worm',
  'sea-pen',
  'sea-lettuce',
  'coralline-algae',
  'kelp',
];

const BATCH5_IDS = [
  'pilot-whale',
  'marlin',
  'dolphinfish',
  'king-penguin',
  'penguin',
  'grey-seal',
  'elephant-seal',
  'hawksbill-turtle',
  'leatherback-turtle',
  'spinner-dolphin',
  'rissos-dolphin',
  'green-sea-turtle',
];

const BATCH4_IDS = [
  'bluefin-tuna',
  'swordfish',
  'barracuda',
  'flying-fish',
  'ocean-sunfish',
  'basking-shark',
  'tiger-shark',
  'hammerhead-shark',
  'eagle-ray',
  'stingray',
  'nurse-shark',
  'lemon-shark',
];

const BATCH3_IDS = [
  'staghorn-coral',
  'brain-coral',
  'table-coral',
  'sea-fan-coral',
  'mushroom-coral',
  'bubble-coral',
  'giant-clam',
  'sea-urchin',
  'nudibranch',
  'sea-cucumber',
  'spiny-lobster',
  'grouper',
];

const BATCH2_IDS = [
  'humpback-whale',
  'beluga-whale',
  'narwhal',
  'bottlenose-dolphin',
  'california-sea-lion',
  'harbor-seal',
  'sea-otter',
  'dugong',
  'emperor-penguin',
  'grey-reef-shark',
  'blacktip-reef-shark',
  'loggerhead-turtle',
];

const LOWPOLY_IDS = [
  'whale',
  'sperm-whale',
  'orca',
  'shark',
  'whale-shark',
  'manta-ray',
  'turtle',
  'jellyfish',
  'anglerfish',
  'colossal-squid',
  'common-octopus',
  'seahorse',
];

test('all four coral species point at dedicated GLB models', () => {
  for (const id of CORAL_IDS) {
    const model = getSpecies3DModel(id);
    assert.ok(model, `${id} should have a dedicated model`);
    assert.equal(model.placeholder, false);
    assert.equal(model.type, 'coral');
    assert.ok(model.modelName);
    assert.ok(model.credit);
    assert.ok(model.license);
    assert.ok(model.source);

    const file = path.join(root, 'public', model.model.replace(/^\//, ''));
    assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
    assert.ok(fs.statSync(file).size > 1_000_000, `${id} GLB should contain the scan`);
  }
});

test('all 12 hero species point at dedicated CC0 low-poly GLBs', () => {
  for (const id of LOWPOLY_IDS) {
    const model = getSpecies3DModel(id);
    assert.ok(model, `${id} should have a dedicated model`);
    assert.equal(model.placeholder, false);
    assert.equal(model.license, 'CC0 1.0');
    assert.ok(model.modelName);
    assert.ok(model.credit);
    assert.ok(model.source.startsWith('https://3dassets.dev/'));

    const file = path.join(root, 'public', model.model.replace(/^\//, ''));
    assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
    assert.ok(fs.statSync(file).size > 10_000, `${id} GLB should not be empty`);
  }
});

test('species without a dedicated asset still fall back to placeholder geometry', () => {
  assert.equal(getSpecies3DModel('fish'), null);
  assert.equal(getSpecies3DModel('not-a-real-species'), null);
  assert.equal(species3DData.shark.placeholder, false);
});

test('coral model attribution files are shipped', () => {
  assert.ok(fs.existsSync(path.join(root, 'public', 'models', 'LICENSE-Dina3D.txt')));
  assert.ok(fs.existsSync(path.join(root, 'public', 'models', 'ATTRIBUTION.md')));
  assert.ok(fs.existsSync(path.join(root, 'public', 'models', 'LICENSE-CC0.txt')));
});

test('all four coral AR entries point at the same dedicated GLBs', async () => {
  const { getARModelData, getARModelInfo } = await import('../src/data/arModels.js');
  for (const id of CORAL_IDS) {
    const data = getARModelData(id);
    assert.ok(data, `${id} should have AR data`);
    assert.equal(data.placeholder, false);
    assert.ok(data.modelPath.endsWith(`${id}.glb`) || data.modelPath.includes(`${id}.glb`));
    const file = path.join(root, 'public', data.modelPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(file), `${id} AR GLB should exist at ${file}`);
    assert.ok(getARModelInfo(id));
  }
});

test('all 12 hero species have dedicated AR GLBs too', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of LOWPOLY_IDS) {
    const data = getARModelData(id);
    assert.ok(data, `${id} should have AR data`);
    assert.equal(data.placeholder, false);
    assert.ok(data.modelPath.includes(`${id}.glb`));
    const file = path.join(root, 'public', data.modelPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(file), `${id} AR GLB should exist at ${file}`);
  }
});


test('second batch of 12 species has dedicated 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH2_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('third batch of reef species has dedicated 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH3_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('fourth batch of pelagic fish and rays has dedicated 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH4_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('fifth batch of marine mammals, penguins and turtles has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH5_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('sixth batch of reef invertebrates and algae has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH6_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('seventh batch of deep-sea and polar species has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH7_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('eighth batch of plants, polar and representative species has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH8_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('ninth batch of Poly Pizza reef fish has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH9_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.match(model.credit, /Quaternius/);
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('tenth batch of Poly Pizza fish has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH10_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.match(model.credit, /Quaternius/);
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('eleventh batch adds twelve new species with 3D and AR GLBs', async () => {
  const { speciesData } = await import('../src/data/speciesData.js');
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH11_IDS) {
    assert.ok(speciesData.some((species) => species.id === id), `${id} should exist in species data`);
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twelfth batch adds new species and models for existing species', async () => {
  const { speciesData } = await import('../src/data/speciesData.js');
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH12_IDS) {
    assert.ok(speciesData.some((species) => species.id === id), `${id} should exist in species data`);
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('thirteenth batch of CC-BY invertebrates has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH13_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC-BY 3.0');
    assert.match(model.credit, /Poly by Google/);
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('fourteenth batch of larger invertebrates has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH14_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('fifteenth batch of coastal birds has 3D and AR GLBs', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH15_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('sixteenth batch adds coral and representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH16_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.equal(model.license, 'CC0 1.0');
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('seventeenth batch adds ten representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH17_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('eighteenth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH18_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('nineteenth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH19_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twentieth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH20_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-first batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH21_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-second batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH22_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-third batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH23_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-fourth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH24_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-fifth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH25_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-sixth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH26_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-seventh batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH27_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-eighth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH28_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('twenty-ninth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH29_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('thirtieth batch adds twelve representative species models', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH30_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});


test('thirty-first batch completes the 3D catalogue', async () => {
  const { getARModelData } = await import('../src/data/arModels.js');
  for (const id of BATCH31_IDS) {
    const model = getSpecies3DModel(id);
    const arModel = getARModelData(id);
    assert.ok(model, `${id} should have a 3D model`);
    assert.ok(arModel, `${id} should have an AR model`);
    assert.ok(['CC0 1.0', 'CC-BY 3.0'].includes(model.license));
    assert.equal(arModel.placeholder, false);

    for (const data of [model, arModel]) {
      const modelPath = data.model || data.modelPath;
      const file = path.join(root, 'public', modelPath.replace(/^\//, ''));
      assert.ok(fs.existsSync(file), `${id} GLB should exist at ${file}`);
      assert.ok(fs.statSync(file).size > 10_000);
    }
  }
});
