// Sends image prompt requests to the configured prompt LLM. Every request
// goes through SillyTavern's own server, so no CORS proxy is needed and API
// keys stay in SillyTavern's secret store. Hand-written fork code.

import { generateQuietPrompt, getRequestHeaders } from '../../../../../../../script.js';
import { ChatCompletionService } from '../../../../../../custom-request.js';
import { ConnectionManagerRequestService } from '../../../../../shared.js';
import { loader } from '/scripts/action-loader.js';
import { MODEL_LIST_TIMEOUT_MS, NO_SECRET_ID, promptLlmSources } from './constants.js';
import { buildPromptMessages } from './messages.js';
import { getPromptLlmSettings } from './settings.js';

/** SillyTavern's name for an OpenAI-compatible Chat Completion endpoint. */
const CUSTOM_CHAT_COMPLETION_SOURCE = 'custom';

/**
 * URL, model and key for the two OpenAI-compatible modes.
 * @param {import('./settings.js').PromptLlmSettings} settings
 */
export function getOpenAiCompatibleTarget(settings) {
    if (settings.source === promptLlmSources.OLLAMA) {
        return { url: settings.ollama_url.trim(), model: settings.ollama_model.trim(), secretId: NO_SECRET_ID };
    }
    return { url: settings.openai_url.trim(), model: settings.openai_model.trim(), secretId: settings.openai_secret_id || NO_SECRET_ID };
}

/**
 * Sends messages to an OpenAI-compatible API through SillyTavern's server.
 * @param {import('./settings.js').PromptLlmSettings} settings
 * @param {import('./messages.js').PromptMessage[]} messages
 */
async function sendOpenAiCompatible(settings, messages, signal) {
    const { url, model, secretId } = getOpenAiCompatibleTarget(settings);
    if (!url) throw new Error('No API URL is set for the prompt LLM connection.');
    if (!model) throw new Error('No model is chosen for the prompt LLM connection.');

    const result = await ChatCompletionService.processRequest({
        messages,
        model,
        chat_completion_source: CUSTOM_CHAT_COMPLETION_SOURCE,
        custom_url: url,
        secret_id: secretId,
        max_tokens: settings.max_tokens,
        temperature: settings.temperature,
    }, {}, true, signal);
    return /** @type {{ content: string }} */ (result).content;
}

/**
 * Sends messages through a Connection Profile: its API, model and key, but
 * not its preset, so the roleplay preset's prompts and samplers are left out.
 * Text Completion profiles still use their instruct template to format the messages.
 * @param {import('./settings.js').PromptLlmSettings} settings
 * @param {import('./messages.js').PromptMessage[]} messages
 */
async function sendViaProfile(settings, messages, signal) {
    if (!settings.profile_id) throw new Error('No Connection Profile is chosen for the prompt LLM connection.');
    try {
        const result = await ConnectionManagerRequestService.sendRequest(
            settings.profile_id,
            messages,
            settings.max_tokens,
            { stream: false, extractData: true, includePreset: false, includeInstruct: true, signal },
            { temperature: settings.temperature },
        );
        return /** @type {{ content: string }} */ (result).content;
    } catch (error) {
        // SillyTavern wraps the provider's error; show the original.
        throw error?.cause instanceof Error ? error.cause : error;
    }
}

/**
 * Sends messages to the configured separate connection, with a Stop button
 * and a time limit. Without them a server that never answers would leave the
 * request, and the generation waiting on it, pending forever.
 * @param {import('./settings.js').PromptLlmSettings} settings
 * @param {import('./messages.js').PromptMessage[]} messages
 * @param {string} message Text of the progress toast.
 * @returns {Promise<string>}
 */
async function sendToSeparateConnection(settings, messages, message) {
    const controller = new AbortController();
    const seconds = settings.timeout_seconds;
    const timer = seconds > 0
        ? setTimeout(() => controller.abort(new Error(`The prompt LLM did not answer within ${seconds} s.`)), seconds * 1000)
        : null;
    const loaderHandle = loader.show({
        blocking: false,
        slug: 'igm-prompt-llm',
        title: 'Image Generation',
        message,
        onStop: () => controller.abort(new Error('Stopped by user.')),
    });

    try {
        return settings.source === promptLlmSources.PROFILE
            ? await sendViaProfile(settings, messages, controller.signal)
            : await sendOpenAiCompatible(settings, messages, controller.signal);
    } catch (error) {
        // An aborted fetch rejects with the abort reason; keep its message.
        throw controller.signal.aborted && controller.signal.reason instanceof Error ? controller.signal.reason : error;
    } finally {
        clearTimeout(timer);
        await loaderHandle.hide();
    }
}

/** True when image prompts go to a separate connection, which shows its own stoppable progress toast. */
export function usesSeparatePromptLlm() {
    return getPromptLlmSettings().source !== promptLlmSources.DEFAULT;
}

/**
 * Writes the raw (unprocessed) image prompt for a generation mode.
 * @param {string} quietPrompt The task for the chosen generation mode (upstream's prompt template).
 * @returns {Promise<string>} The LLM's reply.
 */
export async function requestImagePrompt(quietPrompt) {
    const settings = getPromptLlmSettings();

    if (settings.source === promptLlmSources.DEFAULT) {
        return await generateQuietPrompt({ quietPrompt });
    }

    const messages = buildPromptMessages(quietPrompt, settings);
    console.debug('[Image Generation] Prompt LLM request', settings.source, messages);

    try {
        return await sendToSeparateConnection(settings, messages, 'Writing the image prompt...');
    } catch (error) {
        // generatePicture shows the message in its own error toast.
        console.error('[Image Generation] Prompt LLM request failed', error);
        throw error;
    }
}

/**
 * Lists the models an OpenAI-compatible API offers, through SillyTavern's server.
 * @param {import('./settings.js').PromptLlmSettings} settings
 * @returns {Promise<string[]>}
 */
export async function listOpenAiCompatibleModels(settings) {
    const { url, secretId } = getOpenAiCompatibleTarget(settings);
    if (!url) throw new Error('Set the API URL first.');

    const response = await fetch('/api/backends/chat-completions/status', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ chat_completion_source: CUSTOM_CHAT_COMPLETION_SOURCE, custom_url: url, secret_id: secretId }),
        signal: AbortSignal.timeout(MODEL_LIST_TIMEOUT_MS),
    }).catch(error => {
        throw error?.name === 'TimeoutError' ? new Error('The server did not list its models in time.') : error;
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok || json.error) {
        throw new Error(json.message || json.error?.message || `Could not list models (HTTP ${response.status}).`);
    }
    const list = Array.isArray(json) ? json : (json.data ?? json.models ?? []);
    return list.map(m => (typeof m === 'string' ? m : m.id ?? m.name)).filter(Boolean).sort();
}

/**
 * Sends a tiny request to check the connection works.
 * @returns {Promise<string>} The reply.
 */
export async function testPromptLlmConnection() {
    const settings = getPromptLlmSettings();
    const messages = [
        { role: /** @type {const} */ ('system'), content: 'Reply with the single word OK.' },
        { role: /** @type {const} */ ('user'), content: 'Connection test.' },
    ];
    if (settings.source === promptLlmSources.DEFAULT) return await generateQuietPrompt({ quietPrompt: messages[0].content });
    return await sendToSeparateConnection(settings, messages, 'Testing the prompt LLM connection...');
}
