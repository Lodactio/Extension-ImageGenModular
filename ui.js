import { Popper } from '.../../../../lib.js';
import {
    animation_duration,
    event_types,
    eventSource,
    getRequestHeaders,
    saveSettingsDebounced,
} from '../../../../script.js';
import {
    renderExtensionTemplateAsync,
    extension_settings,
} from '../../../extensions.js';
import {
    sources,
    initiators,
    triggerWords,
    messageTrigger,
    CUSTOM_STOP_EVENT,
    modeLabels,
    promptTemplates,
} from './constants.js';
import { generatePicture, sdMessageButton } from './generation.js';
import { loadComfyWorkflows } from './loaders.js';
import { callGenericPopup, Popup, POPUP_TYPE } from '../../../popup.js';
import { t } from '../../../i18n.js';
import { delay, resetScrollHeight } from '../../../utils.js';
import { defaultStyles } from './default-settings.js';

export function toggleSourceControls() {
    $('.sd_settings [data-sd-source]').each(function () {
        const source = $(this).data('sd-source').split(',');
        $(this).toggle(source.includes(extension_settings.sd.source));
    });
    $('.sd_settings [data-sd-comfy-type]').each(function () {
        const source = $(this).data('sd-comfy-type').split(',');
        $(this).toggle(source.includes(extension_settings.sd.comfy_type));
    });
}

export async function addSDGenButtons() {
    const buttonHtml = await renderExtensionTemplateAsync('stable-diffusion', 'button');
    const dropdownHtml = await renderExtensionTemplateAsync('stable-diffusion', 'dropdown');
    $('#sd_wand_container').append(buttonHtml);
    $(document.body).append(dropdownHtml);

    const button = $('#sd_gen');
    const dropdown = $('#sd_dropdown');
    dropdown.hide();

    let popper = Popper.createPopper(button.get(0), dropdown.get(0), { placement: 'top' });

    $(document).on('click', '.sd_message_gen', (e) => {
        sdMessageButton($(e.currentTarget), { animate: false });
    });

    $(document).on('click touchend', function (e) {
        const target = $(e.target);
        if (target.is(dropdown) || target.closest(dropdown).length) return;
        if ((target.is(button) || target.closest(button).length) && !dropdown.is(':visible')) {
            e.preventDefault();
            dropdown.fadeIn(animation_duration);
            popper.update();
        } else {
            dropdown.fadeOut(animation_duration);
        }
    });

    $('#sd_dropdown [id]').on('click', function () {
        dropdown.fadeOut(animation_duration);
        const idParamMap = {
            'sd_you': 'you',
            'sd_face': 'face',
            'sd_me': 'me',
            'sd_world': 'scene',
            'sd_last': 'last',
            'sd_raw_last': 'raw_last',
            'sd_background': 'background',
        };
        const param = idParamMap[$(this).attr('id')];
        if (param) {
            generatePicture(initiators.wand, {}, param);
        }
    });

    const stopGenButton = $('#sd_stop_gen');
    stopGenButton.hide();
    stopGenButton.on('click', () => eventSource.emit(CUSTOM_STOP_EVENT));
}

export async function onComfyOpenWorkflowEditorClick() {
    let workflow = await (await fetch('/api/sd/comfy/workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
                                      body: JSON.stringify({ file_name: extension_settings.sd.comfy_workflow }),
    })).json();

    const editorHtml = $(await $.get('scripts/extensions/stable-diffusion/comfyWorkflowEditor.html'));
    const saveValue = () => {
        workflow = $('#sd_comfy_workflow_editor_workflow').val().toString();
        return true;
    };
    const popup = new Popup(editorHtml, POPUP_TYPE.CONFIRM, '', {
        okButton: 'Save',
        cancelButton: 'Cancel',
        wide: true,
        large: true,
        onClosing: saveValue,
    });
    const popupResult = popup.show();

    const checkPlaceholders = () => {
        workflow = $('#sd_comfy_workflow_editor_workflow').val().toString();
        $('.sd_comfy_workflow_editor_placeholder_list > li[data-placeholder]').each(function () {
            const key = this.getAttribute('data-placeholder');
            const found = workflow.search(`"%${key}%"`) !== -1;
            this.classList[found ? 'remove' : 'add']('sd_comfy_workflow_editor_not_found');
        });
    };

    $('#sd_comfy_workflow_editor_name').text(extension_settings.sd.comfy_workflow);
    $('#sd_comfy_workflow_editor_workflow').val(workflow);

    const addPlaceholderDom = (placeholder) => {
        const el = $(`
        <li class="sd_comfy_workflow_editor_not_found" data-placeholder="${placeholder.find}">
        <span class="sd_comfy_workflow_editor_custom_remove" title="Remove custom placeholder">⊘</span>
        <span class="sd_comfy_workflow_editor_custom_final">"%${placeholder.find}%"</span><br>
        <input placeholder="find" title="find" type="text" class="text_pole sd_comfy_workflow_editor_custom_find" value=""><br>
        <input placeholder="replace" title="replace" type="text" class="text_pole sd_comfy_workflow_editor_custom_replace">
        </li>
        `);
        $('#sd_comfy_workflow_editor_placeholder_list_custom').append(el);
        el.find('.sd_comfy_workflow_editor_custom_find').val(placeholder.find);
        el.find('.sd_comfy_workflow_editor_custom_find').on('input', function () {
            if (!(this instanceof HTMLInputElement)) return;
            placeholder.find = this.value;
            el.find('.sd_comfy_workflow_editor_custom_final').text(`"%${this.value}%"`);
            el.attr('data-placeholder', `${this.value}`);
            checkPlaceholders();
            saveSettingsDebounced();
        });
        el.find('.sd_comfy_workflow_editor_custom_replace').val(placeholder.replace);
        el.find('.sd_comfy_workflow_editor_custom_replace').on('input', function () {
            if (!(this instanceof HTMLInputElement)) return;
            placeholder.replace = this.value;
            saveSettingsDebounced();
        });
        el.find('.sd_comfy_workflow_editor_custom_remove').on('click', () => {
            el.remove();
            extension_settings.sd.comfy_placeholders.splice(extension_settings.sd.comfy_placeholders.indexOf(placeholder));
            saveSettingsDebounced();
        });
    };

    $('#sd_comfy_workflow_editor_placeholder_add').on('click', () => {
        if (!extension_settings.sd.comfy_placeholders) {
            extension_settings.sd.comfy_placeholders = [];
        }
        const placeholder = { find: '', replace: '' };
        extension_settings.sd.comfy_placeholders.push(placeholder);
        addPlaceholderDom(placeholder);
        saveSettingsDebounced();
    });

    (extension_settings.sd.comfy_placeholders ?? []).forEach(placeholder => {
        addPlaceholderDom(placeholder);
    });
    checkPlaceholders();
    $('#sd_comfy_workflow_editor_workflow').on('input', checkPlaceholders);

    if (await popupResult) {
        const response = await fetch('/api/sd/comfy/save-workflow', {
            method: 'POST',
            headers: getRequestHeaders(),
                                     body: JSON.stringify({
                                         file_name: extension_settings.sd.comfy_workflow,
                                         workflow: workflow,
                                     }),
        });
        if (!response.ok) {
            toastr.error(`Failed to save workflow.\n\n${await response.text()}`);
        }
    }
}

