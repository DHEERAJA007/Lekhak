const PROVIDERS = {
  claude: { keyVar: 'ANTHROPIC_API_KEY', defaultModel: 'claude-haiku-5-5' },
  openai: { keyVar: 'OPENAI_API_KEY', defaultModel: 'gpt-4o-mini' },
  gemini: { keyVar: 'GEMINI_API_KEY', defaultModel: 'gemini-3.5-flash-lite' },
};

function clean(value) {
  const v = (value || '').trim();
  if (!v || v.startsWith('your-') || v === 'changeme') return '';
  return v;
}

function loadConfig(env = process.env) {
  const port = Number.parseInt(env.PORT, 10) || 3000;
  const provider = clean(env.LLM_PROVIDER).toLowerCase() || 'none';
  const info = PROVIDERS[provider];

  const llm = {
    provider: info ? provider : 'none',
    apiKey: info ? clean(env[info.keyVar]) : '',
    keyVar: info ? info.keyVar : null,
    model: info ? clean(env.LLM_MODEL) || info.defaultModel : null,
  };
  llm.backupKey = provider === 'gemini' ? clean(env.GEMINI_API_KEY_BACKUP) : '';
  if (!llm.apiKey && llm.backupKey) [llm.apiKey, llm.backupKey] = [llm.backupKey, ''];
  llm.enabled = Boolean(llm.apiKey);
  llm.paid = ['1', 'true', 'yes'].includes(clean(env.LLM_PAID).toLowerCase());

  const trustProxy = ['1', 'true', 'yes'].includes(clean(env.TRUST_PROXY).toLowerCase());
  return { port, llm, trustProxy };
}

function publicStatus(config) {
  const { provider, enabled, keyVar, model, paid = false } = config.llm;
  let message;
  if (enabled) {
    message = `Using ${provider} (${model}) to find details.`;
  } else if (provider === 'none') {
    message = 'API key not set. Using simple mode to find details.';
  } else {
    message = `API key not set (${keyVar}). Using simple mode to find details.`;
  }
  return { llm: { provider, enabled, paid: enabled && paid, model: enabled ? model : null, message } };
}

export { loadConfig, publicStatus, PROVIDERS };
