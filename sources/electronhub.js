/**
 * Image Generation Extension — electronhub Source
 * Generation and model/sampler loading for the "electronhub" backend.
 */

import { sources, generationMode } from '../constants.js';
import { extension_settings } from '../../../../extensions.js';
import { saveSettingsDebounced } from '../../../../../script.js';

/**
 * Generates an image using the Electron Hub API.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateElectronHubImage(prompt, signal) {
    const size = await getClosestSize(extension_settings.sd.width, extension_settings.sd.height);

    const result = await fetch('/api/sd/electronhub/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            model: extension_settings.sd.model,
            prompt: prompt,
            size: size,
            quality: String(extension_settings.sd.electronhub_quality || '').trim() || undefined,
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

export async function loadElectronHubModels() {
    if (!secret_state[SECRET_KEYS.ELECTRONHUB]) {
        console.debug('Electron Hub API key is not set.');
        return [];
    }

    const result = await fetch('/api/sd/electronhub/models', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    function getModelName(model) {
        const name = String(model?.name || model?.id || '');
        const premium = model?.premium_model ? ' | Premium' : '';
        let price = 'Unknown';
        if (model?.pricing?.type === 'per_image') {
            const coeff = Number(model.pricing.coefficient);
            if (!isNaN(coeff)) {
                price = `$${coeff}/image`;
            }
        }
        return `${name} | ${price}${premium}`;
    }

    if (result.ok) {
        /** @type {any[]} */
        const data = await result.json();
        return Array.isArray(data) ? data.map(m => ({ ...m, text: getModelName(m) })) : [];
    }

    return [];
}

/**
 * Ensure the Electron Hub quality select is populated based on the selected model.
 * @param {any[]} models Array of models
 */
export function ensureElectronHubQualitySelect(models) {
    try {
        const modelId = String(extension_settings.sd.model || '');
        if (!modelId) return;

        const model = Array.isArray(models) ? models.find(m => String(m?.id) === modelId) : undefined;
        const qualities = Array.isArray(model?.qualities) ? model.qualities : undefined;

        const $qualityRow = $('#sd_electronhub_quality_row');
        const $select = $('#sd_electronhub_quality');

        $qualityRow.toggle(!!qualities && qualities.length > 0);
        $select.empty();

        if (!qualities || qualities.length === 0) {
            extension_settings.sd.electronhub_quality = undefined;
            saveSettingsDebounced();
            return;
        }

        for (const q of qualities) {
            const opt = document.createElement('option');
            opt.value = String(q);
            opt.textContent = String(q);
            opt.selected = String(q) === String(extension_settings.sd.electronhub_quality || '');
            $select.append(opt);
        }

        if (!$select.val()) {
            const first = String(qualities[0]);
            extension_settings.sd.electronhub_quality = first;
            $select.val(first);
            saveSettingsDebounced();
        }
    } catch (e) {
        console.error(e);
    }
}
