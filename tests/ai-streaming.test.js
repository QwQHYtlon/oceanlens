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

test('SSE parser handles split chunks, comments, CRLF and malformed events', async () => {
  const { createSseParser, readSseStream } = await import('../src/utils/sse.js');

  const seen = [];
  const parser = createSseParser((event) => seen.push(event));
  parser.feed('data: {"type":"del');
  parser.feed('ta","text":"太"}\n\n: ping\n\ndata: {"type":"delta","text":"陽"}\r');
  parser.feed('\n\r\nnot data\n\n');
  parser.feed('data: "just a string"\n\n');
  parser.feed('data: {"type":"done","model":"deepseek-chat"}\n\n');
  parser.end();

  assert.deepEqual(seen, [
    { type: 'delta', text: '太' },
    { type: 'delta', text: '陽' },
    { type: 'done', model: 'deepseek-chat' },
  ]);

  const stream = makeStreamResponse([
    sse({ type: 'delta', text: '你' }),
    sse({ type: 'delta', text: '好' }),
    ': keep-alive\n\n',
    sse({ type: 'done', model: 'model-x' }),
  ]);
  const events = [];
  await readSseStream(stream.body, (event) => events.push(event));
  assert.equal(events.filter((event) => event.type === 'delta').map((event) => event.text).join(''), '你好');
  assert.equal(events.at(-1).model, 'model-x');
});

