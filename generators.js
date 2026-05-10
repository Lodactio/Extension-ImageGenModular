import {
    sources,
    comfyTypes,
    PNG_PIXEL,
} from './constants.js';
import { getRequestHeaders } from '../../../../script.js';
import {
    doExtrasFetch,
    getApiUrl,
    modules,
    extension_settings,
} from '../../../extensions.js';
import { getBase64Async } from '../../../utils.js';
import { SECRET_KEYS, secret_state } from '../../../secrets.js';
import {
    clamp,
} from '../../../utils.js';
import { oai_settings } from '../../../openai.js';
import {
    getCharacterAvatarUrl,
    getUserAvatarUrl,
    getClosestAspectRatio,
    getClosestSize,
    getSdRequestBody,
} from './utils.js';

// ─── AUTO / SD WebUI ────────────────────────────────────────────

export async function generateAutoImage(prompt, negativePrompt, signal) {
    const isValidVae = extension_settings.sd.vae && !['N/A', 'Automatic'].includes(extension_settings.sd.vae);
    let payload = {
        ...getSdRequestBody(),
        prompt, negative_prompt: negativePrompt,
        sampler_name: extension_settings.sd.sampler,
        scheduler: extension_settings.sd.scheduler,
        steps: extension_settings.sd.steps,
        cfg_scale: extension_settings.sd.scale,
        width: extension_settings.sd.width, height: extension_settings.sd.height,
        restore_faces: !!extension_settings.sd.restore_faces,
        enable_hr: !!extension_settings.sd.enable_hr,
        hr_upscaler: extension_settings.sd.hr_upscaler,
        hr_scale: extension_settings.sd.hr_scale,
        hr_additional_modules: [],
        denoising_strength: extension_settings.sd.denoising_strength,
        hr_second_pass_steps: extension_settings.sd.hr_second_pass_steps,
        seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        override_settings: {
            CLIP_stop_at_last_layers: extension_settings.sd.clip_skip,
            sd_vae: isValidVae ? extension_settings.sd.vae : undefined,
            forge_additional_modules: isValidVae ? [extension_settings.sd.vae] : undefined,
        },
        override_settings_restore_afterwards: true,
        clip_skip: extension_settings.sd.clip_skip,
        save_images: true, send_images: true,
        do_not_save_grid: false, do_not_save_samples: false,
    };
    if (extension_settings.sd.adetailer_face) {
        payload = deepMerge(payload, {
            alwayson_scripts: {
                ADetailer: { args: [true, true, { 'ad_model': 'face_yolov8n.pt' }] },
            },
        });
    }
    const result = await fetch('/api/sd/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify(payload),
    });
    if (result.ok) { const data = await result.json(); return { format: 'png', data: data.images[0] }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── EXTRAS ─────────────────────────────────────────────────────

export async function generateExtrasImage(prompt, negativePrompt, signal) {
    const url = new URL(getApiUrl());
    url.pathname = '/api/image';
    const result = await doExtrasFetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
        body: JSON.stringify({
            prompt, sampler: extension_settings.sd.sampler,
            steps: extension_settings.sd.steps, scale: extension_settings.sd.scale,
            width: extension_settings.sd.width, height: extension_settings.sd.height,
            negative_prompt: negativePrompt,
            restore_faces: !!extension_settings.sd.restore_faces,
            enable_hr: !!extension_settings.sd.enable_hr,
            karras: !!extension_settings.sd.horde_karras,
            hr_upscaler: extension_settings.sd.hr_upscaler,
            hr_scale: extension_settings.sd.hr_scale,
            denoising_strength: extension_settings.sd.denoising_strength,
            hr_second_pass_steps: extension_settings.sd.hr_second_pass_steps,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── HORDE ──────────────────────────────────────────────────────

export async function generateHordeImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/horde/generate-image', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, sampler: extension_settings.sd.sampler,
            steps: extension_settings.sd.steps, scale: extension_settings.sd.scale,
            width: extension_settings.sd.width, height: extension_settings.sd.height,
            negative_prompt: negativePrompt, model: extension_settings.sd.model,
            nsfw: extension_settings.sd.horde_nsfw,
            restore_faces: !!extension_settings.sd.restore_faces,
            enable_hr: !!extension_settings.sd.enable_hr,
            sanitize: !!extension_settings.sd.horde_sanitize,
            clip_skip: extension_settings.sd.clip_skip,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.text(); return { format: 'webp', data: data }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── SDCPP ──────────────────────────────────────────────────────

export async function generateSdcppImage(prompt, negativePrompt, signal) {
    const payload = {
        url: extension_settings.sd.sdcpp_url, prompt, negative_prompt: negativePrompt,
        steps: extension_settings.sd.steps, cfg_scale: extension_settings.sd.scale,
        width: extension_settings.sd.width, height: extension_settings.sd.height,
        batch_size: 1, seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
    };
    if (extension_settings.sd.sampler && extension_settings.sd.sampler !== 'N/A') payload.sampler_name = extension_settings.sd.sampler;
    if (extension_settings.sd.scheduler && extension_settings.sd.scheduler !== 'N/A') payload.scheduler = extension_settings.sd.scheduler;
    if (Number.isFinite(extension_settings.sd.clip_skip)) payload.clip_skip = extension_settings.sd.clip_skip;
    const result = await fetch('/api/sd/sdcpp/generate', {
        method: 'POST', headers: getRequestHeaders(), signal, body: JSON.stringify(payload),
    });
    if (result.ok) { const data = await result.json(); return { format: 'png', data: data.images?.[0] }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── DRAWTHINGS ─────────────────────────────────────────────────

export async function generateDrawthingsImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/drawthings/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            ...getSdRequestBody(), prompt, negative_prompt: negativePrompt,
            sampler_name: extension_settings.sd.sampler,
            steps: extension_settings.sd.steps, cfg_scale: extension_settings.sd.scale,
            width: extension_settings.sd.width, height: extension_settings.sd.height,
            restore_faces: !!extension_settings.sd.restore_faces,
            enable_hr: !!extension_settings.sd.enable_hr,
            denoising_strength: extension_settings.sd.denoising_strength,
            clip_skip: extension_settings.sd.clip_skip,
            upscaler_scale: extension_settings.sd.hr_scale,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'png', data: data.images[0] }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── NOVELAI ────────────────────────────────────────────────────

export function getNovelParams() {
    let steps = Math.min(extension_settings.sd.steps, 50);
    let width = extension_settings.sd.width;
    let height = extension_settings.sd.height;
    let sm = extension_settings.sd.novel_sm;
    let sm_dyn = extension_settings.sd.novel_sm_dyn;
    const schedulers = ['karras', 'native', 'exponential', 'polyexponential'];
    if (!schedulers.includes(extension_settings.sd.scheduler)) extension_settings.sd.scheduler = 'karras';
    if (extension_settings.sd.sampler === 'ddim' ||
        ['nai-diffusion-4-curated-preview', 'nai-diffusion-4-full'].includes(extension_settings.sd.model)) {
        sm = false; sm_dyn = false;
    }
    if (!extension_settings.sd.novel_anlas_guard) return { steps, width, height, sm, sm_dyn };
    const MAX_STEPS = 28, MAX_PIXELS = 1024 * 1024;
    if (width * height > MAX_PIXELS) {
        const ratio = Math.sqrt(MAX_PIXELS / (width * height));
        let newWidth = Math.round(width * ratio);
        let newHeight = Math.round(height * ratio);
        if (newWidth % 64 !== 0) newWidth = newWidth - newWidth % 64;
        if (newHeight % 64 !== 0) newHeight = newHeight - newHeight % 64;
        while (newWidth * newHeight > MAX_PIXELS) {
            if (newWidth > newHeight) newWidth -= 64; else newHeight -= 64;
        }
        width = newWidth; height = newHeight;
    }
    if (steps > MAX_STEPS) steps = MAX_STEPS;
    return { steps, width, height, sm, sm_dyn };
}

export async function generateNovelImage(prompt, negativePrompt, signal) {
    const { steps, width, height, sm, sm_dyn } = getNovelParams();
    const result = await fetch('/api/novelai/generate-image', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, model: extension_settings.sd.model,
            sampler: extension_settings.sd.sampler, scheduler: extension_settings.sd.scheduler,
            steps, scale: extension_settings.sd.scale, width, height,
            negative_prompt: negativePrompt, upscale_ratio: extension_settings.sd.hr_scale,
            decrisper: extension_settings.sd.novel_decrisper,
            variety_boost: extension_settings.sd.novel_variety_boost,
            sm, sm_dyn,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.text(); return { format: 'png', data: data }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── OPENAI ─────────────────────────────────────────────────────

export async function generateOpenAiImage(prompt, signal) {
    const dalle2PromptLimit = 1000, dalle3PromptLimit = 4000, gptImgPromptLimit = 32000;
    const isDalle2 = /dall-e-2/.test(extension_settings.sd.model);
    const isDalle3 = /dall-e-3/.test(extension_settings.sd.model);
    const isGptImg = /gpt-image-(1|latest)/.test(extension_settings.sd.model);
    const isSora2 = /sora-2/.test(extension_settings.sd.model);
    if (isDalle2 && prompt.length > dalle2PromptLimit) prompt = prompt.substring(0, dalle2PromptLimit);
    if (isDalle3 && prompt.length > dalle3PromptLimit) prompt = prompt.substring(0, dalle3PromptLimit);
    if (isGptImg && prompt.length > gptImgPromptLimit) prompt = prompt.substring(0, gptImgPromptLimit);
    let width = 1024, height = 1024;
    const aspectRatio = extension_settings.sd.width / extension_settings.sd.height;
    if (isDalle3 && aspectRatio < 1) height = 1792;
    if (isDalle3 && aspectRatio > 1) width = 1792;
    if (isGptImg && aspectRatio < 1) height = 1536;
    if (isGptImg && aspectRatio > 1) width = 1536;
    if (isDalle2 && extension_settings.sd.width <= 512 && extension_settings.sd.height <= 512) { width = 512; height = 512; }
    if (isSora2) {
        width = aspectRatio >= 1 ? 1280 : 720;
        height = aspectRatio >= 1 ? 720 : 1280;
        const videoResult = await fetch('/api/openai/generate-video', {
            method: 'POST', headers: getRequestHeaders(), signal,
            body: JSON.stringify({ prompt, model: extension_settings.sd.model, size: `${width}x${height}`, seconds: extension_settings.sd.openai_duration }),
        });
        if (!videoResult.ok) throw new Error(await videoResult.text());
        return await videoResult.json();
    }
    const result = await fetch('/api/openai/generate-image', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, model: extension_settings.sd.model, size: `${width}x${height}`, n: 1,
            quality: isDalle3 ? extension_settings.sd.openai_quality : (isGptImg ? extension_settings.sd.openai_quality_gpt : undefined),
            style: isDalle3 ? extension_settings.sd.openai_style : undefined,
            response_format: isDalle2 || isDalle3 ? 'b64_json' : undefined,
            moderation: isGptImg ? 'low' : undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'png', data: data?.data[0]?.b64_json }; }
    else { const text = await result.text(); throw new Error(text); }
}

// ─── AIMLAPI ────────────────────────────────────────────────────

export async function generateAimlapiImage(prompt, signal) {
    const model = extension_settings.sd.model.toLowerCase();
    const isSdLike = model.startsWith('flux/') || model.startsWith('stable') || model === 'recraft-v3' || model === 'triposr';
    const body = { prompt, model };
    if (isSdLike) {
        body.steps = clamp(extension_settings.sd.steps, 1, 50);
        body.guidance = clamp(extension_settings.sd.scale, 1.5, 5);
        body.width = clamp(extension_settings.sd.width, 256, 1440);
        body.height = clamp(extension_settings.sd.height, 256, 1440);
        if (extension_settings.sd.seed >= 0) body.seed = extension_settings.sd.seed;
    } else {
        body.n = 1;
        body.size = `${extension_settings.sd.width}x${extension_settings.sd.height}`;
        body.quality = extension_settings.sd.openai_quality;
        body.style = extension_settings.sd.openai_style;
    }
    const res = await fetch('/api/sd/aimlapi/generate-image', {
        method: 'POST', headers: getRequestHeaders(), signal, body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(await res.text());
    return await res.json();
}

// ─── COMFYUI (shared logic) ────────────────────────────────────

async function generateComfyImageCommon(prompt, negativePrompt, signal, basePath, placeholders, url) {
    const workflowResponse = await fetch('/api/sd/comfy/workflow', {
        method: 'POST', headers: getRequestHeaders(),
        body: JSON.stringify({ file_name: extension_settings.sd.comfy_workflow }),
    });
    if (!workflowResponse.ok) {
        const text = await workflowResponse.text();
        toastr.error(`Failed to load workflow.\n\n${text}`);
    }
    let workflow = (await workflowResponse.json()).replaceAll('"%prompt%"', JSON.stringify(prompt));
    workflow = workflow.replaceAll('"%negative_prompt%"', JSON.stringify(negativePrompt));
    const seed = extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : Math.round(Math.random() * Number.MAX_SAFE_INTEGER);
    workflow = workflow.replaceAll('"%seed%"', JSON.stringify(seed));
    const denoising_strength = extension_settings.sd.denoising_strength === undefined ? 1.0 : extension_settings.sd.denoising_strength;
    workflow = workflow.replaceAll('"%denoise%"', JSON.stringify(denoising_strength));
    const clip_skip = isNaN(extension_settings.sd.clip_skip) ? -1 : -extension_settings.sd.clip_skip;
    workflow = workflow.replaceAll('"%clip_skip%"', JSON.stringify(clip_skip));
    placeholders.forEach(ph => { workflow = workflow.replaceAll(`"%${ph}%"`, JSON.stringify(extension_settings.sd[ph])); });
    (extension_settings.sd.comfy_placeholders ?? []).forEach(ph => {
        workflow = workflow.replaceAll(`"%${ph.find}%"`, JSON.stringify(substituteParams(ph.replace)));
    });
    if (/%user_avatar%/gi.test(workflow)) {
        const response = await fetch(getUserAvatarUrl());
        if (response.ok) {
            const avatarBlob = await response.blob();
            const avatarBase64DataUrl = await getBase64Async(avatarBlob);
            workflow = workflow.replaceAll('"%user_avatar%"', JSON.stringify(avatarBase64DataUrl.split(',')[1]));
        } else { workflow = workflow.replaceAll('"%user_avatar%"', JSON.stringify(PNG_PIXEL)); }
    }
    if (/%char_avatar%/gi.test(workflow)) {
        const response = await fetch(getCharacterAvatarUrl());
        if (response.ok) {
            const avatarBlob = await response.blob();
            const avatarBase64DataUrl = await getBase64Async(avatarBlob);
            workflow = workflow.replaceAll('"%char_avatar%"', JSON.stringify(avatarBase64DataUrl.split(',')[1]));
        } else { workflow = workflow.replaceAll('"%char_avatar%"', JSON.stringify(PNG_PIXEL)); }
    }
    const promptResult = await fetch(`${basePath}/generate`, {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({ url, prompt: `{ "prompt": ${workflow} }` }),
    });
    if (!promptResult.ok) { const text = await promptResult.text(); throw new Error(text); }
    return await promptResult.json();
}

export async function generateComfyImage(prompt, negativePrompt, signal) {
    return generateComfyImageCommon(prompt, negativePrompt, signal, '/api/sd/comfy',
        ['model', 'vae', 'sampler', 'scheduler', 'steps', 'scale', 'width', 'height'],
        extension_settings.sd.comfy_url);
}

export async function generateComfyRunPodImage(prompt, negativePrompt, signal) {
    return generateComfyImageCommon(prompt, negativePrompt, signal, '/api/sd/comfyrunpod',
        ['steps', 'scale', 'width', 'height'],
        extension_settings.sd.comfy_runpod_url);
}

// ─── TOGETHERAI ─────────────────────────────────────────────────

export async function generateTogetherAIImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/together/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, negative_prompt: negativePrompt, model: extension_settings.sd.model,
            steps: extension_settings.sd.steps, width: extension_settings.sd.width,
            height: extension_settings.sd.height,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) return await result.json();
    else throw new Error(await result.text());
}

// ─── POLLINATIONS ───────────────────────────────────────────────

export async function generatePollinationsImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/pollinations/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, negative_prompt: negativePrompt, model: extension_settings.sd.model,
            width: extension_settings.sd.width, height: extension_settings.sd.height,
            enhance: extension_settings.sd.pollinations_enhance,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: data?.format, data: data?.image }; }
    else throw new Error(await result.text());
}

// ─── STABILITY ──────────────────────────────────────────────────

export async function generateStabilityImage(prompt, negativePrompt, signal) {
    const IMAGE_FORMAT = 'png', PROMPT_LIMIT = 10000;
    const response = await fetch('/api/sd/stability/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            model: extension_settings.sd.model,
            payload: {
                prompt: prompt.slice(0, PROMPT_LIMIT),
                negative_prompt: negativePrompt.slice(0, PROMPT_LIMIT),
                aspect_ratio: getClosestAspectRatio(extension_settings.sd.width, extension_settings.sd.height, 'stability'),
                seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
                style_preset: extension_settings.sd.stability_style_preset,
                output_format: IMAGE_FORMAT,
            },
        }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    const base64Image = await response.text();
    return { format: IMAGE_FORMAT, data: base64Image };
}

// ─── HUGGINGFACE ────────────────────────────────────────────────

export async function generateHuggingFaceImage(prompt, signal) {
    const result = await fetch('/api/sd/huggingface/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({ model: extension_settings.sd.huggingface_model_id, prompt }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── CHUTES ─────────────────────────────────────────────────────

export async function generateChutesImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/chutes/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            model: extension_settings.sd.model, prompt, negative_prompt: negativePrompt,
            width: extension_settings.sd.width, height: extension_settings.sd.height,
            steps: extension_settings.sd.steps, guidance_scale: extension_settings.sd.scale,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── ELECTRON HUB ───────────────────────────────────────────────

export async function generateElectronHubImage(prompt, signal) {
    const size = await getClosestSize(extension_settings.sd.width, extension_settings.sd.height);
    const result = await fetch('/api/sd/electronhub/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            model: extension_settings.sd.model, prompt, size,
            quality: String(extension_settings.sd.electronhub_quality || '').trim() || undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── NANOGPT ────────────────────────────────────────────────────

export async function generateNanoGPTImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/nanogpt/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            model: extension_settings.sd.model, prompt, negative_prompt: negativePrompt,
            num_steps: parseInt(extension_settings.sd.steps),
            scale: parseFloat(extension_settings.sd.scale),
            width: parseInt(extension_settings.sd.width),
            height: parseInt(extension_settings.sd.height),
            resolution: `${extension_settings.sd.width}x${extension_settings.sd.height}`,
            showExplicitContent: true, nImages: 1,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── BFL ────────────────────────────────────────────────────────

export async function generateBflImage(prompt, signal) {
    const result = await fetch('/api/sd/bfl/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, model: extension_settings.sd.model,
            steps: clamp(extension_settings.sd.steps, 1, 50),
            guidance: clamp(extension_settings.sd.scale, 1.5, 5),
            width: clamp(extension_settings.sd.width, 256, 1440),
            height: clamp(extension_settings.sd.height, 256, 1440),
            prompt_upsampling: !!extension_settings.sd.bfl_upsampling,
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── FAL.AI ─────────────────────────────────────────────────────

export async function generateFalaiImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/falai/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, negative_prompt: negativePrompt, model: extension_settings.sd.model,
            steps: clamp(extension_settings.sd.steps, 1, 50),
            guidance: clamp(extension_settings.sd.scale, 1.5, 5),
            width: clamp(extension_settings.sd.width, 256, 1440),
            height: clamp(extension_settings.sd.height, 256, 1440),
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── XAI ────────────────────────────────────────────────────────

export async function generateXAIImage(prompt, _negativePrompt, signal) {
    let aspectRatio, resolution;
    if (/grok-imagine/.test(extension_settings.sd.model)) {
        const resolutionThreshold = 1296 * 864;
        const use2kResolution = (extension_settings.sd.width * extension_settings.sd.height) > resolutionThreshold;
        aspectRatio = getClosestAspectRatio(extension_settings.sd.width, extension_settings.sd.height, 'xai');
        resolution = use2kResolution ? '2k' : '1k';
    }
    const result = await fetch('/api/sd/xai/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({ prompt, model: extension_settings.sd.model, aspect_ratio: aspectRatio, resolution }),
    });
    if (result.ok) { const data = await result.json(); return { format: data.format, data: data.image }; }
    else throw new Error(await result.text());
}

// ─── GOOGLE ─────────────────────────────────────────────────────

export async function generateGoogleImage(prompt, negativePrompt, signal) {
    const isVeo = /^veo-/.test(extension_settings.sd.model);
    if (isVeo) {
        const aspectRatio = extension_settings.sd.width / extension_settings.sd.height;
        const maxPromptLength = 3000;
        const videoResult = await fetch('/api/google/generate-video', {
            method: 'POST', headers: getRequestHeaders(), signal,
            body: JSON.stringify({
                prompt: prompt.slice(0, maxPromptLength),
                aspect_ratio: aspectRatio >= 1 ? '16:9' : '9:16',
                seconds: extension_settings.sd.google_duration,
                negative_prompt: negativePrompt,
                model: extension_settings.sd.model,
                api: extension_settings.sd.google_api || 'makersuite',
                seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
                vertexai_auth_mode: oai_settings.vertexai_auth_mode,
                vertexai_region: oai_settings.vertexai_region,
                vertexai_express_project_id: oai_settings.vertexai_express_project_id,
            }),
        });
        if (!videoResult.ok) throw new Error(await videoResult.text());
        const data = await videoResult.json();
        return { format: 'mp4', data: data.video };
    }
    const result = await fetch('/api/google/generate-image', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            prompt, aspect_ratio: getClosestAspectRatio(extension_settings.sd.width, extension_settings.sd.height, 'google'),
            negative_prompt: negativePrompt, model: extension_settings.sd.model,
            enhance: extension_settings.sd.google_enhance,
            api: extension_settings.sd.google_api || 'makersuite',
            seed: extension_settings.sd.seed >= 0 ? extension_settings.sd.seed : undefined,
            vertexai_auth_mode: oai_settings.vertexai_auth_mode,
            vertexai_region: oai_settings.vertexai_region,
            vertexai_express_project_id: oai_settings.vertexai_express_project_id,
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    else throw new Error(await result.text());
}

// ─── Z.AI ───────────────────────────────────────────────────────

export async function generateZaiImage(prompt, signal) {
    if (/(cogvideox|vidu)/.test(extension_settings.sd.model)) {
        const videoParams = {};
        if (/cogvideox/.test(extension_settings.sd.model)) {
            const cogVideoSizes = ['1280x720', '720x1280', '1024x1024', '1080x1920', '2048x1080', '3840x2160'];
            videoParams.quality = extension_settings.sd.openai_quality === 'hd' ? 'quality' : 'speed';
            videoParams.size = await getClosestSize(extension_settings.sd.width, extension_settings.sd.height, cogVideoSizes);
        }
        if (/vidu/.test(extension_settings.sd.model)) {
            videoParams.aspect_ratio = getClosestAspectRatio(extension_settings.sd.width, extension_settings.sd.height, 'zai');
        }
        const videoResult = await fetch('/api/sd/zai/generate-video', {
            method: 'POST', headers: getRequestHeaders(), signal,
            body: JSON.stringify({ prompt, model: extension_settings.sd.model, ...videoParams }),
        });
        if (videoResult.ok) { const data = await videoResult.json(); return { format: data.format, data: data.video }; }
        throw new Error(await videoResult.text());
    } else {
        const isGlmImage = /glm-image/.test(extension_settings.sd.model);
        const multiple = isGlmImage ? 32 : 16;
        let width = clamp(Math.round(extension_settings.sd.width / multiple) * multiple, 512, 2048);
        let height = clamp(Math.round(extension_settings.sd.height / multiple) * multiple, 512, 2048);
        if (!isGlmImage) {
            while ((width * height) > Math.pow(2, 21)) {
                if (width >= height) width -= multiple; else height -= multiple;
            }
        }
        const result = await fetch('/api/sd/zai/generate', {
            method: 'POST', headers: getRequestHeaders(), signal,
            body: JSON.stringify({ prompt, model: extension_settings.sd.model, quality: extension_settings.sd.openai_quality, size: `${width}x${height}` }),
        });
        if (result.ok) { const data = await result.json(); return { format: data.format, data: data.image }; }
        throw new Error(await result.text());
    }
}

// ─── OPENROUTER ─────────────────────────────────────────────────

export async function generateOpenRouterImage(prompt, signal) {
    const result = await fetch('/api/openrouter/image/generate', {
        method: 'POST', headers: getRequestHeaders(), signal,
        body: JSON.stringify({
            model: extension_settings.sd.model, prompt,
            aspect_ratio: getClosestAspectRatio(extension_settings.sd.width, extension_settings.sd.height, 'stability'),
        }),
    });
    if (result.ok) { const data = await result.json(); return { format: 'jpg', data: data.image }; }
    throw new Error(await result.text());
}