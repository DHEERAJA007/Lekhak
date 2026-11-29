// Reads all settings from environment variables.
// Everything is optional: with no .env file the app runs in "simple mode"
// (rule-based fact extraction) and the UI shows "API key not set".

const PROVIDERS = {
  claude: { keyVar: 'ANTHROPIC_API_KEY', defaultModel: 'claude-haiku-5-5' },
  openai: { keyVar: 'OPENAI_API_KEY', defaultModel: 'gpt-4o-mini' },
  gemini: { keyVar: 'GEMINI_API_KEY', defaultModel: 'gemini-2.5-flash' },
};

function clean(value) {
  const v = (value || '').trim();
  // Treat the placeholder values from .env.example as "not set".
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
  llm.enabled = Boolean(llm.apiKey);

  return { port, llm };
}

// What the browser is allowed to know. Never includes the key itself.
function publicStatus(config) {
  const { provider, enabled, keyVar, model } = config.llm;
  let message;
  if (enabled) {
    message = `Using ${provider} (${model}) to find details.`;
  } else if (provider === 'none') {
    message = 'API key not set. Using simple mode to find details.';
  } else {
    message = `API key not set (${keyVar}). Using simple mode to find details.`;
  }
  return { llm: { provider, enabled, model: enabled ? model : null, message } };
}

module.exports = { loadConfig, publicStatus, PROVIDERS };
