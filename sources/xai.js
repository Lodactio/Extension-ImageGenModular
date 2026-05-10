/**
 * Image Generation Extension — xai Source
 * Generation and model/sampler loading for the "xai" backend.
 */

import { sources, generationMode } from '../constants.js';
import { extension_settings } from '../../../../extensions.js';
import { saveSettingsDebounced } from '../../../../../script.js';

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

    if (/grok-imagine/.test(extension_settings.sd.model)) {
        const resolutionThreshold = 1296 * 864;
        const use2kResolution = (extension_settings.sd.width * extension_settings.sd.height) > resolutionThreshold;
        aspectRatio = getClosestAspectRatio(extension_settings.sd.width, extension_settings.sd.height, 'xai');
        resolution = use2kResolution ? '2k' : '1k';
    }

    const result = await fetch('/api/sd/xai/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            model: extension_settings.sd.model,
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

export async function loadXAIModels() {
    return [
        { value: 'grok-imagine-image', text: 'grok-imagine-image' },
        { value: 'grok-imagine-image-pro', text: 'grok-imagine-image-pro' },
    ];
}
