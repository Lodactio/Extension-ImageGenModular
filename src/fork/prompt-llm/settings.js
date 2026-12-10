// Settings for the prompt LLM connection, stored under
// extension_settings[SETTINGS_KEY].prompt_llm. Hand-written fork code.

import { extension_settings } from '../../../../../../extensions.js';
import { SETTINGS_KEY } from '../namespace.js';
import { PROMPT_LLM_SETTINGS_KEY, defaultPromptLlmSettings, promptLlmSources } from './constants.js';

/** @typedef {typeof defaultPromptLlmSettings} PromptLlmSettings */

/**
 * Returns the live settings object, adding any missing keys with their defaults.
 * @returns {PromptLlmSettings}
 */
export function getPromptLlmSettings() {
    const root = extension_settings[SETTINGS_KEY];
    if (!root[PROMPT_LLM_SETTINGS_KEY] || typeof root[PROMPT_LLM_SETTINGS_KEY] !== 'object') {
        root[PROMPT_LLM_SETTINGS_KEY] = {};
    }
    const settings = root[PROMPT_LLM_SETTINGS_KEY];
    for (const [key, value] of Object.entries(defaultPromptLlmSettings)) {
        if (settings[key] === undefined) {
            settings[key] = value;
        }
    }
    if (!Object.values(promptLlmSources).includes(settings.source)) {
        console.warn(`[${SETTINGS_KEY}] Unknown prompt LLM source "${settings.source}", using the main connection.`);
        settings.source = promptLlmSources.DEFAULT;
    }
    return settings;
}
