// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { oai_settings } from '../../../../../openai.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export async function loadWorkersAIImageModels() {
    $('#igm_cf_workers_key').toggleClass('success', !!secret_state[SECRET_KEYS.WORKERS_AI]);

    if (!secret_state[SECRET_KEYS.WORKERS_AI]) {
        return [];
    }

    if (!oai_settings.workers_ai_account_id) {
        toastr.warning('Workers AI account ID is required. Save it in the "API Connections" panel.', 'Image Generation');
        return [];
    }

    const result = await fetch('/api/sd/workersai/models', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            account_id: oai_settings.workers_ai_account_id,
        }),
    });

    if (result.ok) {
        return await result.json();
    }

    return [];
}

export async function generateWorkersAIImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/workersai/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            negative_prompt: negativePrompt,
            model: extension_settings[SETTINGS_KEY].model,
            width: extension_settings[SETTINGS_KEY].width,
            height: extension_settings[SETTINGS_KEY].height,
            steps: extension_settings[SETTINGS_KEY].steps,
            scale: extension_settings[SETTINGS_KEY].scale,
            seed: extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : undefined,
            account_id: oai_settings.workers_ai_account_id,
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
