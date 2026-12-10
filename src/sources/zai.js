// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { clamp } from '../../../../../utils.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { getClosestAspectRatio, getClosestSize } from '../utils.js';

export async function loadZaiModels() {
    return [
        { value: 'glm-image', text: 'GLM-Image' },
        { value: 'cogview-4-250304', text: 'CogView-4' },
        { value: 'cogvideox-3', text: 'CogVideoX-3' },
        { value: 'viduq1-text', text: 'Viduq1-Text' },
    ];
}

/**
 * Generates an image using the Z.AI API.
 * @param {string} prompt The main instruction used to guide the image generation.
 * @param {AbortSignal} signal An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} A promise that resolves when the image generation and processing are complete.
 */
export async function generateZaiImage(prompt, signal) {
    // Video generation models (CogVideoX, Viduq1)
    if (/(cogvideox|vidu)/.test(extension_settings[SETTINGS_KEY].model)) {
        const videoParams = {};
        if (/cogvideox/.test(extension_settings[SETTINGS_KEY].model)) {
            const cogVideoSizes = ['1280x720', '720x1280', '1024x1024', '1080x1920', '2048x1080', '3840x2160'];
            videoParams.quality = extension_settings[SETTINGS_KEY].openai_quality === 'hd' ? 'quality' : 'speed';
            videoParams.size = await getClosestSize(extension_settings[SETTINGS_KEY].width, extension_settings[SETTINGS_KEY].height, cogVideoSizes);
        }
        if (/vidu/.test(extension_settings[SETTINGS_KEY].model)) {
            videoParams.aspect_ratio = getClosestAspectRatio(extension_settings[SETTINGS_KEY].width, extension_settings[SETTINGS_KEY].height, 'zai');
        }

        const videoResult = await fetch('/api/sd/zai/generate-video', {
            method: 'POST',
            headers: getRequestHeaders(),
            signal: signal,
            body: JSON.stringify({
                prompt: prompt,
                model: extension_settings[SETTINGS_KEY].model,
                ...videoParams,
            }),
        });

        if (videoResult.ok) {
            const data = await videoResult.json();
            return { format: data.format, data: data.video };
        }

        const text = await videoResult.text();
        throw new Error(text);
    } else {
        // Image generation models (GLM-Image, CogView)
        // GLM-Image requires multiples of 32, CogView requires multiples of 16
        const isGlmImage = /glm-image/.test(extension_settings[SETTINGS_KEY].model);
        const multiple = isGlmImage ? 32 : 16;

        // Round width and height to nearest multiple and clamp to 512-2048 range
        let width = clamp(Math.round(extension_settings[SETTINGS_KEY].width / multiple) * multiple, 512, 2048);
        let height = clamp(Math.round(extension_settings[SETTINGS_KEY].height / multiple) * multiple, 512, 2048);

        // CogView has a 2^21px pixel count limit, GLM-Image does not
        if (!isGlmImage) {
            while ((width * height) > Math.pow(2, 21)) {
                if (width >= height) {
                    width -= multiple;
                } else {
                    height -= multiple;
                }
            }
        }

        const result = await fetch('/api/sd/zai/generate', {
            method: 'POST',
            headers: getRequestHeaders(),
            signal: signal,
            body: JSON.stringify({
                prompt: prompt,
                model: extension_settings[SETTINGS_KEY].model,
                quality: extension_settings[SETTINGS_KEY].openai_quality,
                size: `${width}x${height}`,
            }),
        });

        if (result.ok) {
            const data = await result.json();
            return { format: data.format, data: data.image };
        }

        const text = await result.text();
        throw new Error(text);
    }
}
