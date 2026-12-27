import test from 'node:test';
import assert from 'node:assert/strict';

const textFields = [
  'name', 'englishName', 'depth', 'habitat', 'category', 'description',
  'detailedDescription', 'size', 'diet', 'conservation',
];
const allowedConservation = new Set([
  '無危', '近危', '易危', '瀕危', '極危', '資料不足', '普遍', '極度瀕危',
]);
const allowedRanks = new Set([
  'species', 'genus', 'family', 'subfamily', 'tribe', 'order', 'suborder', 'class',
  'subclass', 'infraclass', 'phylum', 'subphylum', 'superfamily',
]);

test('species copy is complete, Traditional Chinese and free of the known typos', async () => {
  const { speciesData } = await import('../src/data/speciesData.js');
  assert.equal(speciesData.length, 356);

  for (const record of speciesData) {
    for (const field of textFields) {
      assert.equal(typeof record[field], 'string', `${record.id}.${field}`);
      assert.ok(record[field].trim(), `${record.id}.${field} is empty`);
    }
    assert.equal(record.facts.length, 4, `${record.id} facts`);
    assert.equal(new Set(record.facts).size, 4, `${record.id} duplicate facts`);
    assert.ok(allowedConservation.has(record.conservation), `${record.id} conservation`);
  }

  const allText = speciesData
    .map((record) => [record.name, record.description, record.detailedDescription, ...record.facts].join(' '))
    .join('\n');

  for (const banned of [
    '大脑', '鳔', '鲛', '育儿袋', '鯨鯨的嘴巴', '虎鯨可以長達5公尺', '格陵蘭鯨',
    '正鰭', '沒有真正的牙齒', '力量相當於子彈', '唯一會行走的頭足類', '主要食珊瑚',
    '可以活達250年', '不會游泳，隨洋流漂流', '唯一雄性懷孕的動物', '沒有下巴和眼睛',
  ]) {
    assert.equal(allText.includes(banned), false, `copy still contains: ${banned}`);
  }

  // High-impact corrections that should stay applied.
  const byId = Object.fromEntries(speciesData.map((record) => [record.id, record]));
  assert.match(byId['humpback-whale'].description, /長達5公尺的胸鰭/);
  assert.match(byId['humpback-whale'].facts[0], /可達5公尺/);
  assert.match(byId['hawksbill-turtle'].description, /主要食海綿/);
  assert.match(byId['hawksbill-turtle'].facts[1], /主要食海綿/);
  assert.equal(byId['bonito'].name, '狐鰹');
  assert.equal(byId['wahoo'].name, '棘鰆');
  assert.equal(byId['blenny'].name, '䲁魚');
  assert.equal(byId['hagfish'].category, '魚類');
  assert.equal(byId['blue-ringed-octopus'].facts[0], '毒液含河豚毒素，毒性約為氰化物的1000倍');
  assert.match(byId['filefish'].description, /粗糙如銼刀/);
  assert.match(byId['flamboyant-cuttlefish'].description, /少數會行走的頭足類之一/);
  assert.match(byId['banded-sea-krait'].description, /黃唇青斑海蛇/);
  assert.equal(byId['black-sea-bream'].englishName, 'Blackhead Seabream');
  assert.equal(byId['giant-grouper'].conservation, '資料不足');
  assert.equal(byId['emperor-penguin'].conservation, '瀕危');
  assert.equal(byId['sei-whale'].conservation, '易危');
  assert.equal(byId['green-sea-turtle'].conservation, '無危');
  assert.equal(byId['mako-shark'].conservation, '瀕危');
});

