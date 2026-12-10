// Vocabulary and defaults for the prompt LLM connection: the LLM that turns
// chat context into an image prompt. Hand-written fork code.

/** Where image prompts are written. Stored in settings; do not change the values. */
export const promptLlmSources = Object.freeze({
    /** Upstream behaviour: the main connection, with the chat's preset and full prompt. */
    DEFAULT: 'default',
    /** A saved Connection Profile's API, model and key, without its preset. */
    PROFILE: 'profile',
    /** Ollama's OpenAI-compatible API, sent without a key. */
    OLLAMA: 'ollama',
    /** Any OpenAI-compatible API, optionally with a saved Custom API key. */
    OPENAI: 'openai',
});

/** Settings sub-object key inside this extension's settings. */
export const PROMPT_LLM_SETTINGS_KEY = 'prompt_llm';

/**
 * `secret_id` sent when no key should be used. SillyTavern's server reads an
 * empty key for an id it doesn't know, instead of falling back to the active
 * Custom key, so the user's main key is never sent to this URL.
 */
export const NO_SECRET_ID = 'igm-no-key';

export const DEFAULT_OLLAMA_URL = 'http://localhost:11434/v1';

export const DEFAULT_SYSTEM_PROMPT = [
    'You write prompts for an image generation model.',
    'Follow the task at the end of the user message, using the character, persona and chat details given there.',
    'Reply with the requested prompt only: no explanations, no roleplay, no dialogue, no preamble.',
    'Describe only what can be seen: subjects, appearance, clothing, pose, expression, setting, lighting, composition and style.',
].join(' ');

/** Reply length for the prompt LLM. Prompts are short; reasoning models may need more. */
export const DEFAULT_MAX_TOKENS = 400;
export const MAX_TOKENS_LIMIT = 8192;

/** Low enough to stay on task, high enough to vary across swipes. */
export const DEFAULT_TEMPERATURE = 0.7;

/** Recent chat messages sent as context. The main connection's context is not available here. */
export const DEFAULT_HISTORY_DEPTH = 10;
export const HISTORY_DEPTH_LIMIT = 100;

/** Seconds to wait for the prompt LLM before giving up; 0 waits forever. Slow local and reasoning models need room. */
export const DEFAULT_TIMEOUT_SECONDS = 120;
export const TIMEOUT_SECONDS_LIMIT = 3600;

/** Listing models is quick on any working server. */
export const MODEL_LIST_TIMEOUT_MS = 15000;

export const defaultPromptLlmSettings = Object.freeze({
    source: promptLlmSources.DEFAULT,
    profile_id: '',
    ollama_url: DEFAULT_OLLAMA_URL,
    ollama_model: '',
    openai_url: '',
    openai_model: '',
    openai_secret_id: NO_SECRET_ID,
    system_prompt: DEFAULT_SYSTEM_PROMPT,
    max_tokens: DEFAULT_MAX_TOKENS,
    temperature: DEFAULT_TEMPERATURE,
    history_depth: DEFAULT_HISTORY_DEPTH,
    timeout_seconds: DEFAULT_TIMEOUT_SECONDS,
    include_character: true,
    include_persona: true,
});
