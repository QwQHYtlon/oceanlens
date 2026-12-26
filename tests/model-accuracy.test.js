import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('model accuracy summary reflects the current 356-species catalogue', async () => {
  const { MODEL_ACCURACY_SUMMARY, getModelAccuracy, getSpeciesModelAccuracy } =
    await import('../src/utils/modelAccuracy.js');

  assert.deepEqual(MODEL_ACCURACY_SUMMARY, {
    total: 356,
    scan: 4,
    dedicated: 150,
    representative: 202,
    placeholder: 0,
    uniqueModels: 150,
    sharedModels: 67,
  });

  const manatee = getSpeciesModelAccuracy('manatee');
  assert.equal(manatee.key, 'representative');
  assert.equal(manatee.reference, 'Dugong');
  assert.match(manatee.referenceText, /Dugong/);

  const coral = getSpeciesModelAccuracy('coral');
  assert.equal(coral.key, 'scan');

  const anglerfish = getSpeciesModelAccuracy('anglerfish');
  assert.equal(anglerfish.key, 'dedicated');

  const missing = getModelAccuracy(null);
  assert.equal(missing.key, 'placeholder');
  assert.equal(missing.label, '示意模型');
});

test('accuracy badges, filters and AR disclosures are wired into the UI', () => {
  const viewer = read('src/components/3d/MarineCreatureViewer.jsx');
  const gallery = read('src/pages/ModelGallery.jsx');
  const arHub = read('src/pages/ARHub.jsx');
  const arScene = read('src/components/ar/ARScene.jsx');
  const arInfo = read('src/components/ar/ARInfoCard.jsx');

  assert.match(viewer, /getModelAccuracy/);
  assert.match(viewer, /creature-viewer__accuracy-badge/);
  assert.match(viewer, /展示比例已正規化，非真實尺寸/);
  assert.match(viewer, /data-model-accuracy/);

  assert.match(gallery, /MODEL_ACCURACY_SUMMARY/);
  assert.match(gallery, /accuracyFilter/);
  assert.match(gallery, /data-accuracy-filter/);
  assert.match(gallery, /掃描標本/);
  assert.match(gallery, /代表模型/);

  assert.match(arHub, /getSpeciesModelAccuracy/);
  assert.match(arHub, /ar-hub__accuracy/);

  assert.match(arScene, /getSpeciesModelAccuracy/);
  assert.match(arInfo, /modelAccuracy/);
  assert.match(arInfo, /ar-info-card__accuracy/);
  assert.match(arInfo, /展示比例非真實尺寸/);
});
