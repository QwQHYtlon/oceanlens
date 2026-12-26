import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const size = (path) => fs.statSync(new URL(`../${path}`, import.meta.url)).size;

test('home hero defers 3D on phones and ships lightweight mobile assets', () => {
  const home = read('src/pages/Home.jsx');
  const css = read('src/pages/Home.css');
  const html = read('index.html');
  const globalCss = read('src/styles/global.css');

  assert.match(home, /canAutoLoadHero3D/);
  assert.match(home, /matchMedia\('\(max-width: 768px\)'\)/);
  assert.match(home, /prefers-reduced-motion/);
  assert.match(home, /saveData/);
  assert.match(home, /home-hero__stage-poster/);
  assert.match(home, /載入互動 3D 模型/);
  assert.match(home, /humpback-whale-mobile/);
  assert.match(home, /setLoadHero3D\(true\)/);
  assert.doesNotMatch(home, /heroOceanImage/);

  assert.match(css, /ocean-reef-mobile\.jpg/);
  assert.match(css, /home-hero__stage-poster/);
  assert.match(css, /home-hero__particles\s*\{\s*display: none;/);
  assert.match(globalCss, /backdrop-filter: none !important/);

  assert.ok(size('src/assets/home/ocean-reef-mobile.jpg') < 100_000);
  assert.ok(size('src/assets/home/humpback-whale-mobile.jpg') < 60_000);
  assert.ok(
    size('src/assets/home/ocean-reef-mobile.jpg') < size('src/assets/home/ocean-reef.jpg') / 2,
  );

  // Inter stays as the Latin face; Chinese falls back to native OS fonts instead
  // of downloading ~1.5 MB of Noto Sans TC unicode subsets from Google Fonts.
  assert.match(html, /family=Inter:wght@300\.\.800&display=swap/);
  assert.doesNotMatch(html, /Noto\+Sans\+TC/);
  const vars = read('src/styles/variables.css');
  assert.match(vars, /--font-body: 'Inter', 'PingFang TC', 'Noto Sans TC', 'Microsoft JhengHei'/);
  assert.match(vars, /--font-heading: 'Inter', 'PingFang TC', 'Noto Sans TC', 'Microsoft JhengHei'/);
});
