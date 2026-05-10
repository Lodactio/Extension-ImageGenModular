import {
    sources,
    comfyTypes,
} from './constants.js';
import { getRequestHeaders } from '../../../../script.js';
import {
    doExtrasFetch,
    getApiUrl,
    modules,
    extension_settings,
} from '../../../extensions.js';
import {
    getSdRequestBody,
    switchModelSpecificControls,
    ensureElectronHubQualitySelect,
} from './utils.js';
import { SECRET_KEYS, secret_state } from '../../../secrets.js';
import { t } from '../../../i18n.js';

export async function loadSettingOptions() {
    return Promise.all([loadSamplers(), loadModels(), loadSchedulers(), loadVaes(), loadComfyWorkflows()]);
}

// ─── SAMPLERS ───────────────────────────────────────────────────

export async function loadSamplers() {
    $('#sd_sampler').empty();
    let samplers = [];
    switch (extension_settings.sd.source) {
        case sources.extras: samplers = await loadExtrasSamplers(); break;
        case sources.horde: samplers = await loadHordeSamplers(); break;
        case sources.auto: samplers = await loadAutoSamplers(); break;
        case sources.sdcpp: samplers = await loadSdcppSamplers(); break;
        case sources.drawthings: samplers = await loadDrawthingsSamplers(); break;
        case sources.novel: samplers = await loadNovelSamplers(); break;
        case sources.vlad: samplers = await loadVladSamplers(); break;
        case sources.comfy: samplers = await loadComfySamplers(); break;
        default: samplers = ['N/A']; break;
    }
    for (const sampler of samplers) {
        const option = document.createElement('option');
        option.innerText = sampler; option.value = sampler;
        option.selected = sampler === extension_settings.sd.sampler;
        $('#sd_sampler').append(option);
    }
    if (!extension_settings.sd.sampler && samplers.length > 0) {
        extension_settings.sd.sampler = samplers[0];
        $('#sd_sampler').val(extension_settings.sd.sampler).trigger('change');
    }
}

