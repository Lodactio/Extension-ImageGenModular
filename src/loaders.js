// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { extension_settings } from '../../../../extensions.js';
import { t } from '../../../../i18n.js';
import { sources } from './constants.js';
import { SETTINGS_KEY } from './fork/namespace.js';
import { switchModelSpecificControls } from './settings/settings.js';
import { loadAimlapiModels } from './sources/aimlapi.js';
import {
    getAutoRemoteSchedulers,
    loadAutoModels,
    loadAutoSamplers,
    loadAutoVaes,
} from './sources/auto.js';
import { loadBflModels } from './sources/bfl.js';
import { loadChutesModels } from './sources/chutes.js';
import {
    loadComfyModels,
    loadComfySamplers,
    loadComfySchedulers,
    loadComfyVaes,
    loadComfyWorkflows,
} from './sources/comfy.js';
import { loadDrawthingsModels, loadDrawthingsSamplers } from './sources/drawthings.js';
import { ensureElectronHubQualitySelect, loadElectronHubModels } from './sources/electronhub.js';
import { loadExtrasModels, loadExtrasSamplers } from './sources/extras.js';
import { loadFalaiModels } from './sources/falai.js';
import { loadGoogleModels } from './sources/google.js';
import { loadHordeModels, loadHordeSamplers } from './sources/horde.js';
import { loadNanoGPTModels } from './sources/nanogpt.js';
import { loadNovelModels, loadNovelSamplers, loadNovelSchedulers } from './sources/novel.js';
import { loadOpenAiModels } from './sources/openai.js';
import { loadOpenRouterModels } from './sources/openrouter.js';
import { loadPollinationsModels } from './sources/pollinations.js';
import { loadSdcppModels, loadSdcppSamplers, loadSdcppSchedulers } from './sources/sdcpp.js';
import { loadStabilityModels } from './sources/stability.js';
import { loadTogetherAIModels } from './sources/togetherai.js';
import { loadVladModels, loadVladSamplers } from './sources/vlad.js';
import { loadWorkersAIImageModels } from './sources/workersai.js';
import { loadXAIModels } from './sources/xai.js';
import { loadZaiModels } from './sources/zai.js';

export async function loadSettingOptions() {
    return Promise.all([
        loadSamplers(),
        loadModels(),
        loadSchedulers(),
        loadVaes(),
        loadComfyWorkflows(),
    ]);
}

async function loadSamplers() {
    $('#igm_sampler').empty();
    let samplers = [];

    switch (extension_settings[SETTINGS_KEY].source) {
        case sources.extras:
            samplers = await loadExtrasSamplers();
            break;
        case sources.horde:
            samplers = await loadHordeSamplers();
            break;
        case sources.auto:
            samplers = await loadAutoSamplers();
            break;
        case sources.sdcpp:
            samplers = await loadSdcppSamplers();
            break;
        case sources.drawthings:
            samplers = await loadDrawthingsSamplers();
            break;
        case sources.novel:
            samplers = await loadNovelSamplers();
            break;
        case sources.vlad:
            samplers = await loadVladSamplers();
            break;
        case sources.openai:
            samplers = ['N/A'];
            break;
        case sources.aimlapi:
            samplers = ['N/A'];
            break;
        case sources.comfy:
            samplers = await loadComfySamplers();
            break;
        case sources.togetherai:
            samplers = ['N/A'];
            break;
        case sources.pollinations:
            samplers = ['N/A'];
            break;
        case sources.stability:
            samplers = ['N/A'];
            break;
        case sources.huggingface:
            samplers = ['N/A'];
            break;
        case sources.chutes:
            samplers = ['N/A'];
            break;
        case sources.electronhub:
            samplers = ['N/A'];
            break;
        case sources.nanogpt:
            samplers = ['N/A'];
            break;
        case sources.bfl:
            samplers = ['N/A'];
            break;
        case sources.falai:
            samplers = ['N/A'];
            break;
        case sources.xai:
            samplers = ['N/A'];
            break;
        case sources.google:
            samplers = ['N/A'];
            break;
        case sources.zai:
            samplers = ['N/A'];
            break;
        case sources.openrouter:
            samplers = ['N/A'];
            break;
        case sources.workersai:
            samplers = ['N/A'];
            break;
    }

    for (const sampler of samplers) {
        const option = document.createElement('option');
        option.innerText = sampler;
        option.value = sampler;
        option.selected = sampler === extension_settings[SETTINGS_KEY].sampler;
        $('#igm_sampler').append(option);
    }

    if (!extension_settings[SETTINGS_KEY].sampler && samplers.length > 0) {
        extension_settings[SETTINGS_KEY].sampler = samplers[0];
        $('#igm_sampler').val(extension_settings[SETTINGS_KEY].sampler).trigger('change');
    }
}

