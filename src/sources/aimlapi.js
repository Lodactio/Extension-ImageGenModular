// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { clamp } from '../../../../../utils.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export async function loadAimlapiModels() {
    $('#igm_aimlapi_key').toggleClass('success', !!secret_state[SECRET_KEYS.AIMLAPI]);

    const result = await fetch('/api/sd/aimlapi/models', {
        method: 'POST',
        headers: getRequestHeaders({ omitContentType: true }),
    });

    if (!result.ok) {
        return [];
    }

    const json = await result.json();

    return (json.data || []);
}

/**
 * Universal image generation via AIMLAPI:
 * - Builds the right request body for any model (OpenAI vs SD/Flux/Recraft).
 * - Extracts the URL or base64 response.
 * - If it’s a URL, fetches the image and converts to base64.
 * - Returns { format: 'png', data: '<base64 string>' }, ready for saveBase64AsFile().
 */
export async function generateAimlapiImage(prompt, signal) {
    const model = extension_settings[SETTINGS_KEY].model.toLowerCase();
    const isSdLike =
        model.startsWith('flux/') ||
        model.startsWith('stable') ||
        model === 'recraft-v3' ||
        model === 'triposr';

    const body = { prompt, model };
    if (isSdLike) {
        body.steps = clamp(extension_settings[SETTINGS_KEY].steps, 1, 50);
        body.guidance = clamp(extension_settings[SETTINGS_KEY].scale, 1.5, 5);
        body.width = clamp(extension_settings[SETTINGS_KEY].width, 256, 1440);
        body.height = clamp(extension_settings[SETTINGS_KEY].height, 256, 1440);
        if (extension_settings[SETTINGS_KEY].seed >= 0) body.seed = extension_settings[SETTINGS_KEY].seed;
    } else {
        body.n = 1;
        body.size = `${extension_settings[SETTINGS_KEY].width}x${extension_settings[SETTINGS_KEY].height}`;
        body.quality = extension_settings[SETTINGS_KEY].openai_quality;
        body.style = extension_settings[SETTINGS_KEY].openai_style;
    }

    const res = await fetch('/api/sd/aimlapi/generate-image', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal,
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(await res.text());

    const { format, data } = await res.json();
    return { format, data };
}
