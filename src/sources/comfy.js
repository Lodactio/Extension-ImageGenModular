// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { getRequestHeaders, saveSettingsDebounced, substituteParams } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { t } from '../../../../../i18n.js';
import { POPUP_TYPE, Popup, callGenericPopup } from '../../../../../popup.js';
import { SECRET_KEYS, secret_state } from '../../../../../secrets.js';
import { delay, getBase64Async } from '../../../../../utils.js';
import { PNG_PIXEL, comfyTypes } from '../constants.js';
import { EXTENSION_TEMPLATE_PATH, SETTINGS_KEY } from '../fork/namespace.js';
import { loadSettingOptions } from '../loaders.js';
import { onSourceChange } from '../settings/handlers.js';
import { getCharacterAvatarUrl, getUserAvatarUrl } from '../utils.js';

export async function onComfyTypeChange() {
    extension_settings[SETTINGS_KEY].comfy_type = $('#igm_comfy_type').find(':selected').val();
    await onSourceChange();
}

export function onComfyUrlInput() {
    extension_settings[SETTINGS_KEY].comfy_url = String($('#igm_comfy_url').val());
    saveSettingsDebounced();
}

export function onComfyRunPodUrlInput() {
    extension_settings[SETTINGS_KEY].comfy_runpod_url = String($('#igm_comfy_runpod_url').val());
    saveSettingsDebounced();
}

export function onComfyWorkflowChange() {
    extension_settings[SETTINGS_KEY].comfy_workflow = $('#igm_comfy_workflow').find(':selected').val();
    saveSettingsDebounced();
}

export async function changeComfyWorkflow(_, name) {
    name = name.replace(/(\.json)?$/i, '.json');
    if ($(`#igm_comfy_workflow > [value="${name}"]`).length > 0) {
        extension_settings[SETTINGS_KEY].comfy_workflow = name;
        $('#igm_comfy_workflow').val(extension_settings[SETTINGS_KEY].comfy_workflow);
        saveSettingsDebounced();
    } else {
        toastr.error(`ComfyUI Workflow "${name}" does not exist.`);
    }
    return '';
}

export async function validateComfyUrl() {
    try {
        if (!extension_settings[SETTINGS_KEY].comfy_url) {
            throw new Error('URL is not set.');
        }

        const result = await fetch('/api/sd/comfy/ping', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI returned an error.');
        }

        await loadSettingOptions();
        toastr.success('ComfyUI API connected.');
    } catch (error) {
        toastr.error(`Could not validate ComfyUI API: ${error.message}`);
    }
}

export async function validateComfyRunPodUrl() {
    try {
        if (!extension_settings[SETTINGS_KEY].comfy_runpod_url) {
            throw new Error('URL is not set.');
        }

        const result = await fetch('/api/sd/comfyrunpod/ping', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_runpod_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI RunPod returned an error.');
        }

        await loadSettingOptions();
        toastr.success('ComfyUI RunPod API connected.');
    } catch (error) {
        toastr.error(`Could not validate ComfyUI RunPod API: ${error.message}`);
    }
}

export async function loadComfySamplers() {
    if (extension_settings[SETTINGS_KEY].comfy_type === comfyTypes.runpod_serverless) {
        return ['N/A'];
    }
    if (!extension_settings[SETTINGS_KEY].comfy_url) {
        return [];
    }

    try {
        const result = await fetch('/api/sd/comfy/samplers', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI returned an error.');
        }
        return await result.json();
    } catch (error) {
        return [];
    }
}

export async function loadComfyModels() {
    if (extension_settings[SETTINGS_KEY].comfy_type === comfyTypes.runpod_serverless) {
        $('#igm_runpod_key').toggleClass('success', !!secret_state[SECRET_KEYS.COMFY_RUNPOD]);
        return [
            { value: '', text: 'N/A' },
        ];
    }
    if (!extension_settings[SETTINGS_KEY].comfy_url) {
        return [];
    }

    try {
        const result = await fetch('/api/sd/comfy/models', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI returned an error.');
        }
        return await result.json();
    } catch (error) {
        return [];
    }
}

export async function loadComfySchedulers() {
    if (extension_settings[SETTINGS_KEY].comfy_type === comfyTypes.runpod_serverless) {
        return ['N/A'];
    }
    if (!extension_settings[SETTINGS_KEY].comfy_url) {
        return [];
    }

    try {
        const result = await fetch('/api/sd/comfy/schedulers', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI returned an error.');
        }
        return await result.json();
    } catch (error) {
        return [];
    }
}