export async function loadModels() {
    $('#igm_model').empty();
    let models = [];

    switch (extension_settings[SETTINGS_KEY].source) {
        case sources.extras:
            models = await loadExtrasModels();
            break;
        case sources.horde:
            models = await loadHordeModels();
            break;
        case sources.auto:
            models = await loadAutoModels();
            break;
        case sources.sdcpp:
            models = await loadSdcppModels();
            break;
        case sources.drawthings:
            models = await loadDrawthingsModels();
            break;
        case sources.novel:
            models = await loadNovelModels();
            break;
        case sources.vlad:
            models = await loadVladModels();
            break;
        case sources.openai:
            models = await loadOpenAiModels();
            break;
        case sources.aimlapi:
            models = await loadAimlapiModels();
            break;
        case sources.comfy:
            models = await loadComfyModels();
            break;
        case sources.togetherai:
            models = await loadTogetherAIModels();
            break;
        case sources.pollinations:
            models = await loadPollinationsModels();
            break;
        case sources.stability:
            models = await loadStabilityModels();
            break;
        case sources.huggingface:
            models = [{ value: '', text: t`<Enter Model ID above>` }];
            break;
        case sources.chutes:
            models = await loadChutesModels();
            break;
        case sources.electronhub:
            models = await loadElectronHubModels();
            break;
        case sources.nanogpt:
            models = await loadNanoGPTModels();
            break;
        case sources.bfl:
            models = await loadBflModels();
            break;
        case sources.falai:
            models = await loadFalaiModels();
            break;
        case sources.xai:
            models = await loadXAIModels();
            break;
        case sources.google:
            models = await loadGoogleModels();
            break;
        case sources.zai:
            models = await loadZaiModels();
            break;
        case sources.openrouter:
            models = await loadOpenRouterModels();
            break;
        case sources.workersai:
            models = await loadWorkersAIImageModels();
            break;
    }

    if (extension_settings[SETTINGS_KEY].source === sources.electronhub) {
        ensureElectronHubQualitySelect(models);
    }

    switchModelSpecificControls(extension_settings[SETTINGS_KEY].model);

    for (const model of models) {
        const option = document.createElement('option');
        option.innerText = model.text;
        option.value = model.value;
        option.selected = model.value === extension_settings[SETTINGS_KEY].model;
        $(option).data('model', model);
        $('#igm_model').append(option);
    }

    if (!extension_settings[SETTINGS_KEY].model && models.length > 0) {
        extension_settings[SETTINGS_KEY].model = models[0].value;
        $('#igm_model').val(extension_settings[SETTINGS_KEY].model).trigger('change');
    }
}

