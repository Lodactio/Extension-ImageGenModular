// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { clamp } from '../../../../../utils.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export function onBflUpsamplingInput() {
    extension_settings[SETTINGS_KEY].bfl_upsampling = !!$('#igm_bfl_upsampling').prop('checked');
    saveSettingsDebounced();
}

export async function loadBflModels() {
    $('#igm_bfl_key').toggleClass('success', !!secret_state[SECRET_KEYS.BFL]);

    return [
        { value: 'flux-pro-1.1-ultra', text: 'flux-pro-1.1-ultra' },
        { value: 'flux-pro-1.1', text: 'flux-pro-1.1' },
        { value: 'flux-pro', text: 'flux-pro' },
        { value: 'flux-dev', text: 'flux-dev' },
    ];
}

/**
 * Generates an image using the BFL API.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateBflImage(prompt, signal) {
    const result = await fetch('/api/sd/bfl/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            model: extension_settings[SETTINGS_KEY].model,
            steps: clamp(extension_settings[SETTINGS_KEY].steps, 1, 50),
            guidance: clamp(extension_settings[SETTINGS_KEY].scale, 1.5, 5),
            width: clamp(extension_settings[SETTINGS_KEY].width, 256, 1440),
            height: clamp(extension_settings[SETTINGS_KEY].height, 256, 1440),
            prompt_upsampling: !!extension_settings[SETTINGS_KEY].bfl_upsampling,
            seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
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
