/**
 * Image Generation Extension — Connection Settings Wiring
 *
 * Handles the UI for the "Prompt LLM Connection" panel:
 * - Sub-panel show/hide based on selected source
 * - Saving/loading settings to extension_settings.sd.connection
 * - Ollama model list refresh
 * - OpenAI-compatible connection testing
 * - Connection profile population
 */

import { extension_settings, getContext } from '../../../extensions.js';
import { saveSettingsDebounced, getRequestHeaders } from '../../../../script.js';
import { setConnectionSettings, setCustomSystemPrompt } from './prompt-builder.js';

const MODULE_NAME = '[ImageGen][ConnectionSettings]';

// Default system prompt for image prompt generation
const DEFAULT_SYSTEM_PROMPT = [
    'You are an image prompt generator.',
    'Given a description or conversation context, output ONLY a detailed comma-separated list of visual descriptive tags.',
    'Do not write prose, sentences, or dialogue.',
    'Do not include non-visual qualities (personality, feelings, smells, sounds).',
    'Focus on: subject, appearance, clothing, pose, expression, setting, lighting, composition, art style.',
].join(' ');

/**
 * Initializes the connection settings panel.
 * Call this from the main init() after the settings HTML is loaded.
 */
export function initConnectionSettings() {
    // Ensure settings structure exists
    if (!extension_settings.sd.connection) {
        extension_settings.sd.connection = {
            connectionSource: 'default',
            connectionProfileId: '',
            ollamaUrl: 'http://localhost:11434',
            ollamaModel: '',
            openaiUrl: '',
            openaiKey: '',
            openaiModel: '',
            openaiMaxTokens: 300,
            responseLength: 300,
        };
    }

    if (extension_settings.sd.image_prompt_system === undefined) {
        extension_settings.sd.image_prompt_system = '';
    }

    // ─── Load saved values into UI ───────────────────────────────────
    const conn = extension_settings.sd.connection;

    $('#sd_connection_source').val(conn.connectionSource || 'default');
    $('#sd_connection_response_length').val(conn.responseLength || 300);
    $('#sd_connection_profile').val(conn.connectionProfileId || '');
    $('#sd_connection_ollama_url').val(conn.ollamaUrl || 'http://localhost:11434');
    $('#sd_connection_ollama_model').val(conn.ollamaModel || '');
    $('#sd_connection_openai_url').val(conn.openaiUrl || '');
    $('#sd_connection_openai_key').val(conn.openaiKey || '');
    $('#sd_connection_openai_model').val(conn.openaiModel || '');
    $('#sd_connection_openai_max_tokens').val(conn.openaiMaxTokens || 300);
    $('#sd_connection_system_prompt').val(extension_settings.sd.image_prompt_system || '');

    // Show/hide sub-panels based on current source
    toggleConnectionSubPanels(conn.connectionSource || 'default');

    // Populate connection profiles dropdown
    populateConnectionProfiles();

    // ─── Event Bindings ──────────────────────────────────────────────

    // Source selector
    $('#sd_connection_source').on('change', function () {
        const source = String($(this).val());
        extension_settings.sd.connection.connectionSource = source;
        toggleConnectionSubPanels(source);
        saveAndApply();
    });

    // Response length
    $('#sd_connection_response_length').on('input', function () {
        extension_settings.sd.connection.responseLength = Number($(this).val()) || 0;
        saveAndApply();
    });

    // System prompt
    $('#sd_connection_system_prompt').on('input', function () {
        extension_settings.sd.image_prompt_system = String($(this).val()).trim();
        saveAndApply();
    });

    // Restore default system prompt
    $('#sd_connection_system_prompt_restore').on('click', function () {
        $('#sd_connection_system_prompt').val('').trigger('input');
        toastr.info('System prompt cleared. The built-in default will be used.', 'Image Generation');
    });

    // ── Profile sub-panel ──
    $('#sd_connection_profile').on('change', function () {
        extension_settings.sd.connection.connectionProfileId = String($(this).val());
        saveAndApply();
    });

    // ── Ollama sub-panel ──
    $('#sd_connection_ollama_url').on('input', function () {
        extension_settings.sd.connection.ollamaUrl = String($(this).val()).trim();
        saveAndApply();
    });

    $('#sd_connection_ollama_model').on('change', function () {
        extension_settings.sd.connection.ollamaModel = String($(this).val());
        saveAndApply();
    });

    $('#sd_connection_ollama_refresh').on('click', refreshOllamaModels);

    // ── OpenAI sub-panel ──
    $('#sd_connection_openai_url').on('input', function () {
        extension_settings.sd.connection.openaiUrl = String($(this).val()).trim();
        saveAndApply();
    });

    $('#sd_connection_openai_key').on('input', function () {
        extension_settings.sd.connection.openaiKey = String($(this).val()).trim();
        saveAndApply();
    });

    $('#sd_connection_openai_model').on('input', function () {
        extension_settings.sd.connection.openaiModel = String($(this).val()).trim();
        saveAndApply();
    });

    $('#sd_connection_openai_max_tokens').on('input', function () {
        extension_settings.sd.connection.openaiMaxTokens = Number($(this).val()) || 0;
        saveAndApply();
    });

    $('#sd_connection_openai_test').on('click', testOpenAIConnection);

    // ─── Apply to prompt builder ─────────────────────────────────────
    applyToPromptBuilder();

    console.log(`${MODULE_NAME} Initialized. Source: ${conn.connectionSource}`);
}

