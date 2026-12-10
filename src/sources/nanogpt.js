// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export async function loadNanoGPTModels() {
    if (!secret_state[SECRET_KEYS.NANOGPT]) {
        console.debug('NanoGPT API key is not set.');
        return [];
    }

    const result = await fetch('/api/sd/nanogpt/models', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    if (result.ok) {
        return await result.json();
    }

    return [];
}

/**
 * Generates an image using the NanoGPT API.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateNanoGPTImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/nanogpt/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            model: extension_settings[SETTINGS_KEY].model,
            prompt: prompt,
            negative_prompt: negativePrompt,
            num_steps: parseInt(extension_settings[SETTINGS_KEY].steps),
            scale: parseFloat(extension_settings[SETTINGS_KEY].scale),
            width: parseInt(extension_settings[SETTINGS_KEY].width),
            height: parseInt(extension_settings[SETTINGS_KEY].height),
            resolution: `${extension_settings[SETTINGS_KEY].width}x${extension_settings[SETTINGS_KEY].height}`,
            showExplicitContent: true,
            nImages: 1,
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