test('aiService.sendMessageStream streams deltas and falls back for JSON/demo paths', async () => {
  const { aiService, AiServiceError } = await import('../src/services/aiService.js');
  const originalFetch = globalThis.fetch;

  try {
    let requestBody;
    let requestHeaders;
    globalThis.fetch = async (_url, options) => {
      requestBody = JSON.parse(options.body);
      requestHeaders = options.headers;
      return makeStreamResponse([
        sse({ type: 'delta', text: '深海' }),
        sse({ type: 'delta', text: '沒有陽光。' }),
        sse({ type: 'done', model: 'deepseek-chat' }),
      ]);
    };

    const deltas = [];
    let progress = '';
    const result = await aiService.sendMessageStream('為什麼深海沒有陽光？', [], {
      onDelta: (_delta, fullText) => {
        deltas.push(fullText);
        progress = fullText;
      },
    });

    assert.equal(requestBody.stream, true);
    assert.match(requestHeaders.Accept, /text\/event-stream/);
    assert.deepEqual(deltas, ['深海', '深海沒有陽光。']);
    assert.equal(progress, '深海沒有陽光。');
    assert.equal(result.response, '深海沒有陽光。');
    assert.equal(result.streamed, true);
    assert.equal(result.isDemo, false);

    // JSON response (provider ignored stream:true) still resolves.
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          success: true,
          response: '完整 JSON 回覆。',
          blocked: false,
          model: 'deepseek-chat',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    const jsonResult = await aiService.sendMessageStream('珊瑚是什麼？', []);
    assert.equal(jsonResult.response, '完整 JSON 回覆。');
    assert.equal(jsonResult.streamed, false);

    // Stream-level error event carries the error code and partial text.
    globalThis.fetch = async () =>
      makeStreamResponse([
        sse({ type: 'delta', text: '部分內容' }),
        sse({ type: 'error', code: 'AI_STREAM_ERROR', message: 'AI 回覆中斷，請稍後再試。' }),
      ]);
    await assert.rejects(
      () => aiService.sendMessageStream('為什麼深海沒有陽光？', []),
      (error) => {
        assert.ok(error instanceof AiServiceError);
        assert.equal(error.code, 'AI_STREAM_ERROR');
        assert.equal(error.partialText, '部分內容');
        return true;
      },
    );

    // Local vite preview has no API route: fall back to the curated demo path.
    globalThis.fetch = async () =>
      new Response('<html>not found</html>', {
        status: 404,
        headers: { 'content-type': 'text/html' },
      });
    const demoResult = await aiService.sendMessageStream('為什麼深海沒有陽光？', []);
    assert.equal(demoResult.isDemo, true);
    assert.ok(demoResult.response.length > 20);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('chat API streams upstream SSE through the OceanLens delta protocol', async () => {
  process.env.DEEPSEEK_API_KEY = 'test-key';
  const { default: handler } = await import('../api/chat.js');
  const originalFetch = globalThis.fetch;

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
      writeHead(status, headers = {}) {
        this.statusCode = status;
        for (const [key, value] of Object.entries(headers)) this.headers[key.toLowerCase()] = value;
        return this;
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

  const createReq = (body, ip) => ({
    method: 'POST',
    body,
    headers: { 'x-forwarded-for': ip },
    socket: { remoteAddress: ip },
  });

  try {
    let upstreamRequest;
    globalThis.fetch = async (_url, options) => {
      upstreamRequest = JSON.parse(options.body);
      return makeStreamResponse([
        'data: {"model":"deepseek-chat","choices":[{"delta":{"content":"珊',
        '瑚"}}]}\n\n: keep-alive\n\n',
        sse({ model: 'deepseek-chat', choices: [{ delta: { content: '是動物。' } }] }),
        'data: [DONE]\n\n',
      ]);
    };

    const res = createRes();
    await handler(
      createReq({ message: '珊瑚是動物還是植物？', stream: true }, '198.51.100.10'),
      res,
    );

    assert.equal(upstreamRequest.stream, true);
    assert.equal(res.statusCode, 200);
    assert.match(res.headers['content-type'], /text\/event-stream/);
    assert.match(res.headers['cache-control'], /no-cache/);
    assert.equal(res.headers['x-accel-buffering'], 'no');

    const events = res.body
      .split('\n\n')
      .filter((block) => block.startsWith('data:'))
      .map((block) => JSON.parse(block.slice(5).trim()));
    assert.deepEqual(
      events.filter((event) => event.type === 'delta').map((event) => event.text),
      ['珊瑚', '是動物。'],
    );
    assert.equal(events.at(-1).type, 'done');
    assert.equal(events.at(-1).model, 'deepseek-chat');
    assert.equal(res.writableEnded, true);

    // Upstream error event becomes a generic error event, not raw provider data.
    globalThis.fetch = async () =>
      makeStreamResponse([
        sse({ error: { message: 'secret upstream detail' } }),
      ]);
    const errorRes = createRes();
    await handler(createReq({ message: '珊瑚是什麼？', stream: true }, '198.51.100.11'), errorRes);
    const errorEvents = errorRes.body
      .split('\n\n')
      .filter((block) => block.startsWith('data:'))
      .map((block) => JSON.parse(block.slice(5).trim()));
    assert.equal(errorEvents.at(-1).type, 'error');
    assert.equal(errorEvents.at(-1).code, 'AI_STREAM_ERROR');
    assert.doesNotMatch(errorRes.body, /secret upstream detail/);

    // Non-stream clients still receive the original JSON shape.
    globalThis.fetch = async (_url, options) => {
      assert.equal(JSON.parse(options.body).stream, false);
      return new Response(
        JSON.stringify({
          model: 'deepseek-chat',
          choices: [{ message: { content: '一般 JSON 回覆。' } }],
          usage: { total_tokens: 12 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    };
    const jsonRes = createRes();
    await handler(createReq({ message: '珊瑚是什麼？' }, '198.51.100.12'), jsonRes);
    const jsonPayload = JSON.parse(jsonRes.body);
    assert.equal(jsonPayload.success, true);
    assert.equal(jsonPayload.response, '一般 JSON 回覆。');
    assert.equal(jsonPayload.usage.total_tokens, 12);

    // Off-topic questions stay JSON even when the client asked for a stream.
    globalThis.fetch = async () => {
      throw new Error('off-topic requests must not call the provider');
    };
    const blockedRes = createRes();
    await handler(
      createReq({ message: '今天股市會漲嗎？', stream: true }, '198.51.100.13'),
      blockedRes,
    );
    const blockedPayload = JSON.parse(blockedRes.body);
    assert.equal(blockedPayload.blocked, true);
    assert.equal(blockedPayload.success, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('streaming UI wires cursors, progress and abort handling', () => {
  const aiPage = read('src/pages/AI.jsx');
  const message = read('src/components/ChatMessage/ChatMessage.jsx');
  const messageCss = read('src/components/ChatMessage/ChatMessage.css');
  const service = read('src/services/aiService.js');
  const api = read('api/chat.js');

  assert.match(aiPage, /sendMessageStream/);
  assert.match(aiPage, /streamingText/);
  assert.match(aiPage, /onDelta/);
  assert.match(aiPage, /isStreaming/);
  assert.match(aiPage, /AbortController/);
  assert.match(aiPage, /partialText/);
  assert.match(message, /isStreaming/);
  assert.match(message, /chat-message__cursor/);
  assert.match(messageCss, /chat-cursor-blink/);
  assert.match(service, /readSseStream/);
  assert.match(service, /text\/event-stream/);
  assert.match(api, /text\/event-stream/);
  assert.match(api, /streamUpstreamToSse/);
  assert.match(api, /X-Accel-Buffering/);
});
