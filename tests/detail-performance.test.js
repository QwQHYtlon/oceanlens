import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('species detail defers 3D on phones while keeping accuracy disclosure', () => {
  const detail = read('src/pages/SpeciesDetail.jsx');
  const teaser = read('src/components/3d/MarineCreatureTeaser.jsx');
  const css = read('src/components/3d/MarineCreatureViewer.css');

  assert.match(detail, /MarineCreatureTeaser/);
  assert.match(detail, /canAutoLoadDetail3D/);
  assert.match(detail, /matchMedia\('\(max-width: 768px\)'\)/);
  assert.match(detail, /loadDetail3D/);
  assert.match(detail, /setLoadDetail3D\(true\)/);
  assert.match(detail, /useReducedMotion/);

  assert.match(teaser, /data-viewer-teaser="true"/);
  assert.match(teaser, /creature-viewer__accuracy-badge/);
  assert.match(teaser, /getModelAccuracy/);
  assert.match(teaser, /modelConfig\.credit/);
  assert.match(teaser, /creature-viewer__teaser-cta/);
  assert.match(teaser, /載入互動 3D 模型/);
  assert.match(css, /creature-viewer__teaser-overlay/);
});

test('list pages provide h2 headings for species card h3s and axe checks best-practice rules', () => {
  const gallery = read('src/pages/ModelGallery.jsx');
  const species = read('src/pages/Species.jsx');
  const card = read('src/components/SpeciesCard/SpeciesCard.jsx');
  const a11y = read('e2e/a11y.spec.js');

  assert.match(card, /<h3 className="species-card__name">/);
  assert.match(gallery, /<h2 className="sr-only">3D 模型列表<\/h2>/);
  assert.match(species, /<h2 className="sr-only">海洋生物列表<\/h2>/);
  assert.match(a11y, /best-practice/);
});


test('AR hub defers its 3D preview on phones and keeps AR launch available', () => {
  const hub = read('src/pages/ARHub.jsx');
  const css = read('src/pages/ARHub.css');
  assert.match(hub, /canAutoLoadARPreview3D/);
  assert.match(hub, /data-ar-preview-mode/);
  assert.match(hub, /ar-hub__poster/);
  assert.match(hub, /載入互動 3D 預覽/);
  assert.match(hub, /matchMedia\('\(max-width: 768px\)'\)/);
  assert.match(hub, /setLoadPreview3D\(true\)/);
  assert.match(css, /ar-hub__poster-image/);
});


test('Explore defers its 3D ocean scene on phones behind a depth preview', () => {
  const explore = read('src/pages/Explore.jsx');
  const css = read('src/pages/Explore.css');
  assert.match(explore, /canAutoLoadExplore3D/);
  assert.match(explore, /loadScene3D/);
  assert.match(explore, /explore__preview/);
  assert.match(explore, /explore__preview-cta/);
  assert.match(explore, /載入 3D 海洋場景/);
  assert.match(explore, /setLoadScene3D\(true\)/);
  assert.match(explore, /PREVIEW_SPECIES_BY_TYPE/);
  assert.match(css, /explore__preview-cta/);
  assert.match(css, /padding: 8rem 1rem 16\.5rem/);
});
