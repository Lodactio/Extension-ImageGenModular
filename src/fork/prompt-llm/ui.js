// Settings panel for the prompt LLM connection. Hand-written fork code.

import { eventSource, event_types, saveSettingsDebounced } from '../../../../../../../script.js';
import { renderExtensionTemplateAsync } from '../../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../../secrets.js';
import { ConnectionManagerRequestService } from '../../../../../shared.js';
import { EXTENSION_TEMPLATE_PATH } from '../namespace.js';
import { listOpenAiCompatibleModels, testPromptLlmConnection } from './client.js';
import {
    DEFAULT_SYSTEM_PROMPT,
    HISTORY_DEPTH_LIMIT,
    MAX_TOKENS_LIMIT,
    NO_SECRET_ID,
    TIMEOUT_SECONDS_LIMIT,
    defaultPromptLlmSettings,
    promptLlmSources,
} from './constants.js';
import { getPromptLlmSettings } from './settings.js';

const TEMPERATURE_LIMIT = 2;
const MIN_MAX_TOKENS = 16;

/** Settings key holding the model for the current OpenAI-compatible source. */
const modelKey = (source) => (source === promptLlmSources.OLLAMA ? 'ollama_model' : 'openai_model');

/**
 * @param {string} value
 * @param {number} min
 * @param {number} max
 * @param {number} fallback
 */
