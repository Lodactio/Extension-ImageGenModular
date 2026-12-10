// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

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
            model: extension_settings[SETTINGS_KEY].model,
            prompt: prompt,
            negative_prompt: negativePrompt,
            width: extension_settings[SETTINGS_KEY].width,
            height: extension_settings[SETTINGS_KEY].height,
            steps: extension_settings[SETTINGS_KEY].steps,
            guidance_scale: extension_settings[SETTINGS_KEY].scale,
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
