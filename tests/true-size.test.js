import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('species size text parses into comparable metres', async () => {
  const {
    formatComparisonRange,
    formatViewingDistance,
    getComparisonLayout,
    getSizeReference,
    getTrueSizeViewDistance,
    parseSpeciesSize,
  } = await import('../src/utils/speciesSize.js');

  const manatee = parseSpeciesSize('2.5-4m');
  assert.equal(manatee.usable, true);
  assert.equal(manatee.minMeters, 2.5);
  assert.equal(manatee.maxMeters, 4);
  assert.equal(manatee.comparisonMeters, 4);
  assert.equal(manatee.label, '體長');
  assert.equal(formatComparisonRange(manatee), '2.5 m–4 m');

  const whale = parseSpeciesSize('24-30m');

  const kelp = parseSpeciesSize('可達60m', '巨藻');
  assert.equal(kelp.label, '藻體長度');
  assert.equal(kelp.comparisonMeters, 60);
  assert.equal(whale.comparisonMeters, 30);

  const manta = parseSpeciesSize('翼展4-7m');
  assert.equal(manta.label, '翼展');
  assert.equal(manta.comparisonMeters, 7);

  const kingCrab = parseSpeciesSize('腿展可達1.8m');
  assert.equal(kingCrab.label, '腿展');
  assert.equal(kingCrab.comparisonMeters, 1.8);

  const manOfWar = parseSpeciesSize('觸手可達50m');
  assert.equal(manOfWar.label, '觸手長度');
  assert.equal(manOfWar.comparisonMeters, 50);

  const mixedUnits = parseSpeciesSize('2cm-2m');
  assert.equal(mixedUnits.minMeters, 0.02);
  assert.equal(mixedUnits.maxMeters, 2);

  const tiny = parseSpeciesSize('1-2mm');
  assert.equal(tiny.minMeters, 0.001);
  assert.equal(tiny.maxMeters, 0.002);

  for (const colony of ['微米-數公里', '可達數公里', '微米級', '0.1mm-數cm', '10cm-數公尺', '數公分']) {
    const parsed = parseSpeciesSize(colony);
    assert.equal(parsed.usable, false, colony);
    assert.equal(parsed.comparisonMeters, null, colony);
  }

  const refHuman = getSizeReference(manatee);
  assert.equal(refHuman.key, 'human');
  assert.equal(refHuman.meters, 1.7);

  const clownfish = parseSpeciesSize('5-10cm');
  assert.equal(getSizeReference(clownfish).key, 'ruler-30');

  const copepod = parseSpeciesSize('1-2mm');
  assert.equal(getSizeReference(copepod).key, 'ruler-3mm');

  const manateeLayout = getComparisonLayout(manatee, refHuman);
  assert.equal(manateeLayout.displayPerMeter, 0.6);
  assert.equal(manateeLayout.animalGroupScale, 1.2);
  assert.equal(manateeLayout.referenceDisplayHeight, 1.02);

  const clownfishRef = getSizeReference(clownfish);
  const clownfishLayout = getComparisonLayout(clownfish, clownfishRef);
  assert.equal(clownfishLayout.animalGroupScale, 0.4);
  assert.equal(clownfishLayout.referenceDisplayHeight, 2.4);

  const arDistance = getTrueSizeViewDistance(4);
  assert.ok(arDistance > 8 && arDistance < 10);
  assert.ok(getTrueSizeViewDistance(30) > 60);
  assert.equal(getTrueSizeViewDistance(0.002), 0.9);
  assert.equal(getTrueSizeViewDistance(0), null);

  assert.equal(formatViewingDistance(8.92), '8.9 m');
  assert.equal(formatViewingDistance(64.9), '65 m');
});

test('true-size comparison is wired into the 3D viewer and AR', () => {
  const viewer = read('src/components/3d/MarineCreatureViewer.jsx');
  const reference = read('src/components/3d/SizeReference.jsx');
  const arScene = read('src/components/ar/ARScene.jsx');
  const arControls = read('src/components/ar/ARControls.jsx');
  const arInfo = read('src/components/ar/ARInfoCard.jsx');
  const controller = read('src/components/ar/PlaneARController.jsx');

  assert.match(viewer, /parseSpeciesSize/);
  assert.match(viewer, /getComparisonLayout/);
  assert.match(viewer, /data-size-mode/);
  assert.match(viewer, /creature-viewer__compare-toggle/);
  assert.match(viewer, /SizeReference/);
  assert.match(viewer, /COMPARE_CAMERA/);
  assert.match(viewer, /真實尺寸對照/);
  assert.match(reference, /1\.7/);
  assert.match(reference, /RulerReference/);

  assert.match(arScene, /trueSizeViewDistance/);
  assert.match(arScene, /onToggleTrueSize/);
  assert.match(arScene, /data-ar-true-size/);
  assert.match(arControls, /Real Size/);
  assert.match(arControls, /onToggleTrueSize/);
  assert.match(arInfo, /1:1 真實尺寸/);
  assert.match(controller, /setTrueSize/);
  assert.match(controller, /trueSizeAnchorScale/);
  assert.match(controller, /getTrueSizeViewDistance/);
  assert.match(controller, /exitTrueSize/);
});

test('skinned models keep their skeleton after scaling on the wrapper', () => {
  const viewer = read('src/components/3d/MarineCreatureViewer.jsx');
  // Skinned meshes must not be detached from their original bones by a plain
  // scene.clone(); their transforms are applied with wrapper groups instead.
  assert.match(viewer, /isSkinnedMesh/);
  assert.match(viewer, /hasSkinnedMesh \? scene : scene\.clone\(true\)/);
  assert.match(viewer, /<group position=\{fit\.offset\}>/);
});