/**
 * Save settings and apply to the prompt builder module.
 */
function saveAndApply() {
    saveSettingsDebounced();
    applyToPromptBuilder();
}

/**
 * Push current connection settings to the prompt builder module.
 */
function applyToPromptBuilder() {
    const conn = extension_settings.sd.connection;
    setConnectionSettings(conn);
    setCustomSystemPrompt(extension_settings.sd.image_prompt_system || null);
}

/**
 * Show/hide the appropriate sub-panel based on selected connection source.
 * @param {string} source The selected connection source
 */
function toggleConnectionSubPanels(source) {
    $('#sd_profile_settings').toggle(source === 'profile');
    $('#sd_ollama_settings').toggle(source === 'ollama');
    $('#sd_openai_llm_settings').toggle(source === 'openai');

    // Hide status when switching
    $('#sd_connection_status').hide();
}

/**
 * Populate the connection profiles dropdown from ST's Connection Manager.
 */
async function populateConnectionProfiles() {
    const $select = $('#sd_connection_profile');
    $select.find('option:not(:first)').remove();

    try {
        // Try to get profiles from ST's Connection Manager
        const context = getContext();
        const ConnectionManagerRequestService = context?.ConnectionManagerRequestService;

        if (!ConnectionManagerRequestService) {
            // Fallback: try fetching profiles directly
            const response = await fetch('/api/connection-manager/profiles', {
                method: 'GET',
                headers: getRequestHeaders(),
            });

            if (response.ok) {
                const profiles = await response.json();
                for (const profile of profiles) {
                    const option = document.createElement('option');
                    option.value = profile.id;
                    option.textContent = profile.name || profile.id;
                    option.selected = profile.id === extension_settings.sd.connection.connectionProfileId;
                    $select.append(option);
                }
            }
            return;
        }

        // Use ConnectionManager API if available
        const profiles = ConnectionManagerRequestService.getProfiles?.() || [];
        for (const profile of profiles) {
            const option = document.createElement('option');
            option.value = profile.id;
            option.textContent = profile.name || profile.id;
            option.selected = profile.id === extension_settings.sd.connection.connectionProfileId;
            $select.append(option);
        }
    } catch (error) {
        console.warn(`${MODULE_NAME} Could not load connection profiles:`, error);
    }
}

/**
 * Refresh the Ollama model list by querying the Ollama API.
 */