async function loadSchedulers() {
    $('#igm_scheduler').empty();
    let schedulers = [];

    switch (extension_settings[SETTINGS_KEY].source) {
        case sources.extras:
            schedulers = ['N/A'];
            break;
        case sources.horde:
            schedulers = ['N/A'];
            break;
        case sources.auto:
            schedulers = await getAutoRemoteSchedulers();
            break;
        case sources.sdcpp:
            schedulers = await loadSdcppSchedulers();
            break;
        case sources.novel:
            schedulers = loadNovelSchedulers();
            break;
        case sources.vlad:
            schedulers = ['N/A'];
            break;
        case sources.drawthings:
            schedulers = ['N/A'];
            break;
        case sources.openai:
            schedulers = ['N/A'];
            break;
        case sources.aimlapi:
            schedulers = ['N/A'];
            break;
        case sources.togetherai:
            schedulers = ['N/A'];
            break;
        case sources.pollinations:
            schedulers = ['N/A'];
            break;
        case sources.comfy:
            schedulers = await loadComfySchedulers();
            break;
        case sources.stability:
            schedulers = ['N/A'];
            break;
        case sources.huggingface:
            schedulers = ['N/A'];
            break;
        case sources.chutes:
            schedulers = ['N/A'];
            break;
        case sources.electronhub:
            schedulers = ['N/A'];
            break;
        case sources.nanogpt:
            schedulers = ['N/A'];
            break;
        case sources.bfl:
            schedulers = ['N/A'];
            break;
        case sources.falai:
            schedulers = ['N/A'];
            break;
        case sources.xai:
            schedulers = ['N/A'];
            break;
        case sources.google:
            schedulers = ['N/A'];
            break;
        case sources.zai:
            schedulers = ['N/A'];
            break;
        case sources.openrouter:
            schedulers = ['N/A'];
            break;
        case sources.workersai:
            schedulers = ['N/A'];
            break;
    }

    for (const scheduler of schedulers) {
        const option = document.createElement('option');
        option.innerText = scheduler;
        option.value = scheduler;
        option.selected = scheduler === extension_settings[SETTINGS_KEY].scheduler;
        $('#igm_scheduler').append(option);
    }

    if (!extension_settings[SETTINGS_KEY].scheduler && schedulers.length > 0 && schedulers[0] !== 'N/A') {
        extension_settings[SETTINGS_KEY].scheduler = schedulers[0];
        $('#igm_scheduler').val(extension_settings[SETTINGS_KEY].scheduler).trigger('change');
    }
}

async function loadVaes() {
    $('#igm_vae').empty();
    let vaes = [];

    switch (extension_settings[SETTINGS_KEY].source) {
        case sources.extras:
            vaes = ['N/A'];
            break;
        case sources.horde:
            vaes = ['N/A'];
            break;
        case sources.auto:
            vaes = await loadAutoVaes();
            break;
        case sources.sdcpp:
            vaes = ['N/A'];
            break;
        case sources.novel:
            vaes = ['N/A'];
            break;
        case sources.vlad:
            vaes = ['N/A'];
            break;
        case sources.drawthings:
            vaes = ['N/A'];
            break;
        case sources.openai:
            vaes = ['N/A'];
            break;
        case sources.aimlapi:
            vaes = ['N/A'];
            break;
        case sources.togetherai:
            vaes = ['N/A'];
            break;
        case sources.pollinations:
            vaes = ['N/A'];
            break;
        case sources.comfy:
            vaes = await loadComfyVaes();
            break;
        case sources.stability:
            vaes = ['N/A'];
            break;
        case sources.huggingface:
            vaes = ['N/A'];
            break;
        case sources.chutes:
            vaes = ['N/A'];
            break;
        case sources.electronhub:
            vaes = ['N/A'];
            break;
        case sources.nanogpt:
            vaes = ['N/A'];
            break;
        case sources.bfl:
            vaes = ['N/A'];
            break;
        case sources.falai:
            vaes = ['N/A'];
            break;
        case sources.xai:
            vaes = ['N/A'];
            break;
        case sources.google:
            vaes = ['N/A'];
            break;
        case sources.zai:
            vaes = ['N/A'];
            break;
        case sources.openrouter:
            vaes = ['N/A'];
            break;
        case sources.workersai:
            vaes = ['N/A'];
            break;
    }

    for (const vae of vaes) {
        const option = document.createElement('option');
        option.innerText = vae;
        option.value = vae;
        option.selected = vae === extension_settings[SETTINGS_KEY].vae;
        $('#igm_vae').append(option);
    }

    if (!extension_settings[SETTINGS_KEY].vae && vaes.length > 0 && vaes[0] !== 'N/A') {
        extension_settings[SETTINGS_KEY].vae = vaes[0];
        $('#igm_vae').val(extension_settings[SETTINGS_KEY].vae).trigger('change');
    }
}
