// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { getClosestAspectRatio } from '../utils.js';

export async function loadXAIModels() {
    return [
        { value: 'grok-imagine-image', text: 'grok-imagine-image' },
        { value: 'grok-imagine-image-pro', text: 'grok-imagine-image-pro' },
    ];
}

/**
 * Generates an image using the xAI API.
 * @param {string} prompt The main instruction used to guide the image generation.
 * @param {string} _negativePrompt Negative prompt is not used in this API
 * @param {AbortSignal} signal An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} A promise that resolves when the image generation and processing are complete.
 */
export async function generateXAIImage(prompt, _negativePrompt, signal) {
    let aspectRatio;
    let resolution;

    if (/grok-imagine/.test(extension_settings[SETTINGS_KEY].model)) {
        const resolutionThreshold = 1296 * 864;
        const use2kResolution = (extension_settings[SETTINGS_KEY].width * extension_settings[SETTINGS_KEY].height) > resolutionThreshold;
        aspectRatio = getClosestAspectRatio(extension_settings[SETTINGS_KEY].width, extension_settings[SETTINGS_KEY].height, 'xai');
        resolution = use2kResolution ? '2k' : '1k';
    }

    const result = await fetch('/api/sd/xai/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            model: extension_settings[SETTINGS_KEY].model,
            aspect_ratio: aspectRatio,
            resolution: resolution,
        }),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: data.format, data: data.image };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}