export async function loadComfyVaes() {
    if (extension_settings[SETTINGS_KEY].comfy_type === comfyTypes.runpod_serverless) {
        return ['N/A'];
    }
    if (!extension_settings[SETTINGS_KEY].comfy_url) {
        return [];
    }

    try {
        const result = await fetch('/api/sd/comfy/vaes', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI returned an error.');
        }
        return await result.json();
    } catch (error) {
        return [];
    }
}

export async function loadComfyWorkflows() {
    try {
        $('#igm_comfy_workflow').empty();
        const result = await fetch('/api/sd/comfy/workflows', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                url: extension_settings[SETTINGS_KEY].comfy_url,
            }),
        });
        if (!result.ok) {
            throw new Error('ComfyUI returned an error.');
        }
        const workflows = await result.json();
        for (const workflow of workflows) {
            const option = document.createElement('option');
            option.innerText = workflow;
            option.value = workflow;
            option.selected = workflow === extension_settings[SETTINGS_KEY].comfy_workflow;
            $('#igm_comfy_workflow').append(option);
        }
    } catch (error) {
        console.error(`Could not load ComfyUI workflows: ${error.message}`);
    }
}

/**
 * Generates an image in local ComfyUI or serverless runpod using the provided prompt and configuration settings.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @param {string} basePath - ST server endpoint for the service. '/api/sd/comfy' for local, '/api/sd/comfyrunpod' for serverless.
 * @param {string[]} placeholders - Array of substitutions to apply to the workflow.
 * @param {string} url - The url of the service to call. Passed to ST server.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
async function generateComfyImageCommon(prompt, negativePrompt, signal, basePath, placeholders, url) {
    const workflowResponse = await fetch('/api/sd/comfy/workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            file_name: extension_settings[SETTINGS_KEY].comfy_workflow,
        }),
    });
    if (!workflowResponse.ok) {
        const text = await workflowResponse.text();
        toastr.error(`Failed to load workflow.\n\n${text}`);
    }
    let workflow = (await workflowResponse.json()).replaceAll('"%prompt%"', JSON.stringify(prompt));
    workflow = workflow.replaceAll('"%negative_prompt%"', JSON.stringify(negativePrompt));

    const seed = extension_settings[SETTINGS_KEY].seed >= 0 ? extension_settings[SETTINGS_KEY].seed : Math.round(Math.random() * Number.MAX_SAFE_INTEGER);
    workflow = workflow.replaceAll('"%seed%"', JSON.stringify(seed));

    const denoising_strength = extension_settings[SETTINGS_KEY].denoising_strength === undefined ? 1.0 : extension_settings[SETTINGS_KEY].denoising_strength;
    workflow = workflow.replaceAll('"%denoise%"', JSON.stringify(denoising_strength));

    const clip_skip = isNaN(extension_settings[SETTINGS_KEY].clip_skip) ? -1 : -extension_settings[SETTINGS_KEY].clip_skip;
    workflow = workflow.replaceAll('"%clip_skip%"', JSON.stringify(clip_skip));

    placeholders.forEach(ph => {
        workflow = workflow.replaceAll(`"%${ph}%"`, JSON.stringify(extension_settings[SETTINGS_KEY][ph]));
    });
    (extension_settings[SETTINGS_KEY].comfy_placeholders ?? []).forEach(ph => {
        workflow = workflow.replaceAll(`"%${ph.find}%"`, JSON.stringify(substituteParams(ph.replace)));
    });
    if (/%user_avatar%/gi.test(workflow)) {
        const response = await fetch(getUserAvatarUrl());
        if (response.ok) {
            const avatarBlob = await response.blob();
            const avatarBase64DataUrl = await getBase64Async(avatarBlob);
            const avatarBase64 = avatarBase64DataUrl.split(',')[1];
            workflow = workflow.replaceAll('"%user_avatar%"', JSON.stringify(avatarBase64));
        } else {
            workflow = workflow.replaceAll('"%user_avatar%"', JSON.stringify(PNG_PIXEL));
        }
    }
    if (/%char_avatar%/gi.test(workflow)) {
        const response = await fetch(getCharacterAvatarUrl());
        if (response.ok) {
            const avatarBlob = await response.blob();
            const avatarBase64DataUrl = await getBase64Async(avatarBlob);
            const avatarBase64 = avatarBase64DataUrl.split(',')[1];
            workflow = workflow.replaceAll('"%char_avatar%"', JSON.stringify(avatarBase64));
        } else {
            workflow = workflow.replaceAll('"%char_avatar%"', JSON.stringify(PNG_PIXEL));
        }
    }
    console.log(`{
        "prompt": ${workflow}
    }`);
    const promptResult = await fetch(`${basePath}/generate`, {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            url,
            prompt: `{
                "prompt": ${workflow}
            }`,
        }),
    });
    if (!promptResult.ok) {
        const text = await promptResult.text();
        throw new Error(text);
    }
    const { format, data } = await promptResult.json();
    return { format, data };
}

/**
 * Generates an image in ComfyUI using the provided prompt and configuration settings.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateComfyImage(prompt, negativePrompt, signal) {
    const placeholders = [
        'model',
        'vae',
        'sampler',
        'scheduler',
        'steps',
        'scale',
        'width',
        'height',
    ];
    return generateComfyImageCommon(prompt, negativePrompt, signal, '/api/sd/comfy', placeholders, extension_settings[SETTINGS_KEY].comfy_url);
}

/**
 * Generates an image using ComfyUI through serverless runpod endpoint using the provided prompt and configuration settings.
 *
 * @param {string} prompt - The main instruction used to guide the image generation.
 * @param {string} negativePrompt - The instruction used to restrict the image generation.
 * @param {AbortSignal} signal - An AbortSignal object that can be used to cancel the request.
 * @returns {Promise<{format: string, data: string}>} - A promise that resolves when the image generation and processing are complete.
 */