function clampNumber(value, min, max, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function setStatus(text, isError = false) {
    $('#igm_prompt_llm_status').text(text).toggleClass('warning', isError);
}

function showSourceControls() {
    const { source } = getPromptLlmSettings();
    $('#igm_prompt_llm [data-igm-llm-source]').each(function () {
        const sources = String($(this).data('igm-llm-source')).split(',');
        $(this).toggle(sources.includes(source));
    });
    if (source === promptLlmSources.OLLAMA || source === promptLlmSources.OPENAI) {
        $('#igm_prompt_llm_model').val(getPromptLlmSettings()[modelKey(source)]);
        $('#igm_prompt_llm_model_list').empty();
    }
    setStatus('');
}

/** Fills the key list from SillyTavern's saved Custom (OpenAI-compatible) keys. */
function renderSecretOptions() {
    const settings = getPromptLlmSettings();
    const select = $('#igm_prompt_llm_openai_secret').empty();
    select.append(new Option('No key', NO_SECRET_ID));
    const saved = secret_state[SECRET_KEYS.CUSTOM];
    for (const secret of Array.isArray(saved) ? saved : []) {
        select.append(new Option(`${secret.label} (${secret.value})`, secret.id));
    }
    if (!select.find(`option[value="${CSS.escape(settings.openai_secret_id)}"]`).length) {
        // The chosen key was deleted: fall back to no key rather than the active one.
        settings.openai_secret_id = NO_SECRET_ID;
        saveSettingsDebounced();
    }
    select.val(settings.openai_secret_id);
}

function initProfileDropdown() {
    const settings = getPromptLlmSettings();
    try {
        ConnectionManagerRequestService.handleDropdown('#igm_prompt_llm_profile', settings.profile_id, (profile) => {
            settings.profile_id = profile?.id ?? '';
            saveSettingsDebounced();
        }, (profile) => {
            // SillyTavern adds a new profile to its type's group, but never attaches a group that was empty
            // when the list was built, so the first profile of a type would not show up.
            const dropdown = $('#igm_prompt_llm_profile');
            if (!dropdown.find(`option[value="${CSS.escape(profile.id)}"]`).length) {
                dropdown.append(new Option(profile.name, profile.id));
            }
        });
        $('#igm_prompt_llm_profile_unavailable').hide();
    } catch (error) {
        console.debug('[Image Generation] Connection Profiles unavailable:', error?.message);
        $('#igm_prompt_llm_profile').hide();
        $('#igm_prompt_llm_profile_unavailable').show();
    }
}

async function onModelRefresh() {
    const settings = getPromptLlmSettings();
    setStatus('Loading models…');
    try {
        const models = await listOpenAiCompatibleModels(settings);
        const list = $('#igm_prompt_llm_model_list').empty();
        models.forEach(m => list.append(new Option(m, m)));
        if (!settings[modelKey(settings.source)] && models.length) {
            settings[modelKey(settings.source)] = models[0];
            $('#igm_prompt_llm_model').val(models[0]);
            saveSettingsDebounced();
        }
        setStatus(`${models.length} model(s) found.`);
    } catch (error) {
        setStatus(String(error?.message ?? error), true);
    }
}

async function onTestClick() {
    setStatus('Testing…');
    try {
        const reply = await testPromptLlmConnection();
        setStatus(`Connected. Reply: ${String(reply ?? '').trim().slice(0, 80) || '(empty)'}`);
    } catch (error) {
        setStatus(String(error?.message ?? error), true);
    }
}

/** Adds the panel to this extension's settings and wires it up. Call after upstream init. */
export async function initPromptLlmUi() {
    const settings = getPromptLlmSettings();
    const html = await renderExtensionTemplateAsync(EXTENSION_TEMPLATE_PATH, 'prompt-llm');
    // Above upstream's "Image Prompt Templates" drawer, which is the last one in the panel.
    $('.igm_settings > .inline-drawer').last().before(html);

    $('#igm_prompt_llm_source').val(settings.source).on('change', function () {
        settings.source = String($(this).val());
        saveSettingsDebounced();
        showSourceControls();
    });

    const bindText = (selector, key) => $(selector).val(settings[key]).on('input', function () {
        settings[key] = String($(this).val());
        saveSettingsDebounced();
    });
    bindText('#igm_prompt_llm_ollama_url', 'ollama_url');
    bindText('#igm_prompt_llm_openai_url', 'openai_url');
    bindText('#igm_prompt_llm_system_prompt', 'system_prompt');

    $('#igm_prompt_llm_model').on('input', function () {
        settings[modelKey(settings.source)] = String($(this).val()).trim();
        saveSettingsDebounced();
    });

    const bindNumber = (selector, key, min, max) => $(selector).val(settings[key]).on('change', function () {
        settings[key] = clampNumber(String($(this).val()), min, max, defaultPromptLlmSettings[key]);
        $(this).val(settings[key]);
        saveSettingsDebounced();
    });
    bindNumber('#igm_prompt_llm_history_depth', 'history_depth', 0, HISTORY_DEPTH_LIMIT);
    bindNumber('#igm_prompt_llm_max_tokens', 'max_tokens', MIN_MAX_TOKENS, MAX_TOKENS_LIMIT);
    bindNumber('#igm_prompt_llm_temperature', 'temperature', 0, TEMPERATURE_LIMIT);
    bindNumber('#igm_prompt_llm_timeout', 'timeout_seconds', 0, TIMEOUT_SECONDS_LIMIT);

    const bindCheckbox = (selector, key) => $(selector).prop('checked', settings[key]).on('input', function () {
        settings[key] = !!$(this).prop('checked');
        saveSettingsDebounced();
    });
    bindCheckbox('#igm_prompt_llm_include_character', 'include_character');
    bindCheckbox('#igm_prompt_llm_include_persona', 'include_persona');

    $('#igm_prompt_llm_openai_secret').on('change', function () {
        settings.openai_secret_id = String($(this).val() ?? '') || NO_SECRET_ID;
        saveSettingsDebounced();
    });
    renderSecretOptions();
    for (const event of [event_types.SECRET_WRITTEN, event_types.SECRET_DELETED, event_types.SECRET_ROTATED]) {
        eventSource.on(event, (key) => key === SECRET_KEYS.CUSTOM && renderSecretOptions());
    }

    $('#igm_prompt_llm_system_prompt_restore').on('click', () => {
        settings.system_prompt = DEFAULT_SYSTEM_PROMPT;
        $('#igm_prompt_llm_system_prompt').val(DEFAULT_SYSTEM_PROMPT);
        saveSettingsDebounced();
    });
    $('#igm_prompt_llm_model_refresh').on('click', onModelRefresh);
    $('#igm_prompt_llm_test').on('click', onTestClick);

    initProfileDropdown();
    showSourceControls();
}
