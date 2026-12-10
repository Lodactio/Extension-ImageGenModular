// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export function onPollinationsEnhanceInput() {
    extension_settings[SETTINGS_KEY].pollinations_enhance = !!$('#igm_pollinations_enhance').prop('checked');
    saveSettingsDebounced();
}

export async function loadPollinationsModels() {
    $('#igm_pollinations_key').toggleClass('success', !!secret_state[SECRET_KEYS.POLLINATIONS]);

    const result = await fetch('/api/sd/pollinations/models', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    if (result.ok) {
        return await result.json();
    }

    return [];
}

/**
 * Generates an image using the Pollinations API.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generatePollinationsImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/pollinations/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            negative_prompt: negativePrompt,
            model: extension_settings[SETTINGS_KEY].model,
            width: extension_settings[SETTINGS_KEY].width,
            height: extension_settings[SETTINGS_KEY].height,
            enhance: extension_settings[SETTINGS_KEY].pollinations_enhance,
            seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
        }),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: data?.format, data: data?.image };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}