async function refreshOllamaModels() {
    const $select = $('#sd_connection_ollama_model');
    const $refresh = $('#sd_connection_ollama_refresh');
    const ollamaUrl = extension_settings.sd.connection.ollamaUrl || 'http://localhost:11434';

    $refresh.find('.fa-solid').removeClass('fa-arrows-rotate').addClass('fa-spinner fa-spin');

    try {
        // Try through ST's CORS proxy first
        let response;
        try {
            response = await fetch('/proxy/' + encodeURIComponent(`${ollamaUrl}/api/tags`), {
                method: 'GET',
                headers: getRequestHeaders(),
            });
        } catch {
            // Direct fetch as fallback
            response = await fetch(`${ollamaUrl}/api/tags`);
        }

        if (!response.ok) {
            throw new Error(`Ollama returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const models = data.models || [];

        $select.find('option:not(:first)').remove();

        for (const model of models) {
            const option = document.createElement('option');
            option.value = model.name;
            option.textContent = `${model.name} (${formatBytes(model.size)})`;
            option.selected = model.name === extension_settings.sd.connection.ollamaModel;
            $select.append(option);
        }

        if (models.length === 0) {
            toastr.warning('No models found. Is Ollama running?', 'Image Generation');
        } else {
            toastr.success(`Found ${models.length} models.`, 'Ollama');
        }
    } catch (error) {
        console.error(`${MODULE_NAME} Ollama refresh failed:`, error);
        toastr.error(`Could not connect to Ollama: ${error.message}`, 'Image Generation');
        showConnectionStatus('error', `Ollama connection failed: ${error.message}`);
    } finally {
        $refresh.find('.fa-solid').removeClass('fa-spinner fa-spin').addClass('fa-arrows-rotate');
    }
}

/**
 * Test the OpenAI-compatible connection by sending a minimal request.
 */
async function testOpenAIConnection() {
    const conn = extension_settings.sd.connection;
    const $button = $('#sd_connection_openai_test');

    if (!conn.openaiUrl) {
        toastr.warning('Please enter an endpoint URL first.', 'Image Generation');
        return;
    }

    if (!conn.openaiModel) {
        toastr.warning('Please enter a model name first.', 'Image Generation');
        return;
    }

    $button.find('.fa-solid').removeClass('fa-plug-circle-check').addClass('fa-spinner fa-spin');
    showConnectionStatus('testing', 'Testing connection...');

    try {
        const baseUrl = conn.openaiUrl.replace(/\/+$/, '');
        const url = `${baseUrl}/chat/completions`;

        const headers = {
            'Content-Type': 'application/json',
        };
        if (conn.openaiKey) {
            headers['Authorization'] = `Bearer ${conn.openaiKey}`;
        }

        const body = JSON.stringify({
            model: conn.openaiModel,
            messages: [
                { role: 'system', content: 'Respond with only the word "OK".' },
                { role: 'user', content: 'Test.' },
            ],
            max_tokens: 5,
            temperature: 0,
        });

        // Try through CORS proxy for local endpoints
        let response;
        const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)/i.test(baseUrl);

        if (isLocal) {
            try {
                response = await fetch('/proxy/' + encodeURIComponent(url), {
                    method: 'POST',
                    headers: { ...getRequestHeaders(), ...headers },
                    body,
                });
            } catch {
                response = await fetch(url, { method: 'POST', headers, body });
            }
        } else {
            response = await fetch(url, { method: 'POST', headers, body });
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
        }

        const data = await response.json();
        const reply = data?.choices?.[0]?.message?.content || '';

        showConnectionStatus('connected', `Connected! Model responded: "${reply.trim().substring(0, 50)}"`);
        toastr.success(`Connection successful! Model: ${conn.openaiModel}`, 'Image Generation');
    } catch (error) {
        console.error(`${MODULE_NAME} OpenAI test failed:`, error);
        showConnectionStatus('error', `Connection failed: ${error.message}`);
        toastr.error(`Connection test failed: ${error.message}`, 'Image Generation');
    } finally {
        $button.find('.fa-solid').removeClass('fa-spinner fa-spin').addClass('fa-plug-circle-check');
    }
}

/**
 * Show the connection status indicator.
 * @param {'connected'|'error'|'testing'} state
 * @param {string} message
 */
function showConnectionStatus(state, message) {
    const $status = $('#sd_connection_status');
    const $icon = $('#sd_connection_status_icon');
    const $text = $('#sd_connection_status_text');

    $status.removeClass('connected error testing').addClass(state).show();
    $text.text(message);
}

/**
 * Format bytes into human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
function formatBytes(bytes) {
    if (!bytes) return '?';
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(1)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(0)} MB`;
}