export async function generateComfyRunPodImage(prompt, negativePrompt, signal) {
    const placeholders = [
        'steps',
        'scale',
        'width',
        'height',
    ];

    return generateComfyImageCommon(prompt, negativePrompt, signal, '/api/sd/comfyrunpod', placeholders, extension_settings[SETTINGS_KEY].comfy_runpod_url);
}

export async function onComfyOpenWorkflowEditorClick() {
    let workflow = await (await fetch('/api/sd/comfy/workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            file_name: extension_settings[SETTINGS_KEY].comfy_workflow,
        }),
    })).json();
    const editorHtml = $(await $.get(`scripts/extensions/${EXTENSION_TEMPLATE_PATH}/comfyWorkflowEditor.html`));
    const saveValue = (/** @type {Popup} */ _popup) => {
        workflow = $('#igm_comfy_workflow_editor_workflow').val().toString();
        return true;
    };
    const popup = new Popup(editorHtml, POPUP_TYPE.CONFIRM, '', { okButton: 'Save', cancelButton: 'Cancel', wide: true, large: true, onClosing: saveValue });
    const popupResult = popup.show();
    const checkPlaceholders = () => {
        workflow = $('#igm_comfy_workflow_editor_workflow').val().toString();
        $('.igm_comfy_workflow_editor_placeholder_list > li[data-placeholder]').each(function () {
            const key = this.getAttribute('data-placeholder');
            const found = workflow.search(`"%${key}%"`) !== -1;
            this.classList[found ? 'remove' : 'add']('igm_comfy_workflow_editor_not_found');
        });
    };
    $('#igm_comfy_workflow_editor_name').text(extension_settings[SETTINGS_KEY].comfy_workflow);
    $('#igm_comfy_workflow_editor_workflow').val(workflow);
    const addPlaceholderDom = (placeholder) => {
        const el = $(`
            <li class="igm_comfy_workflow_editor_not_found" data-placeholder="${placeholder.find}">
                <span class="igm_comfy_workflow_editor_custom_remove" title="Remove custom placeholder">⊘</span>
                <span class="igm_comfy_workflow_editor_custom_final">"%${placeholder.find}%"</span><br>
                <input placeholder="find" title="find" type="text" class="text_pole igm_comfy_workflow_editor_custom_find" value=""><br>
                <input placeholder="replace" title="replace" type="text" class="text_pole igm_comfy_workflow_editor_custom_replace">
            </li>
        `);
        $('#igm_comfy_workflow_editor_placeholder_list_custom').append(el);
        el.find('.igm_comfy_workflow_editor_custom_find').val(placeholder.find);
        el.find('.igm_comfy_workflow_editor_custom_find').on('input', function () {
            if (!(this instanceof HTMLInputElement)) {
                return;
            }
            placeholder.find = this.value;
            el.find('.igm_comfy_workflow_editor_custom_final').text(`"%${this.value}%"`);
            el.attr('data-placeholder', `${this.value}`);
            checkPlaceholders();
            saveSettingsDebounced();
        });
        el.find('.igm_comfy_workflow_editor_custom_replace').val(placeholder.replace);
        el.find('.igm_comfy_workflow_editor_custom_replace').on('input', function () {
            if (!(this instanceof HTMLInputElement)) {
                return;
            }
            placeholder.replace = this.value;
            saveSettingsDebounced();
        });
        el.find('.igm_comfy_workflow_editor_custom_remove').on('click', () => {
            el.remove();
            extension_settings[SETTINGS_KEY].comfy_placeholders.splice(extension_settings[SETTINGS_KEY].comfy_placeholders.indexOf(placeholder));
            saveSettingsDebounced();
        });
    };
    $('#igm_comfy_workflow_editor_placeholder_add').on('click', () => {
        if (!extension_settings[SETTINGS_KEY].comfy_placeholders) {
            extension_settings[SETTINGS_KEY].comfy_placeholders = [];
        }
        const placeholder = {
            find: '',
            replace: '',
        };
        extension_settings[SETTINGS_KEY].comfy_placeholders.push(placeholder);
        addPlaceholderDom(placeholder);
        saveSettingsDebounced();
    });
    (extension_settings[SETTINGS_KEY].comfy_placeholders ?? []).forEach(placeholder => {
        addPlaceholderDom(placeholder);
    });
    checkPlaceholders();
    $('#igm_comfy_workflow_editor_workflow').on('input', checkPlaceholders);
    if (await popupResult) {
        const response = await fetch('/api/sd/comfy/save-workflow', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                file_name: extension_settings[SETTINGS_KEY].comfy_workflow,
                workflow: workflow,
            }),
        });
        if (!response.ok) {
            const text = await response.text();
            toastr.error(`Failed to save workflow.\n\n${text}`);
        }
    }
}