async function loadHordeSamplers() {
    const r = await fetch('/api/horde/sd-samplers', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
async function loadExtrasSamplers() {
    if (!modules.includes('sd')) return [];
    const url = new URL(getApiUrl()); url.pathname = '/api/image/samplers';
    const r = await doExtrasFetch(url);
    return r.ok ? (await r.json()).samplers : [];
}
async function loadAutoSamplers() {
    if (!extension_settings.sd.auto_url) return [];
    try {
        const r = await fetch('/api/sd/samplers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        return r.ok ? await r.json() : [];
    } catch { return []; }
}
function loadSdcppSamplers() {
    return ['euler', 'euler_a', 'heun', 'dpm2', 'dpm++2s_a', 'dpm++2m', 'dpm++2mv2', 'ipndm', 'ipndm_v', 'lcm', 'ddim_trailing', 'tcd'];
}
function loadDrawthingsSamplers() {
    return ['UniPC', 'DPM++ 2M Karras', 'Euler a', 'DPM++ SDE Karras', 'PLMS', 'DDIM', 'LCM', 'Euler A Substep', 'DPM++ SDE Substep', 'TCD'];
}
async function loadVladSamplers() {
    if (!extension_settings.sd.vlad_url) return [];
    try {
        const r = await fetch('/api/sd/samplers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        return r.ok ? await r.json() : [];
    } catch { return []; }
}
function loadNovelSamplers() {
    return ['k_euler_ancestral', 'k_euler', 'k_dpmpp_2m', 'k_dpmpp_sde', 'k_dpmpp_2s_ancestral', 'k_dpm_fast', 'ddim'];
}
async function loadComfySamplers() {
    if (extension_settings.sd.comfy_type === comfyTypes.runpod_serverless) return ['N/A'];
    if (!extension_settings.sd.comfy_url) return [];
    try {
        const r = await fetch('/api/sd/comfy/samplers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_url }) });
        return r.ok ? await r.json() : [];
    } catch { return []; }
}

// ─── MODELS ─────────────────────────────────────────────────────

export async function loadModels() {
    $('#sd_model').empty();
    let models = [];
    switch (extension_settings.sd.source) {
        case sources.extras: models = await loadExtrasModels(); break;
        case sources.horde: models = await loadHordeModels(); break;
        case sources.auto: models = await loadAutoModels(); break;
        case sources.sdcpp: models = [{ value: '', text: 'N/A' }]; break;
        case sources.drawthings: models = await loadDrawthingsModels(); break;
        case sources.novel: models = await loadNovelModels(); break;
        case sources.vlad: models = await loadVladModels(); break;
        case sources.openai: models = await loadOpenAiModels(); break;
        case sources.aimlapi: models = await loadAimlapiModels(); break;
        case sources.comfy: models = await loadComfyModels(); break;
        case sources.togetherai: models = await loadTogetherAIModels(); break;
        case sources.pollinations: models = await loadPollinationsModels(); break;
        case sources.stability: models = await loadStabilityModels(); break;
        case sources.huggingface: models = [{ value: '', text: t`<Enter Model ID above>` }]; break;
        case sources.chutes: models = await loadChutesModels(); break;
        case sources.electronhub: models = await loadElectronHubModels(); break;
        case sources.nanogpt: models = await loadNanoGPTModels(); break;
        case sources.bfl: models = await loadBflModels(); break;
        case sources.falai: models = await loadFalaiModels(); break;
        case sources.xai: models = await loadXAIModels(); break;
        case sources.google: models = await loadGoogleModels(); break;
        case sources.zai: models = await loadZaiModels(); break;
        case sources.openrouter: models = await loadOpenRouterModels(); break;
    }
    if (extension_settings.sd.source === sources.electronhub) ensureElectronHubQualitySelect(models);
    switchModelSpecificControls(extension_settings.sd.model);
    for (const model of models) {
        const option = document.createElement('option');
        option.innerText = model.text; option.value = model.value;
        option.selected = model.value === extension_settings.sd.model;
        $(option).data('model', model);
        $('#sd_model').append(option);
    }
    if (!extension_settings.sd.model && models.length > 0) {
        extension_settings.sd.model = models[0].value;
        $('#sd_model').val(extension_settings.sd.model).trigger('change');
    }
}

async function loadHordeModels() {
    const r = await fetch('/api/horde/sd-models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    if (!r.ok) return [];
    const data = await r.json();
    data.sort((a, b) => b.count - a.count);
    return data.map(x => ({ value: x.name, text: `${x.name} (ETA: ${x.eta}s, Queue: ${x.queued}, Workers: ${x.count})` }));
}
async function loadExtrasModels() {
    if (!modules.includes('sd')) return [];
    const url = new URL(getApiUrl()); url.pathname = '/api/image/model';
    const cur = await doExtrasFetch(url);
    if (cur.ok) extension_settings.sd.model = (await cur.json()).model;
    url.pathname = '/api/image/models';
    const r = await doExtrasFetch(url);
    return r.ok ? (await r.json()).models.map(x => ({ value: x, text: x })) : [];
}
async function getAutoRemoteModel() {
    const r = await fetch('/api/sd/get-model', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
    return r.ok ? await r.text() : null;
}
async function getAutoRemoteUpscalers() {
    const r = await fetch('/api/sd/upscalers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
    return r.ok ? await r.json() : [extension_settings.sd.hr_upscaler];
}
async function getAutoRemoteSchedulers() {
    const r = await fetch('/api/sd/schedulers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
    return r.ok ? await r.json() : ['N/A'];
}
export async function updateAutoRemoteModel() {
    try {
        const r = await fetch('/api/sd/set-model', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ ...getSdRequestBody(), model: extension_settings.sd.model }) });
        if (!r.ok) throw new Error('SD WebUI returned an error.');
    } catch (error) { console.error(error); toastr.error(`Could not update SD WebUI model: ${error.message}`); }
}
export async function updateExtrasRemoteModel() {
    const url = new URL(getApiUrl()); url.pathname = '/api/image/model';
    await doExtrasFetch(url, { method: 'POST', body: JSON.stringify({ model: extension_settings.sd.model }) });
}
async function loadAutoModels() {
    if (!extension_settings.sd.auto_url) return [];
    try {
        const currentModel = await getAutoRemoteModel();
        if (currentModel) extension_settings.sd.model = currentModel;
        const r = await fetch('/api/sd/models', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        if (!r.ok) throw new Error('SD WebUI returned an error.');
        const upscalers = await getAutoRemoteUpscalers();
        if (Array.isArray(upscalers) && upscalers.length > 0) {
            $('#sd_hr_upscaler').empty();
            for (const u of upscalers) { const o = document.createElement('option'); o.innerText = u; o.value = u; o.selected = u === extension_settings.sd.hr_upscaler; $('#sd_hr_upscaler').append(o); }
        }
        return await r.json();
    } catch { return []; }
}

// DrawThings
async function getDrawthingsRemoteModel() {
    const r = await fetch('/api/sd/drawthings/get-model', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
    return r.ok ? await r.text() : null;
}
async function getDrawthingsRemoteUpscalers() {
    const r = await fetch('/api/sd/drawthings/get-upscaler', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
    if (!r.ok) return ['N/A'];
    const data = await r.text();
    return data ? [data] : ['N/A'];
}
async function loadDrawthingsModels() {
    if (!extension_settings.sd.drawthings_url) return [];
    try {
        const currentModel = await getDrawthingsRemoteModel();
        if (currentModel) extension_settings.sd.model = currentModel;
        const data = [{ value: currentModel, text: currentModel }];
        const upscalers = await getDrawthingsRemoteUpscalers();
        if (Array.isArray(upscalers) && upscalers.length > 0) {
            $('#sd_hr_upscaler').empty();
            for (const u of upscalers) { const o = document.createElement('option'); o.innerText = u; o.value = u; o.selected = u === extension_settings.sd.hr_upscaler; $('#sd_hr_upscaler').append(o); }
        }
        return data;
    } catch { return []; }
}

// Vlad
async function getVladRemoteUpscalers() {
    const r = await fetch('/api/sd/sd-next/upscalers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
    return r.ok ? await r.json() : [extension_settings.sd.hr_upscaler];
}
async function loadVladModels() {
    if (!extension_settings.sd.vlad_url) return [];
    try {
        const currentModel = await getAutoRemoteModel();
        if (currentModel) extension_settings.sd.model = currentModel;
        const r = await fetch('/api/sd/models', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        if (!r.ok) throw new Error('SD.Next returned an error.');
        const upscalers = await getVladRemoteUpscalers();
        if (Array.isArray(upscalers) && upscalers.length > 0) {
            $('#sd_hr_upscaler').empty();
            for (const u of upscalers) { const o = document.createElement('option'); o.innerText = u; o.value = u; o.selected = u === extension_settings.sd.hr_upscaler; $('#sd_hr_upscaler').append(o); }
        }
        return await r.json();
    } catch { return []; }
}

// Cloud API models
function loadNovelModels() {
    return [
        { value: 'nai-diffusion-4-5-full', text: 'NAI Diffusion Anime V4.5 (Full)' },
        { value: 'nai-diffusion-4-5-curated', text: 'NAI Diffusion Anime V4.5 (Curated)' },
        { value: 'nai-diffusion-4-full', text: 'NAI Diffusion Anime V4 (Full)' },
        { value: 'nai-diffusion-4-curated-preview', text: 'NAI Diffusion Anime V4 (Curated)' },
        { value: 'nai-diffusion-3', text: 'NAI Diffusion Anime V3' },
        { value: 'nai-diffusion-2', text: 'NAI Diffusion Anime V2' },
        { value: 'nai-diffusion-furry-3', text: 'NAI Diffusion Furry V3' },
    ];
}
function loadOpenAiModels() {
    return [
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
async function loadAimlapiModels() {
    $('#sd_aimlapi_key').toggleClass('success', !!secret_state[SECRET_KEYS.AIMLAPI]);
    const r = await fetch('/api/sd/aimlapi/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? (await r.json()).data || [] : [];
}
function loadStabilityModels() {
    $('#sd_stability_key').toggleClass('success', !!secret_state[SECRET_KEYS.STABILITY]);
    return [
        { value: 'stable-image-ultra', text: 'Stable Image Ultra' },
        { value: 'stable-image-core', text: 'Stable Image Core' },
        { value: 'stable-diffusion-3', text: 'Stable Diffusion 3' },
    ];
}
function loadBflModels() {
    $('#sd_bfl_key').toggleClass('success', !!secret_state[SECRET_KEYS.BFL]);
    return [
        { value: 'flux-pro-1.1-ultra', text: 'flux-pro-1.1-ultra' },
        { value: 'flux-pro-1.1', text: 'flux-pro-1.1' },
        { value: 'flux-pro', text: 'flux-pro' },
        { value: 'flux-dev', text: 'flux-dev' },
    ];
}
function loadXAIModels() {
    return [
        { value: 'grok-imagine-image', text: 'grok-imagine-image' },
        { value: 'grok-imagine-image-pro', text: 'grok-imagine-image-pro' },
    ];
}
async function loadPollinationsModels() {
    $('#sd_pollinations_key').toggleClass('success', !!secret_state[SECRET_KEYS.POLLINATIONS]);
    const r = await fetch('/api/sd/pollinations/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
async function loadTogetherAIModels() {
    if (!secret_state[SECRET_KEYS.TOGETHERAI]) return [];
    const r = await fetch('/api/sd/together/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
async function loadChutesModels() {
    if (!secret_state[SECRET_KEYS.CHUTES]) return [];
    const r = await fetch('/api/sd/chutes/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
async function loadElectronHubModels() {
    if (!secret_state[SECRET_KEYS.ELECTRONHUB]) return [];
    const r = await fetch('/api/sd/electronhub/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    if (!r.ok) return [];
    const data = await r.json();
    const getModelName = (model) => {
        const name = String(model?.name || model?.id || '');
        const premium = model?.premium_model ? ' | Premium' : '';
        let price = 'Unknown';
        if (model?.pricing?.type === 'per_image') { const coeff = Number(model.pricing.coefficient); if (!isNaN(coeff)) price = `$${coeff}/image`; }
        return `${name} | ${price}${premium}`;
    };
    return Array.isArray(data) ? data.map(m => ({ ...m, text: getModelName(m) })) : [];
}
async function loadNanoGPTModels() {
    if (!secret_state[SECRET_KEYS.NANOGPT]) return [];
    const r = await fetch('/api/sd/nanogpt/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
async function loadFalaiModels() {
    $('#sd_falai_key').toggleClass('success', !!secret_state[SECRET_KEYS.FALAI]);
    const r = await fetch('/api/sd/falai/models', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
function loadGoogleModels() {
    return [
        'imagen-4.0-generate-001', 'imagen-4.0-ultra-generate-001', 'imagen-4.0-fast-generate-001',
        'imagen-3.0-generate-002', 'imagen-3.0-generate-001', 'imagen-3.0-fast-generate-001',
        'imagegeneration@006', 'imagegeneration@005', 'imagegeneration@002',
        'veo-3.1-generate-preview', 'veo-3.0-generate-001',
    ].map(name => ({ value: name, text: name }));
}
function loadZaiModels() {
    return [
        { value: 'glm-image', text: 'GLM-Image' },
        { value: 'cogview-4-250304', text: 'CogView-4' },
        { value: 'cogvideox-3', text: 'CogVideoX-3' },
        { value: 'viduq1-text', text: 'Viduq1-Text' },
    ];
}
async function loadOpenRouterModels() {
    const r = await fetch('/api/openrouter/models/image', { method: 'POST', headers: getRequestHeaders({ omitContentType: true }) });
    return r.ok ? await r.json() : [];
}
async function loadComfyModels() {
    if (extension_settings.sd.comfy_type === comfyTypes.runpod_serverless) {
        $('#sd_runpod_key').toggleClass('success', !!secret_state[SECRET_KEYS.COMFY_RUNPOD]);
        return [{ value: '', text: 'N/A' }];
    }
    if (!extension_settings.sd.comfy_url) return [];
    try {
        const r = await fetch('/api/sd/comfy/models', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_url }) });
        return r.ok ? await r.json() : [];
    } catch { return []; }
}

// ─── SCHEDULERS ────────────────────────────────────────────────

export async function loadSchedulers() {
    $('#sd_scheduler').empty();
    let schedulers = [];
    switch (extension_settings.sd.source) {
        case sources.auto: schedulers = await getAutoRemoteSchedulers(); break;
        case sources.sdcpp: schedulers = await loadSdcppSchedulers(); break;
        case sources.novel: schedulers = ['karras', 'native', 'exponential', 'polyexponential']; break;
        case sources.comfy: schedulers = await loadComfySchedulers(); break;
        default: schedulers = ['N/A']; break;
    }
    for (const s of schedulers) {
        const o = document.createElement('option'); o.innerText = s; o.value = s; o.selected = s === extension_settings.sd.scheduler;
        $('#sd_scheduler').append(o);
    }
    if (!extension_settings.sd.scheduler && schedulers.length > 0 && schedulers[0] !== 'N/A') {
        extension_settings.sd.scheduler = schedulers[0];
        $('#sd_scheduler').val(extension_settings.sd.scheduler).trigger('change');
    }
}
async function loadComfySchedulers() {
    if (extension_settings.sd.comfy_type === comfyTypes.runpod_serverless) return ['N/A'];
    if (!extension_settings.sd.comfy_url) return [];
    try {
        const r = await fetch('/api/sd/comfy/schedulers', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_url }) });
        return r.ok ? await r.json() : [];
    } catch { return []; }
}
async function loadSdcppSchedulers() {
    return ['discrete', 'karras', 'exponential', 'ays', 'gits', 'smoothstep', 'sgm_uniform', 'simple', 'kl_optimal', 'lcm'];
}

// ─── VAES ───────────────────────────────────────────────────────

export async function loadVaes() {
    $('#sd_vae').empty();
    let vaes = [];
    switch (extension_settings.sd.source) {
        case sources.auto: vaes = await loadAutoVaes(); break;
        case sources.comfy: vaes = await loadComfyVaes(); break;
        default: vaes = ['N/A']; break;
    }
    for (const v of vaes) {
        const o = document.createElement('option'); o.innerText = v; o.value = v; o.selected = v === extension_settings.sd.vae;
        $('#sd_vae').append(o);
    }
    if (!extension_settings.sd.vae && vaes.length > 0 && vaes[0] !== 'N/A') {
        extension_settings.sd.vae = vaes[0];
        $('#sd_vae').val(extension_settings.sd.vae).trigger('change');
    }
}
async function loadAutoVaes() {
    if (!extension_settings.sd.auto_url) return ['N/A'];
    try {
        const r = await fetch('/api/sd/vaes', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify(getSdRequestBody()) });
        if (!r.ok) throw new Error('SD WebUI returned an error.');
        const data = await r.json();
        Array.isArray(data) && data.unshift('Automatic');
        return data;
    } catch { return ['N/A']; }
}
async function loadComfyVaes() {
    if (extension_settings.sd.comfy_type === comfyTypes.runpod_serverless) return ['N/A'];
    if (!extension_settings.sd.comfy_url) return [];
    try {
        const r = await fetch('/api/sd/comfy/vaes', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_url }) });
        return r.ok ? await r.json() : [];
    } catch { return []; }
}

// ─── COMFY WORKFLOWS ───────────────────────────────────────────

export async function loadComfyWorkflows() {
    try {
        $('#sd_comfy_workflow').empty();
        const r = await fetch('/api/sd/comfy/workflows', { method: 'POST', headers: getRequestHeaders(), body: JSON.stringify({ url: extension_settings.sd.comfy_url }) });
        if (!r.ok) throw new Error('ComfyUI returned an error.');
        const workflows = await r.json();
        for (const w of workflows) { const o = document.createElement('option'); o.innerText = w; o.value = w; o.selected = w === extension_settings.sd.comfy_workflow; $('#sd_comfy_workflow').append(o); }
    } catch (error) { console.error(`Could not load ComfyUI workflows: ${error.message}`); }
}