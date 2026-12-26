import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const encoder = new TextEncoder();

const makeStreamResponse = (chunks) => {
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'content-type': 'text/event-stream; charset=utf-8' },
  });
};
const sse = (payload) => `data: ${JSON.stringify(payload)}\n\n`;

const createRes = () => {
  const chunks = [];
  const handlers = {};
  return {
    statusCode: 200,
    headers: {},
    writableEnded: false,
    destroyed: false,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    getHeader(name) {
      return this.headers[name.toLowerCase()];
    },
    write(chunk) {
      chunks.push(String(chunk));
      return true;
    },
    end(chunk) {
      if (chunk) chunks.push(String(chunk));
      this.writableEnded = true;
    },
    on(event, fn) {
      (handlers[event] ||= []).push(fn);
    },
    off() {},
    flushHeaders() {},
    get body() {
      return chunks.join('');
    },
  };
};

test('AI provider resolution supports DeepSeek and Zhipu with deterministic precedence', async () => {
  const { resolveAiProvider, normalizeApiKey } = await import('../api/aiProviders.js');

  assert.equal(normalizeApiKey('export ZHIPU_API_KEY="zhipu-secret"', 'ZHIPU_API_KEY'), 'zhipu-secret');
  assert.equal(normalizeApiKey('Bearer deepseek-secret'), 'deepseek-secret');

  const empty = resolveAiProvider({});
  assert.equal(empty.id, 'deepseek');
  assert.equal(empty.configured, false);
  assert.equal(empty.model, 'deepseek-chat');

  const zhipuOnly = resolveAiProvider({ ZHIPU_API_KEY: 'zhipu-secret' });
  assert.equal(zhipuOnly.id, 'zhipu');
  assert.equal(zhipuOnly.label, '智譜 GLM');
  assert.equal(zhipuOnly.model, 'glm-4-flash');
  assert.equal(zhipuOnly.apiUrl, 'https://open.bigmodel.cn/api/paas/v4/chat/completions');
  assert.equal(zhipuOnly.configured, true);

  // DeepSeek remains the default when both keys exist.
  const both = resolveAiProvider({ DEEPSEEK_API_KEY: 'ds', ZHIPU_API_KEY: 'zp' });
  assert.equal(both.id, 'deepseek');

  const explicit = resolveAiProvider({
    AI_PROVIDER: 'glm',
    DEEPSEEK_API_KEY: 'ds',
    ZHIPU_API_KEY: 'zhipu-secret',
    ZHIPU_MODEL: 'glm-4-plus',
    ZHIPU_API_URL: 'https://api.z.ai/api/paas/v4/chat/completions',
  });
  assert.equal(explicit.id, 'zhipu');
  assert.equal(explicit.model, 'glm-4-plus');
  assert.equal(explicit.apiUrl, 'https://api.z.ai/api/paas/v4/chat/completions');

  // Explicit provider wins even when its key is missing; it reports the right key name.
  const unconfiguredZhipu = resolveAiProvider({
    AI_PROVIDER: 'zhipu',
    DEEPSEEK_API_KEY: 'ds',
  });
  assert.equal(unconfiguredZhipu.id, 'zhipu');
  assert.equal(unconfiguredZhipu.configured, false);
  assert.equal(unconfiguredZhipu.keyEnvName, 'ZHIPU_API_KEY');
});

test('chat API uses the Zhipu endpoint/model and reports provider status without leaking the key', async () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;
  const { default: handler } = await import('../api/chat.js');

  try {
    process.env.AI_PROVIDER = 'zhipu';
    process.env.ZHIPU_API_KEY = 'export ZHIPU_API_KEY="zhipu-secret-value"';
    process.env.ZHIPU_MODEL = 'glm-4-plus';
    delete process.env.DEEPSEEK_API_KEY;

    const statusRes = createRes();
    await handler({ method: 'GET', headers: {} }, statusRes);
    const status = JSON.parse(statusRes.body);
    assert.equal(statusRes.statusCode, 200);
    assert.equal(status.configured, true);
    assert.equal(status.provider, 'zhipu');
    assert.equal(status.providerLabel, '智譜 GLM');
    assert.equal(status.model, 'glm-4-plus');
    assert.equal(status.streaming, true);
    assert.equal(JSON.stringify(status).includes('zhipu-secret-value'), false);

    let captured;
    globalThis.fetch = async (url, options) => {
      captured = { url, options, body: JSON.parse(options.body) };
      return makeStreamResponse([
        sse({ model: 'glm-4-plus', choices: [{ delta: { content: '深海' } }] }),
        sse({ model: 'glm-4-plus', choices: [{ delta: { content: '沒有陽光。' } }] }),
        'data: [DONE]\n\n',
      ]);
    };

    const streamRes = createRes();
    await handler(
      {
        method: 'POST',
        body: { message: '為什麼深海沒有陽光？', stream: true },
        headers: { 'x-forwarded-for': '198.51.100.51' },
        socket: { remoteAddress: '198.51.100.51' },
      },
      streamRes,
    );
    assert.equal(captured.url, 'https://open.bigmodel.cn/api/paas/v4/chat/completions');
    assert.equal(captured.options.headers.Authorization, 'Bearer zhipu-secret-value');
    assert.equal(captured.body.model, 'glm-4-plus');
    assert.equal(captured.body.stream, true);
    assert.equal(streamRes.statusCode, 200);

    const events = streamRes.body
      .split('\n\n')
      .filter((block) => block.startsWith('data:'))
      .map((block) => JSON.parse(block.slice(5).trim()));
    assert.equal(
      events.filter((event) => event.type === 'delta').map((event) => event.text).join(''),
      '深海沒有陽光。',
    );
    assert.equal(events.at(-1).type, 'done');
    assert.equal(events.at(-1).model, 'glm-4-plus');
    assert.equal(streamRes.body.includes('zhipu-secret-value'), false);

    // Missing key for the selected provider: fail clearly and name the env variable.
    delete process.env.ZHIPU_API_KEY;
    globalThis.fetch = async () => {
      throw new Error('must not call provider without a key');
    };
    const missingRes = createRes();
    await handler(
      {
        method: 'POST',
        body: { message: '珊瑚是什麼？' },
        headers: { 'x-forwarded-for': '198.51.100.52' },
        socket: { remoteAddress: '198.51.100.52' },
      },
      missingRes,
    );
    const missing = JSON.parse(missingRes.body);
    assert.equal(missingRes.statusCode, 503);
    assert.equal(missing.code, 'AI_NOT_CONFIGURED');
    assert.match(missing.message, /ZHIPU_API_KEY/);
  } finally {
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnv)) delete process.env[key];
    }
    Object.assign(process.env, originalEnv);
    globalThis.fetch = originalFetch;
  }
});

test('AI UI surface explains the active provider and keeps streaming copy', () => {
  const aiPage = read('src/pages/AI.jsx');
  const service = read('src/services/aiService.js');
  const api = read('api/chat.js');
  const providers = read('api/aiProviders.js');

  assert.match(providers, /ZHIPU_API_KEY/);
  assert.match(providers, /open\.bigmodel\.cn\/api\/paas\/v4\/chat\/completions/);
  assert.match(providers, /AI_PROVIDER/);
  assert.match(api, /resolveAiProvider/);
  assert.match(api, /providerLabel/);
  assert.match(service, /data\.providerLabel/);
  assert.match(aiPage, /providerLabel/);
  assert.match(aiPage, /智譜 GLM|providerName/);
});
