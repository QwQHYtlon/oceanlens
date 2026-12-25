import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('AR uses plane projection without image targets', () => {
  const scene = read('src/components/ar/ARScene.jsx');
  const controller = read('src/components/ar/PlaneARController.jsx');
  const arData = read('src/data/arModels.js');

  assert.match(scene, /PlaneARController/);
  assert.doesNotMatch(scene, /MindARController/);

  assert.match(controller, /immersive-ar/);
  assert.match(controller, /hit-test/);
  assert.match(controller, /requestHitTestSource/);
  assert.match(controller, /getUserMedia/);
  assert.match(controller, /USDZExporter/);
  assert.match(controller, /loadEightWallEngine/);
  assert.match(controller, /XR8\.Threejs\.xrScene/);
  assert.match(controller, /XR8\.XrController/);
  assert.match(read('src/lib/eightWall.js'), /@8thwall\/engine-binary/);
  assert.match(controller, /plane-ar__start-button/);
  assert.match(controller, /handleEightWallStart/);
  assert.match(controller, /const startCamera = \(\) =>/);
  assert.match(controller, /pointermove/);
  assert.match(controller, /anchor\.rotation\.y \+= dx \* 0\.012/);
  assert.match(controller, /updateMatrixWorld/);
  const exporter = read('src/lib/USDZExporter.js');
  assert.match(exporter, /Preliminary_AnchoringAPI/);
  assert.match(exporter, /preliminary:anchoring:type/);
  assert.match(exporter, /root\.addProperty/);
  assert.match(controller, /startQuickLook/);
  assert.match(controller, /rel="ar"/);
  assert.match(controller, /createAnchorSeabed/);
  assert.match(controller, /XRAnchor|requestHitTestSource/);

  assert.doesNotMatch(controller, /MindAR/);
  assert.doesNotMatch(controller, /imageTargetSrc/);
  assert.doesNotMatch(arData, /markerPath/);
  const indexHtml = read('index.html');
  assert.doesNotMatch(indexHtml, /MindAR|importmap/);
  assert.equal(fs.existsSync(path.join(root, 'public/ar/oceanlens-target.mind')), false);
  assert.equal(fs.existsSync(path.join(root, 'src/components/ar/MindARController.jsx')), false);
});
