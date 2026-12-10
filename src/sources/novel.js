// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { getNovelAnlas, getNovelUnlimitedImageGeneration, loadNovelSubscriptionData } from '../../../../../nai-settings.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export async function onViewAnlasClick() {
    const result = await loadNovelSubscriptionData();

    if (!result) {
        toastr.warning('Are you subscribed?', 'Could not load NovelAI subscription data');
        return;
    }

    const anlas = getNovelAnlas();
    const unlimitedGeneration = getNovelUnlimitedImageGeneration();

    toastr.info(`Free image generation: ${unlimitedGeneration ? 'Yes' : 'No'}`, `Anlas: ${anlas}`);
}

export function onNovelAnlasGuardInput() {
    extension_settings[SETTINGS_KEY].novel_anlas_guard = !!$('#igm_novel_anlas_guard').prop('checked');
    saveSettingsDebounced();
}

export function onNovelSmInput() {
    extension_settings[SETTINGS_KEY].novel_sm = !!$('#igm_novel_sm').prop('checked');
    saveSettingsDebounced();

    if (!extension_settings[SETTINGS_KEY].novel_sm) {
        $('#igm_novel_sm_dyn').prop('checked', false).prop('disabled', true).trigger('input');
    } else {
        $('#igm_novel_sm_dyn').prop('disabled', false);
    }
}

export function onNovelSmDynInput() {
    extension_settings[SETTINGS_KEY].novel_sm_dyn = !!$('#igm_novel_sm_dyn').prop('checked');
    saveSettingsDebounced();
}

export function onNovelDecrisperInput() {
    extension_settings[SETTINGS_KEY].novel_decrisper = !!$('#igm_novel_decrisper').prop('checked');
    saveSettingsDebounced();
}

export function onNovelVarietyBoostInput() {
    extension_settings[SETTINGS_KEY].novel_variety_boost = !!$('#igm_novel_variety_boost').prop('checked');
    saveSettingsDebounced();
}

export async function loadNovelSamplers() {
    return [
        'k_euler_ancestral',
        'k_euler',
        'k_dpmpp_2m',
        'k_dpmpp_sde',
        'k_dpmpp_2s_ancestral',
        'k_dpm_fast',
        'ddim',
    ];
}

export async function loadNovelModels() {
    return [
        {
            value: 'nai-diffusion-4-5-full',
            text: 'NAI Diffusion Anime V4.5 (Full)',
        },
        {
            value: 'nai-diffusion-4-5-curated',
            text: 'NAI Diffusion Anime V4.5 (Curated)',
        },
        {
            value: 'nai-diffusion-4-full',
            text: 'NAI Diffusion Anime V4 (Full)',
        },
        {
            value: 'nai-diffusion-4-curated-preview',
            text: 'NAI Diffusion Anime V4 (Curated)',
        },
        {
            value: 'nai-diffusion-3',
            text: 'NAI Diffusion Anime V3',
        },
        {
            value: 'nai-diffusion-2',
            text: 'NAI Diffusion Anime V2',
        },
        {
            value: 'nai-diffusion-furry-3',
            text: 'NAI Diffusion Furry V3',
        },
    ];
}

export function loadNovelSchedulers() {
    return ['karras', 'native', 'exponential', 'polyexponential'];
}

/**
 * Generates an image in NovelAI API using the provided prompt and configuration settings.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateNovelImage(prompt, negativePrompt, signal) {
    const { steps, width, height, sm, sm_dyn } = getNovelParams();

    const result = await fetch('/api/novelai/generate-image', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            model: extension_settings[SETTINGS_KEY].model,
            sampler: extension_settings[SETTINGS_KEY].sampler,
            scheduler: extension_settings[SETTINGS_KEY].scheduler,
            steps: steps,
            scale: extension_settings[SETTINGS_KEY].scale,
            width: width,
            height: height,
            negative_prompt: negativePrompt,
            upscale_ratio: extension_settings[SETTINGS_KEY].hr_scale,
            decrisper: extension_settings[SETTINGS_KEY].novel_decrisper,
            variety_boost: extension_settings[SETTINGS_KEY].novel_variety_boost,
            sm: sm,
            sm_dyn: sm_dyn,
            seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
        }),
    });

    if (result.ok) {
        const data = await result.text();
        return { format: 'png', data: data };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}

/**
 * Adjusts extension parameters for NovelAI. Applies Anlas guard if needed.
 * @returns {{steps: number, width: number, height: number, sm: boolean, sm_dyn: boolean}} - A tuple of parameters for NovelAI API.
 */
function getNovelParams() {
    let steps = Math.min(extension_settings[SETTINGS_KEY].steps, 50);
    let width = extension_settings[SETTINGS_KEY].width;
    let height = extension_settings[SETTINGS_KEY].height;
    let sm = extension_settings[SETTINGS_KEY].novel_sm;
    let sm_dyn = extension_settings[SETTINGS_KEY].novel_sm_dyn;

    // If a source was never changed after the scheduler setting was added, we need to set it to 'karras' for compatibility.
    const schedulers = loadNovelSchedulers();
    if (!schedulers.includes(extension_settings[SETTINGS_KEY].scheduler)) {
        extension_settings[SETTINGS_KEY].scheduler = 'karras';
    }

    if (extension_settings[SETTINGS_KEY].sampler === 'ddim' ||
        ['nai-diffusion-4-curated-preview', 'nai-diffusion-4-full'].includes(extension_settings[SETTINGS_KEY].model)) {
        sm = false;
        sm_dyn = false;
    }

    // Don't apply Anlas guard if it's disabled.
    if (!extension_settings[SETTINGS_KEY].novel_anlas_guard) {
        return { steps, width, height, sm, sm_dyn };
    }

    const MAX_STEPS = 28;
    const MAX_PIXELS = 1024 * 1024;

    if (width * height > MAX_PIXELS) {
        const ratio = Math.sqrt(MAX_PIXELS / (width * height));

        // Calculate new width and height while maintaining aspect ratio.
        let newWidth = Math.round(width * ratio);
        let newHeight = Math.round(height * ratio);

        // Ensure new dimensions are multiples of 64. If not, reduce accordingly.
        if (newWidth % 64 !== 0) {
            newWidth = newWidth - newWidth % 64;
        }

        if (newHeight % 64 !== 0) {
            newHeight = newHeight - newHeight % 64;
        }

        // If total pixel count after rounding still exceeds MAX_PIXELS, decrease dimension size by 64 accordingly.
        while (newWidth * newHeight > MAX_PIXELS) {
            if (newWidth > newHeight) {
                newWidth -= 64;
            } else {
                newHeight -= 64;
            }
        }

        console.log(`Anlas Guard: Image size (${width}x${height}) > ${MAX_PIXELS}, reducing size to ${newWidth}x${newHeight}`);
        width = newWidth;
        height = newHeight;
    }

    if (steps > MAX_STEPS) {
        console.log(`Anlas Guard: Steps (${steps}) > ${MAX_STEPS}, reducing steps to ${MAX_STEPS}`);
        steps = MAX_STEPS;
    }

    return { steps, width, height, sm, sm_dyn };
}