export async function onComfyNewWorkflowClick() {
    let name = await callGenericPopup('Workflow name:', POPUP_TYPE.INPUT);
    if (!name) return;
    if (!String(name).toLowerCase().endsWith('.json')) name += '.json';
    extension_settings.sd.comfy_workflow = name;
    const r = await fetch('/api/sd/comfy/save-workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
                          body: JSON.stringify({ file_name: extension_settings.sd.comfy_workflow, workflow: '' }),
    });
    if (!r.ok) toastr.error(`Failed to save workflow.\n\n${await r.text()}`);
    saveSettingsDebounced();
    await loadComfyWorkflows();
    await delay(200);
    await onComfyOpenWorkflowEditorClick();
}

export async function onComfyDeleteWorkflowClick() {
    const confirm = await callGenericPopup(
        t`Delete the workflow? This action is irreversible.`,
        POPUP_TYPE.CONFIRM,
        '',
        { okButton: t`Delete`, cancelButton: t`Cancel` },
    );
    if (!confirm) return;
    const r = await fetch('/api/sd/comfy/delete-workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
                          body: JSON.stringify({ file_name: extension_settings.sd.comfy_workflow }),
    });
    if (!r.ok) toastr.error(`Failed to delete workflow.\n\n${await r.text()}`);
    await loadComfyWorkflows();
}

export async function onComfyRenameWorkflowClick() {
    const oldName = extension_settings.sd.comfy_workflow;
    if (!oldName) return;
    let newName = await callGenericPopup(t`Enter new workflow name:`, POPUP_TYPE.INPUT, oldName);
    if (!newName) return;
    newName = String(newName).trim();
    if (!newName.toLowerCase().endsWith('.json')) newName += '.json';
    if (newName === oldName) return;
    const existingWorkflow = Array.from(document.querySelectorAll('#sd_comfy_workflow option'))
    .find(opt => opt instanceof HTMLOptionElement && opt.value === newName);
    if (existingWorkflow) {
        toastr.warning(t`A workflow with that name already exists`);
        return;
    }
    const r = await fetch('/api/sd/comfy/rename-workflow', {
        method: 'POST',
        headers: getRequestHeaders(),
                          body: JSON.stringify({ old_name: oldName, new_name: newName }),
    });
    if (!r.ok) {
        toastr.error(t`Failed to rename workflow.\n\n${await r.text()}`);
        return;
    }
    extension_settings.sd.comfy_workflow = newName;
    saveSettingsDebounced();
    await loadComfyWorkflows();
}

export function addPromptTemplates() {
    $('#sd_prompt_templates').empty();
    for (const [name, prompt] of Object.entries(extension_settings.sd.prompts).sort((a, b) => Number(a[0]) - Number(b[0]))) {
        const label = $('<label></label>')
        .text(modeLabels[name])
        .attr('for', `sd_prompt_${name}`)
        .attr('data-i18n', `sd_prompt_${name}`);
        const textarea = $('<textarea></textarea>')
        .addClass('textarea_compact text_pole')
        .attr('id', `sd_prompt_${name}`)
        .attr('rows', 3)
        .val(prompt)
        .on('input', () => {
            extension_settings.sd.prompts[name] = textarea.val();
            saveSettingsDebounced();
        });
        const button = $('<button></button>')
        .addClass('menu_button fa-solid fa-undo')
        .attr('title', 'Restore default')
        .on('click', () => {
            textarea.val(promptTemplates[name]);
            extension_settings.sd.prompts[name] = promptTemplates[name];
            saveSettingsDebounced();
        });
        const container = $('<div></div>')
        .addClass('title_restorable')
        .append(label)
        .append(button);
        $('#sd_prompt_templates').append(container).append(textarea);
    }
}

export async function adjustElementScrollHeight() {
    if (CSS.supports('field-sizing', 'content') || !$('.sd_settings').is(':visible')) return;
    await resetScrollHeight($('#sd_prompt_prefix'));
    await resetScrollHeight($('#sd_negative_prompt'));
    await resetScrollHeight($('#sd_character_prompt'));
    await resetScrollHeight($('#sd_character_negative_prompt'));
}