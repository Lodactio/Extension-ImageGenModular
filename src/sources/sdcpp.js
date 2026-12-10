// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { loadSettingOptions } from '../loaders.js';

export function onSdcppUrlInput() {
    extension_settings[SETTINGS_KEY].sdcpp_url = $('#igm_sdcpp_url').val();
    saveSettingsDebounced();
}

export async function validateSdcppUrl() {
    try {
        if (!extension_settings[SETTINGS_KEY].sdcpp_url) {
            throw new Error('URL is not set.');
        }

        const result = await fetch('/api/sd/sdcpp/ping', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({ url: extension_settings[SETTINGS_KEY].sdcpp_url }),
        });

        if (!result.ok) {
            throw new Error('stable-diffusion.cpp server returned an error.');
        }

        await loadSettingOptions();
        toastr.success('stable-diffusion.cpp server connected.');
    } catch (error) {
        toastr.error(`Could not validate stable-diffusion.cpp server: ${error.message}`);
    }
}

export async function loadSdcppModels() {
    if (!extension_settings[SETTINGS_KEY].sdcpp_url) {
        return [{ value: '', text: 'N/A' }];
    }

    try {
        const result = await fetch('/api/sd/sdcpp/models', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({ url: extension_settings[SETTINGS_KEY].sdcpp_url }),
        });

        if (!result.ok) {
            return [{ value: '', text: 'N/A' }];
        }

        const data = await result.json();

        if (data?.data?.length > 0) {
            return data.data.map(model => ({ value: model.id, text: model.name || model.id }));
        }
    } catch (error) {
        console.error('Failed to load sd.cpp models:', error);
    }

    return [{ value: '', text: 'N/A' }];
}

export async function loadSdcppSamplers() {
    // The sdcpp server does not provide an API for samplers, so we return the known list.
    return ['euler', 'euler_a', 'heun', 'dpm2', 'dpm++2s_a', 'dpm++2m', 'dpm++2mv2', 'ipndm', 'ipndm_v', 'lcm', 'ddim_trailing', 'tcd'];
}

export async function loadSdcppSchedulers() {
    // The sdcpp server does not provide an API for schedulers, so we return the known list.
    return ['discrete', 'karras', 'exponential', 'ays', 'gits', 'smoothstep', 'sgm_uniform', 'simple', 'kl_optimal', 'lcm'];
}

/**
 * Generates an image using stable-diffusion.cpp server API.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateSdcppImage(prompt, negativePrompt, signal) {
    const payload = {
        url: extension_settings[SETTINGS_KEY].sdcpp_url,
        model: extension_settings[SETTINGS_KEY].model || undefined,
        prompt: prompt,
        negative_prompt: negativePrompt,
        steps: extension_settings[SETTINGS_KEY].steps,
        cfg_scale: extension_settings[SETTINGS_KEY].scale,
        width: extension_settings[SETTINGS_KEY].width,
        height: extension_settings[SETTINGS_KEY].height,
        batch_size: 1,
        seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
    };

    if (extension_settings[SETTINGS_KEY].sampler && extension_settings[SETTINGS_KEY].sampler !== 'N/A') {
        payload.sampler_name = extension_settings[SETTINGS_KEY].sampler;
    }

    if (extension_settings[SETTINGS_KEY].scheduler && extension_settings[SETTINGS_KEY].scheduler !== 'N/A') {
        payload.scheduler = extension_settings[SETTINGS_KEY].scheduler;
    }

    if (Number.isFinite(extension_settings[SETTINGS_KEY].clip_skip)) {
        payload.clip_skip = extension_settings[SETTINGS_KEY].clip_skip;
    }

    const result = await fetch('/api/sd/sdcpp/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify(payload),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: 'png', data: data.images?.[0] };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}