test('scientific names cover the catalogue, use valid ranks and are unique at species rank', async () => {
  const { speciesData } = await import('../src/data/speciesData.js');
  const { speciesScientificNames, getSpeciesScientificName } = await import(
    '../src/data/speciesScientificNames.js'
  );

  const ids = new Set(speciesData.map((record) => record.id));
  const missing = speciesData.filter((record) => !speciesScientificNames[record.id]).map((record) => record.id);
  assert.deepEqual(missing, ['ice-algae']);
  assert.equal(Object.keys(speciesScientificNames).length, 355);
  assert.equal(getSpeciesScientificName('ice-algae'), null);
  for (const id of Object.keys(speciesScientificNames)) assert.ok(ids.has(id), `stale name key: ${id}`);

  const speciesRankNames = new Map();
  for (const [id, entry] of Object.entries(speciesScientificNames)) {
    assert.ok(entry.name.trim(), `${id} has an empty scientific name`);
    assert.ok(allowedRanks.has(entry.rank), `${id} rank ${entry.rank}`);
    if (entry.rank === 'species') {
      assert.match(entry.name, /^[A-Z][a-z]+ [a-z-]+$/, `${id} species name format: ${entry.name}`);
      assert.equal(speciesRankNames.has(entry.name), false, `duplicate species name: ${entry.name}`);
      speciesRankNames.set(entry.name, id);
    } else if (entry.rank === 'genus') {
      assert.match(entry.name, /^[A-Z][a-z]+$/, `${id} genus name format: ${entry.name}`);
    } else if (entry.rank === 'family') {
      assert.match(entry.name, /(idae|aceae)$/, `${id} family name format: ${entry.name}`);
    }
  }

  assert.deepEqual(speciesScientificNames['blackcap-basslet'], { name: 'Gramma melacara', rank: 'species' });
  assert.deepEqual(speciesScientificNames['north-pacific-right-whale'], { name: 'Eubalaena japonica', rank: 'species' });
  assert.deepEqual(speciesScientificNames['fireworks-jellyfish'], { name: 'Halitrephes maasi', rank: 'species' });
  assert.deepEqual(speciesScientificNames['goatfish'], { name: 'Mullidae', rank: 'family' });
  assert.deepEqual(speciesScientificNames['jellyfish'], { name: 'Medusozoa', rank: 'subphylum' });
  assert.deepEqual(speciesScientificNames['black-sea-bream'], { name: 'Acanthopagrus schlegelii', rank: 'species' });
  assert.deepEqual(speciesScientificNames['yellow-croaker'], { name: 'Larimichthys crocea', rank: 'species' });
  assert.deepEqual(speciesScientificNames['giant-clam'], { name: 'Tridacna gigas', rank: 'species' });
});

test('duplicate species records were repurposed without changing the 356-species catalogue', async () => {
  const { speciesData } = await import('../src/data/speciesData.js');
  const { speciesScientificNames } = await import('../src/data/speciesScientificNames.js');
  const { getSpecies3DModel } = await import('../src/data/species3D.js');
  const { getARModelData } = await import('../src/data/arModels.js');
  const { MODEL_ACCURACY_SUMMARY, getSpeciesModelAccuracy } = await import('../src/utils/modelAccuracy.js');

  const byId = Object.fromEntries(speciesData.map((record) => [record.id, record]));
  assert.equal(byId['royal-gamma'], undefined);
  assert.equal(byId['arctic-right-whale'], undefined);
  assert.equal(byId['blackcap-basslet'].name, '黑頂藍紋鱸');
  assert.equal(byId['north-pacific-right-whale'].name, '北太平洋露脊鯨');
  assert.equal(byId['north-pacific-right-whale'].conservation, '瀕危');

  assert.equal(getSpecies3DModel('blackcap-basslet').model, '/models/royal-gramma.glb');
  assert.equal(getSpecies3DModel('north-pacific-right-whale').model, '/models/bowhead-whale.glb');
  assert.ok(getARModelData('blackcap-basslet'));
  assert.ok(getARModelData('north-pacific-right-whale'));
  assert.equal(getSpeciesModelAccuracy('blackcap-basslet').key, 'representative');
  assert.equal(getSpeciesModelAccuracy('blackcap-basslet').reference, 'Royal Gramma');
  assert.equal(getSpeciesModelAccuracy('north-pacific-right-whale').key, 'representative');
  assert.equal(getSpeciesModelAccuracy('north-pacific-right-whale').reference, 'Bowhead Whale');

  assert.deepEqual(MODEL_ACCURACY_SUMMARY, {
    total: 356,
    scan: 4,
    dedicated: 149,
    representative: 203,
    placeholder: 0,
    uniqueModels: 150,
    sharedModels: 67,
  });
  assert.equal(Object.keys(speciesScientificNames).length, 355);
  assert.equal(new Set(speciesData.map((record) => record.id)).size, 356);
});
