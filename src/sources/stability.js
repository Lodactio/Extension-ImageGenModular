// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { getClosestAspectRatio } from '../utils.js';

export function onStabilityStylePresetChange() {
    extension_settings[SETTINGS_KEY].stability_style_preset = String($('#igm_stability_style_preset').val());
    saveSettingsDebounced();
}

export async function loadStabilityModels() {
    $('#igm_stability_key').toggleClass('success', !!secret_state[SECRET_KEYS.STABILITY]);

    return [
        { value: 'stable-image-ultra', text: 'Stable Image Ultra' },
        { value: 'stable-image-core', text: 'Stable Image Core' },
        { value: 'stable-diffusion-3', text: 'Stable Diffusion 3' },
    ];
}

/**
 * Generates an image using Stability AI.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateStabilityImage(prompt, negativePrompt, signal) {
    const IMAGE_FORMAT = 'png';
    const PROMPT_LIMIT = 10000;

    try {
        const response = await fetch('/api/sd/stability/generate', {
            method: 'POST',
            headers: getRequestHeaders(),
            signal: signal,
            body: JSON.stringify({
                model: extension_settings[SETTINGS_KEY].model,
                payload: {
                    prompt: prompt.slice(0, PROMPT_LIMIT),
                    negative_prompt: negativePrompt.slice(0, PROMPT_LIMIT),
                    aspect_ratio: getClosestAspectRatio(extension_settings[SETTINGS_KEY].width, extension_settings[SETTINGS_KEY].height, 'stability'),
                    seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
                    style_preset: extension_settings[SETTINGS_KEY].stability_style_preset,
                    output_format: IMAGE_FORMAT,
                },
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const base64Image = await response.text();

        return {
            format: IMAGE_FORMAT,
            data: base64Image,
        };
    } catch (error) {
        console.error('Error generating image with Stability AI:', error);
        throw error;
    }
}