export async function onComfyNewWorkflowClick() {
    let name = await callGenericPopup('Workflow name:', POPUP_TYPE.INPUT);
    if (!name) {
        return;
    }
    if (!String(name).toLowerCase().endsWith('.json')) {
        name += '.json';
    }
    extension_settings[SETTINGS_KEY].comfy_workflow = name;
    const response = await fetch('/api/sd/comfy/save-workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            file_name: extension_settings[SETTINGS_KEY].comfy_workflow,
            workflow: '',
        }),
    });
    if (!response.ok) {
        const text = await response.text();
        toastr.error(`Failed to save workflow.\n\n${text}`);
    }
    saveSettingsDebounced();
    await loadComfyWorkflows();
    await delay(200);
    await onComfyOpenWorkflowEditorClick();
}

export async function onComfyDeleteWorkflowClick() {
    const confirm = await callGenericPopup(t`Delete the workflow? This action is irreversible.`, POPUP_TYPE.CONFIRM, '', { okButton: t`Delete`, cancelButton: t`Cancel` });
    if (!confirm) {
        return;
    }
    const response = await fetch('/api/sd/comfy/delete-workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            file_name: extension_settings[SETTINGS_KEY].comfy_workflow,
        }),
    });
    if (!response.ok) {
        const text = await response.text();
        toastr.error(`Failed to save workflow.\n\n${text}`);
    }
    await loadComfyWorkflows();
    onComfyWorkflowChange();
}

export async function onComfyRenameWorkflowClick() {
    const oldName = extension_settings[SETTINGS_KEY].comfy_workflow;

    if (!oldName) {
        return;
    }

    let newName = await callGenericPopup(t`Enter new workflow name:`, POPUP_TYPE.INPUT, oldName);

    if (!newName) {
        return;
    }

    newName = String(newName).trim();

    if (!newName.toLowerCase().endsWith('.json')) {
        newName += '.json';
    }

    if (newName === oldName) {
        return;
    }

    const existingWorkflow = Array
        .from(document.querySelectorAll('#igm_comfy_workflow option'))
        .find(opt => opt instanceof HTMLOptionElement && opt.value === newName);

    if (existingWorkflow) {
        toastr.warning(t`A workflow with that name already exists`);
        return;
    }

    const response = await fetch('/api/sd/comfy/rename-workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            old_name: oldName,
            new_name: newName,
        }),
    });

    if (!response.ok) {
        const text = await response.text();
        toastr.error(t`Failed to rename workflow.\n\n${text}`);
        return;
    }

    extension_settings[SETTINGS_KEY].comfy_workflow = newName;
    saveSettingsDebounced();
    await loadComfyWorkflows();
}
