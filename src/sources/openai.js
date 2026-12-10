// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { SETTINGS_KEY } from '../fork/namespace.js';

export async function onOpenAiStyleSelect() {
    extension_settings[SETTINGS_KEY].openai_style = String($('#igm_openai_style').find(':selected').val());
    saveSettingsDebounced();
}

export async function onOpenAiQualitySelect() {
    extension_settings[SETTINGS_KEY].openai_quality = String($('#igm_openai_quality').find(':selected').val());
    saveSettingsDebounced();
}

export async function onOpenAiDurationSelect() {
    extension_settings[SETTINGS_KEY].openai_duration = String($('#igm_openai_duration').find(':selected').val());
    saveSettingsDebounced();
}

export async function loadOpenAiModels() {
    return [
        { value: 'gpt-image-2', text: 'gpt-image-2' },
        { value: 'gpt-image-2-2026-04-21', text: 'gpt-image-2-2026-04-21' },
        { value: 'gpt-image-1.5', text: 'gpt-image-1.5' },
        { value: 'gpt-image-1-mini', text: 'gpt-image-1-mini' },
        { value: 'gpt-image-1', text: 'gpt-image-1' },
        { value: 'chatgpt-image-latest', text: 'chatgpt-image-latest' },
        { value: 'dall-e-3', text: 'dall-e-3' },
        { value: 'dall-e-2', text: 'dall-e-2' },
        { value: 'sora-2', text: 'sora-2' },
        { value: 'sora-2-pro', text: 'sora-2-pro' },
    ];
}

/**
 * Generates an image in OpenAI API using the provided prompt and configuration settings.
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateOpenAiImage(prompt, signal) {
    const dalle2PromptLimit = 1000;
    const dalle3PromptLimit = 4000;
    const gptImgPromptLimit = 32000;

    const isDalle2 = /dall-e-2/.test(extension_settings[SETTINGS_KEY].model);
    const isDalle3 = /dall-e-3/.test(extension_settings[SETTINGS_KEY].model);
    const isGptImg = /gpt-image-(1|2|latest)/.test(extension_settings[SETTINGS_KEY].model);
    const isSora2 = /sora-2/.test(extension_settings[SETTINGS_KEY].model);

    if (isDalle2 && prompt.length > dalle2PromptLimit) {
        prompt = prompt.substring(0, dalle2PromptLimit);
    }

    if (isDalle3 && prompt.length > dalle3PromptLimit) {
        prompt = prompt.substring(0, dalle3PromptLimit);
    }

    if (isGptImg && prompt.length > gptImgPromptLimit) {
        prompt = prompt.substring(0, gptImgPromptLimit);
    }

    let width = 1024;
    let height = 1024;
    let aspectRatio = extension_settings[SETTINGS_KEY].width / extension_settings[SETTINGS_KEY].height;

    if (isDalle3 && aspectRatio < 1) {
        height = 1792;
    }

    if (isDalle3 && aspectRatio > 1) {
        width = 1792;
    }

    if (isGptImg && aspectRatio < 1) {
        height = 1536;
    }

    if (isGptImg && aspectRatio > 1) {
        width = 1536;
    }

    if (isDalle2 && (extension_settings[SETTINGS_KEY].width <= 512 && extension_settings[SETTINGS_KEY].height <= 512)) {
        width = 512;
        height = 512;
    }

    if (isSora2) {
        width = aspectRatio >= 1 ? 1280 : 720;
        height = aspectRatio >= 1 ? 720 : 1280;

        const videoResult = await fetch('/api/openai/generate-video', {
            method: 'POST',
            headers: getRequestHeaders(),
            signal: signal,
            body: JSON.stringify({
                prompt: prompt,
                model: extension_settings[SETTINGS_KEY].model,
                size: `${width}x${height}`,
                seconds: extension_settings[SETTINGS_KEY].openai_duration,
            }),
        });

        if (!videoResult.ok) {
            throw new Error(await videoResult.text());
        }

        const { format, data } = await videoResult.json();
        return { format, data };
    }

    const result = await fetch('/api/openai/generate-image', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt: prompt,
            model: extension_settings[SETTINGS_KEY].model,
            size: `${width}x${height}`,
            n: 1,
            quality: isDalle3 ? extension_settings[SETTINGS_KEY].openai_quality : (isGptImg ? extension_settings[SETTINGS_KEY].openai_quality_gpt : undefined),
            style: isDalle3 ? extension_settings[SETTINGS_KEY].openai_style : undefined,
            response_format: isDalle2 || isDalle3 ? 'b64_json' : undefined,
            moderation: isGptImg ? 'low' : undefined,
        }),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: 'png', data: data?.data[0]?.b64_json };
    } else {
        const text = await result.text();
        throw new Error(text);
    }
}
