// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { getClosestAspectRatio } from '../utils.js';

export async function loadOpenRouterModels() {
    const result = await fetch('/api/openrouter/models/image', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    if (result.ok) {
        return await result.json();
    }

    return [];
}

/**
 * Generates an image using the OpenRouter API.
 * @param {string} prompt The main instruction used to guide the image generation.
 * @param {AbortSignal} signal An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>}
 */
export async function generateOpenRouterImage(prompt, signal) {
    const result = await fetch('/api/openrouter/image/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            model: extension_settings[SETTINGS_KEY].model,
            prompt: prompt,
            aspect_ratio: getClosestAspectRatio(extension_settings[SETTINGS_KEY].width, extension_settings[SETTINGS_KEY].height, 'stability'),
        }),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: 'jpg', data: data.image };
    }

    const text = await result.text();
    throw new Error(text);
}
