// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export function onHordeNsfwInput() {
    extension_settings[SETTINGS_KEY].horde_nsfw = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onHordeKarrasInput() {
    extension_settings[SETTINGS_KEY].horde_karras = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onHordeSanitizeInput() {
    extension_settings[SETTINGS_KEY].horde_sanitize = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export async function loadHordeSamplers() {
    const result = await fetch('/api/horde/sd-samplers', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    if (result.ok) {
        return await result.json();
    }

    return [];
}

export async function loadHordeModels() {
    const result = await fetch('/api/horde/sd-models', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });


    if (result.ok) {
        const data = await result.json();
        data.sort((a, b) => b.count - a.count);
        return data.map(x => ({
            value: x.name,
            text: `${x.name} (ETA: ${x.eta}s, Queue: ${x.queued}, Workers: ${x.count})`,
        }));
    }

    return [];
}

/**
 * Generates a "horde" image using the provided prompt and configuration settings.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateHordeImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/horde/generate-image', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            sampler: extension_settings[SETTINGS_KEY].sampler,
            steps: extension_settings[SETTINGS_KEY].steps,
            scale: extension_settings[SETTINGS_KEY].scale,
            width: extension_settings[SETTINGS_KEY].width,
            height: extension_settings[SETTINGS_KEY].height,
            negative_prompt: negativePrompt,
            model: extension_settings[SETTINGS_KEY].model,
            nsfw: extension_settings[SETTINGS_KEY].horde_nsfw,
            restore_faces: !!extension_settings[SETTINGS_KEY].restore_faces,
            enable_hr: !!extension_settings[SETTINGS_KEY].enable_hr,
            sanitize: !!extension_settings[SETTINGS_KEY].horde_sanitize,
            clip_skip: extension_settings[SETTINGS_KEY].clip_skip,
            seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
        }),
    });

    if (result.ok) {
        const data = await result.text();
        return { format: 'webp', data: data };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}
