/**
 * Image Generation Extension — chutes Source
 * Generation and model/sampler loading for the "chutes" backend.
 */

import { sources, generationMode } from '../constants.js';
import { extension_settings } from '../../../../extensions.js';
import { saveSettingsDebounced } from '../../../../../script.js';

/**
 * Generates an image using the Chutes API.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateChutesImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/chutes/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            model: extension_settings.sd.model,
            prompt: prompt,
            negative_prompt: negativePrompt,
            width: extension_settings.sd.width,
            height: extension_settings.sd.height,
            steps: extension_settings.sd.steps,
            guidance_scale: extension_settings.sd.scale,
        }),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: 'jpg', data: data.image };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}

export async function loadChutesModels() {
    if (!secret_state[SECRET_KEYS.CHUTES]) {
        console.debug('Chutes API key is not set.');
        return [];
    }

    const result = await fetch('/api/sd/chutes/models', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    if (result.ok) {
        const models = await result.json();
        console.debug('Loaded Chutes image models:', models);
        return models;
    }

    console.warn('Failed to load Chutes models:', result.status);
    return [];
}
