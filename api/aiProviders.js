// AI provider configuration. Both DeepSeek and Zhipu BigModel expose an
// OpenAI-compatible chat-completions endpoint, so the same request/SSE mapping
// in api/chat.js works for either. Keys are read server-side at call time.

export const AI_PROVIDERS = {
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek',
    keyEnv: 'DEEPSEEK_API_KEY',
    modelEnv: 'DEEPSEEK_MODEL',
    urlEnv: 'DEEPSEEK_API_URL',
    defaultModel: 'deepseek-chat',
    defaultUrl: 'https://api.deepseek.com/chat/completions',
  },
  zhipu: {
    id: 'zhipu',
    label: '智譜 GLM',
    keyEnv: 'ZHIPU_API_KEY',
    modelEnv: 'ZHIPU_MODEL',
    urlEnv: 'ZHIPU_API_URL',
    defaultModel: 'glm-4-flash',
    defaultUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
  },
};

export const AI_PROVIDER_ALIASES = {
  deepseek: 'deepseek',
  zhipu: 'zhipu',
  'zhipu-ai': 'zhipu',
  bigmodel: 'zhipu',
  glm: 'zhipu',
  zai: 'zhipu',
  'z-ai': 'zhipu',
};

// Be tolerant of common environment-variable paste formats: quoted values,
// a leading `ZHIPU_API_KEY=` / `export ` line, or a `Bearer ` prefix.
export const normalizeApiKey = (value, envName = '') => {
  if (typeof value !== 'string') return '';
  let key = value.trim();
  if (envName) {
    key = key.replace(new RegExp(`^(?:export\\s+)?${envName}\\s*=\\s*`, 'i'), '').trim();
  }
  key = key.replace(/^['"]|['"]$/g, '').trim();
  key = key.replace(/^Bearer\s+/i, '').trim();
  return key;
};

/**
 * Resolve the active provider.
 *
 * Selection order:
 * 1. `AI_PROVIDER` (`deepseek` / `zhipu` — aliases such as `glm` work)
 * 2. Auto: DeepSeek when DEEPSEEK_API_KEY exists, else Zhipu when ZHIPU_API_KEY exists
 * 3. Default: DeepSeek (unconfigured, so the UI stays in demo mode)
 */
export const resolveAiProvider = (env = process.env) => {
  const rawRequested = typeof env?.AI_PROVIDER === 'string' ? env.AI_PROVIDER.trim() : '';
  const normalizedRequested = rawRequested.toLowerCase();
  let id = AI_PROVIDER_ALIASES[normalizedRequested];

  if (!id) {
    if (rawRequested) {
      // Unknown explicit value: fail safe with the default provider so the
      // status endpoint still reports a clear, deterministic configuration.
      id = 'deepseek';
    } else if (normalizeApiKey(env?.DEEPSEEK_API_KEY, 'DEEPSEEK_API_KEY')) {
      id = 'deepseek';
    } else if (normalizeApiKey(env?.ZHIPU_API_KEY, 'ZHIPU_API_KEY')) {
      id = 'zhipu';
    } else {
      id = 'deepseek';
    }
  }

  const definition = AI_PROVIDERS[id] ?? AI_PROVIDERS.deepseek;
  const apiKey = normalizeApiKey(env?.[definition.keyEnv], definition.keyEnv);
  const configuredModel = typeof env?.[definition.modelEnv] === 'string'
    ? env[definition.modelEnv].trim()
    : '';
  const configuredUrl = typeof env?.[definition.urlEnv] === 'string'
    ? env[definition.urlEnv].trim()
    : '';

  return {
    id: definition.id,
    label: definition.label,
    keyEnvName: definition.keyEnv,
    apiKey,
    configured: Boolean(apiKey),
    model: configuredModel || definition.defaultModel,
    apiUrl: configuredUrl || definition.defaultUrl,
    requestedProvider: normalizedRequested || null,
  };
};
