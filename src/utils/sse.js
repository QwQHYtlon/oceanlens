// Minimal Server-Sent Events parser for OceanLens' chat stream. Each event is
// a single-line JSON object in a `data:` field; comments and other fields are
// ignored. It deliberately handles chunks split in the middle of an event.

export const createSseParser = (onEvent) => {
  let buffer = '';

  const dispatchBlock = (block) => {
    if (!block) return;
    const dataLines = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).replace(/^ /, ''));
    if (dataLines.length === 0) return;

    const raw = dataLines.join('\n').trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') onEvent(parsed);
    } catch {
      // A malformed event should not tear down an otherwise healthy stream.
    }
  };

  return {
    feed(chunk) {
      if (!chunk) return;
      buffer += String(chunk).replace(/\r\n/g, '\n');
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        dispatchBlock(block);
        boundary = buffer.indexOf('\n\n');
      }
    },
    end() {
      if (buffer.trim()) dispatchBlock(buffer);
      buffer = '';
    },
  };
};

export const readSseStream = async (body, onEvent) => {
  if (!body?.getReader) throw new Error('Response body is not a readable stream.');
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const parser = createSseParser(onEvent);

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    parser.feed(decoder.decode(value, { stream: true }));
  }
  parser.feed(decoder.decode());
  parser.end();
};
