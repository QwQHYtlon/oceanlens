import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('AI streaming exposes a Stop control that keeps the partial reply', () => {
  const page = read('src/pages/AI.jsx');
  const css = read('src/pages/AI.css');

  assert.match(page, /Square/);
  assert.match(page, /const handleStop = \(\) => \{/);
  assert.match(page, /streamAbortRef\.current\?\.abort\(\)/);
  assert.match(page, /const partial = streamingText\.trim\(\);/);
  assert.match(page, /createMessage\(partial \|\| '已停止生成。', false\)/);
  assert.match(page, /ai__send-btn--stop/);
  assert.match(page, /aria-label="停止生成回覆"/);
  assert.match(page, /isLoading \? \(\s*<button/);
  assert.match(page, /onClick=\{handleStop\}/);
  assert.match(css, /\.ai__send-btn--stop\s*\{/);
});
