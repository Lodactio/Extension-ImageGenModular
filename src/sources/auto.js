// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { deepMerge } from '../../../../../utils.js';
import { placeholderVae } from '../constants.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { loadSettingOptions } from '../loaders.js';
import { getSdRequestBody } from '../utils.js';

export function onAutoUrlInput() {
    extension_settings[SETTINGS_KEY].auto_url = $('#igm_auto_url').val();
    saveSettingsDebounced();
}

export function onAutoAuthInput() {
    extension_settings[SETTINGS_KEY].auto_auth = $('#igm_auto_auth').val();
    saveSettingsDebounced();
}

export async function validateAutoUrl() {
    try {
        if (!extension_settings[SETTINGS_KEY].auto_url) {
            throw new Error('URL is not set.');
        }

        const result = await fetch('/api/sd/ping', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        await loadSettingOptions();
        toastr.success('SD WebUI API connected.');
    } catch (error) {
        toastr.error(`Could not validate SD WebUI API: ${error.message}`);
    }
}

export async function getAutoRemoteModel() {
    try {
        const result = await fetch('/api/sd/get-model', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        return await result.text();
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function getAutoRemoteUpscalers() {
    try {
        const result = await fetch('/api/sd/upscalers', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        return await result.json();
    } catch (error) {
        console.error(error);
        return [extension_settings[SETTINGS_KEY].hr_upscaler];
    }
}

export async function getAutoRemoteSchedulers() {
    try {
        const result = await fetch('/api/sd/schedulers', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        return await result.json();
    } catch (error) {
        console.error(error);
        return ['N/A'];
    }
}

export async function updateAutoRemoteModel() {
    try {
        const result = await fetch('/api/sd/set-model', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({ ...getSdRequestBody(), model: extension_settings[SETTINGS_KEY].model }),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        console.log('Model successfully updated on SD WebUI remote.');
    } catch (error) {
        console.error(error);
        toastr.error(`Could not update SD WebUI model: ${error.message}`);
    }
}

export async function loadAutoSamplers() {
    if (!extension_settings[SETTINGS_KEY].auto_url) {
        return [];
    }

    try {
        const result = await fetch('/api/sd/samplers', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        return await result.json();
    } catch (error) {
        return [];
    }
}

export async function loadAutoModels() {
    if (!extension_settings[SETTINGS_KEY].auto_url) {
        return [];
    }

    try {
        const currentModel = await getAutoRemoteModel();

        if (currentModel) {
            extension_settings[SETTINGS_KEY].model = currentModel;
        }

        const result = await fetch('/api/sd/models', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        const upscalers = await getAutoRemoteUpscalers();

        if (Array.isArray(upscalers) && upscalers.length > 0) {
            $('#igm_hr_upscaler').empty();

            for (const upscaler of upscalers) {
                const option = document.createElement('option');
                option.innerText = upscaler;
                option.value = upscaler;
                option.selected = upscaler === extension_settings[SETTINGS_KEY].hr_upscaler;
                $('#igm_hr_upscaler').append(option);
            }
        }

        return await result.json();
    } catch (error) {
        return [];
    }
}

export async function loadAutoVaes() {
    if (!extension_settings[SETTINGS_KEY].auto_url) {
        return ['N/A'];
    }

    try {
        const result = await fetch('/api/sd/vaes', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify(getSdRequestBody()),
        });

        if (!result.ok) {
            throw new Error('SD WebUI returned an error.');
        }

        const data = await result.json();
        Array.isArray(data) && data.unshift(placeholderVae);
        return data;
    } catch (error) {
        return ['N/A'];
    }
}

/**
 * Generates an image in SD WebUI API using the provided prompt and configuration settings.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateAutoImage(prompt, negativePrompt, signal) {
    const isValidVae = extension_settings[SETTINGS_KEY].vae && !['N/A', placeholderVae].includes(extension_settings[SETTINGS_KEY].vae);
    let payload = {
        ...getSdRequestBody(),
        prompt: prompt,
        negative_prompt: negativePrompt,
        sampler_name: extension_settings[SETTINGS_KEY].sampler,
        scheduler: extension_settings[SETTINGS_KEY].scheduler,
        steps: extension_settings[SETTINGS_KEY].steps,
        cfg_scale: extension_settings[SETTINGS_KEY].scale,
        width: extension_settings[SETTINGS_KEY].width,
        height: extension_settings[SETTINGS_KEY].height,
        restore_faces: !!extension_settings[SETTINGS_KEY].restore_faces,
        enable_hr: !!extension_settings[SETTINGS_KEY].enable_hr,
        hr_upscaler: extension_settings[SETTINGS_KEY].hr_upscaler,
        hr_scale: extension_settings[SETTINGS_KEY].hr_scale,
        hr_additional_modules: [],
        denoising_strength: extension_settings[SETTINGS_KEY].denoising_strength,
        hr_second_pass_steps: extension_settings[SETTINGS_KEY].hr_second_pass_steps,
        seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
        override_settings: {
            CLIP_stop_at_last_layers: extension_settings[SETTINGS_KEY].clip_skip,
            sd_vae: isValidVae ? extension_settings[SETTINGS_KEY].vae : undefined,
            forge_additional_modules: isValidVae ? [extension_settings[SETTINGS_KEY].vae] : undefined, // For SD Forge
        },
        override_settings_restore_afterwards: true,
        clip_skip: extension_settings[SETTINGS_KEY].clip_skip, // For SD.Next
        save_images: true,
        send_images: true,
        do_not_save_grid: false,
        do_not_save_samples: false,
    };

    // Conditionally add the ADetailer if adetailer_face is enabled
    if (extension_settings[SETTINGS_KEY].adetailer_face) {
        payload = deepMerge(payload, {
            alwayson_scripts: {
                ADetailer: {
                    args: [
                        true, // ad_enable
                        true, // skip_img2img
                        {
                            'ad_model': 'face_yolov8n.pt',
                        },
                    ],
                },
            },
        });
    }

    // Make the fetch call with the payload
    const result = await fetch('/api/sd/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify(payload),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: 'png', data: data.images[0] };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}
