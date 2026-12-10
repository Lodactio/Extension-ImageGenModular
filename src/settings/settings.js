// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { resetScrollHeight } from '../../../../../utils.js';
import { registerFunctionTool } from '../commands.js';
import {
    defaultStyles,
    generationMode,
    modeLabels,
    promptTemplates,
} from '../constants.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { loadSettingOptions } from '../loaders.js';
import { getClosestKnownResolution } from '../utils.js';
import { defaultSettings } from './defaults.js';

export function toggleSourceControls() {
    $('.igm_settings [data-sd-source]').each(function () {
        const source = $(this).data('sd-source').split(',');
        $(this).toggle(source.includes(extension_settings[SETTINGS_KEY].source));
    });
    $('.igm_settings [data-sd-comfy-type]').each(function () {
        const source = $(this).data('sd-comfy-type').split(',');
        $(this).toggle(source.includes(extension_settings[SETTINGS_KEY].comfy_type));
    });
}

export async function loadSettings() {
    // Initialize settings
    if (Object.keys(extension_settings[SETTINGS_KEY]).length === 0) {
        Object.assign(extension_settings[SETTINGS_KEY], defaultSettings);
    }

    // Insert missing settings
    for (const [key, value] of Object.entries(defaultSettings)) {
        if (extension_settings[SETTINGS_KEY][key] === undefined) {
            extension_settings[SETTINGS_KEY][key] = value;
        }
    }

    if (extension_settings[SETTINGS_KEY].prompts === undefined) {
        extension_settings[SETTINGS_KEY].prompts = promptTemplates;
    }

    // Insert missing templates
    for (const [key, value] of Object.entries(promptTemplates)) {
        if (extension_settings[SETTINGS_KEY].prompts[key] === undefined) {
            extension_settings[SETTINGS_KEY].prompts[key] = value;
        }
    }

    if (extension_settings[SETTINGS_KEY].character_prompts === undefined) {
        extension_settings[SETTINGS_KEY].character_prompts = {};
    }

    if (extension_settings[SETTINGS_KEY].character_negative_prompts === undefined) {
        extension_settings[SETTINGS_KEY].character_negative_prompts = {};
    }

    if (!Array.isArray(extension_settings[SETTINGS_KEY].styles)) {
        extension_settings[SETTINGS_KEY].styles = defaultStyles;
    }

    // Preserve an original seed if exists
    if (extension_settings[SETTINGS_KEY].original_seed >= 0) {
        extension_settings[SETTINGS_KEY].seed = extension_settings[SETTINGS_KEY].original_seed;
        delete extension_settings[SETTINGS_KEY].original_seed;
    }

    $('#igm_source').val(extension_settings[SETTINGS_KEY].source);
    $('#igm_scale').val(extension_settings[SETTINGS_KEY].scale).trigger('input');
    $('#igm_steps').val(extension_settings[SETTINGS_KEY].steps).trigger('input');
    $('#igm_prompt_prefix').val(extension_settings[SETTINGS_KEY].prompt_prefix).trigger('input');
    $('#igm_negative_prompt').val(extension_settings[SETTINGS_KEY].negative_prompt).trigger('input');
    $('#igm_width').val(extension_settings[SETTINGS_KEY].width).trigger('input');
    $('#igm_height').val(extension_settings[SETTINGS_KEY].height).trigger('input');
    $('#igm_hr_scale').val(extension_settings[SETTINGS_KEY].hr_scale).trigger('input');
    $('#igm_denoising_strength').val(extension_settings[SETTINGS_KEY].denoising_strength).trigger('input');
    $('#igm_hr_second_pass_steps').val(extension_settings[SETTINGS_KEY].hr_second_pass_steps).trigger('input');
    $('#igm_novel_anlas_guard').prop('checked', extension_settings[SETTINGS_KEY].novel_anlas_guard);
    $('#igm_novel_sm').prop('checked', extension_settings[SETTINGS_KEY].novel_sm);
    $('#igm_novel_sm_dyn').prop('checked', extension_settings[SETTINGS_KEY].novel_sm_dyn);
    $('#igm_novel_sm_dyn').prop('disabled', !extension_settings[SETTINGS_KEY].novel_sm);
    $('#igm_novel_decrisper').prop('checked', extension_settings[SETTINGS_KEY].novel_decrisper);
    $('#igm_novel_variety_boost').prop('checked', extension_settings[SETTINGS_KEY].novel_variety_boost);
    $('#igm_pollinations_enhance').prop('checked', extension_settings[SETTINGS_KEY].pollinations_enhance);
    $('#sd_horde').prop('checked', extension_settings[SETTINGS_KEY].horde);
    $('#igm_horde_nsfw').prop('checked', extension_settings[SETTINGS_KEY].horde_nsfw);
    $('#igm_horde_karras').prop('checked', extension_settings[SETTINGS_KEY].horde_karras);
    $('#igm_horde_sanitize').prop('checked', extension_settings[SETTINGS_KEY].horde_sanitize);
    $('#igm_restore_faces').prop('checked', extension_settings[SETTINGS_KEY].restore_faces);
    $('#igm_enable_hr').prop('checked', extension_settings[SETTINGS_KEY].enable_hr);
    $('#igm_adetailer_face').prop('checked', extension_settings[SETTINGS_KEY].adetailer_face);
    $('#igm_refine_mode').prop('checked', extension_settings[SETTINGS_KEY].refine_mode);
    $('#igm_multimodal_captioning').prop('checked', extension_settings[SETTINGS_KEY].multimodal_captioning);
    $('#igm_auto_url').val(extension_settings[SETTINGS_KEY].auto_url);
    $('#igm_auto_auth').val(extension_settings[SETTINGS_KEY].auto_auth);
    $('#igm_sdcpp_url').val(extension_settings[SETTINGS_KEY].sdcpp_url);
    $('#igm_vlad_url').val(extension_settings[SETTINGS_KEY].vlad_url);
    $('#igm_vlad_auth').val(extension_settings[SETTINGS_KEY].vlad_auth);
    $('#igm_drawthings_url').val(extension_settings[SETTINGS_KEY].drawthings_url);
    $('#igm_drawthings_auth').val(extension_settings[SETTINGS_KEY].drawthings_auth);
    $('#igm_interactive_mode').prop('checked', extension_settings[SETTINGS_KEY].interactive_mode);
    $('#igm_openai_style').val(extension_settings[SETTINGS_KEY].openai_style);
    $('#igm_openai_quality').val(extension_settings[SETTINGS_KEY].openai_quality);
    $('#igm_openai_quality_gpt').val(extension_settings[SETTINGS_KEY].openai_quality_gpt);
    $('#igm_openai_duration').val(extension_settings[SETTINGS_KEY].openai_duration);
    $('#igm_comfy_type').val(extension_settings[SETTINGS_KEY].comfy_type);
    $('#igm_comfy_url').val(extension_settings[SETTINGS_KEY].comfy_url);
    $('#sd_comfy_prompt').val(extension_settings[SETTINGS_KEY].comfy_prompt);
    $('#igm_comfy_runpod_url').val(extension_settings[SETTINGS_KEY].comfy_runpod_url);
    $('#igm_snap').prop('checked', extension_settings[SETTINGS_KEY].snap);
    $('#igm_minimal_prompt_processing').prop('checked', extension_settings[SETTINGS_KEY].minimal_prompt_processing);
    $('#igm_clip_skip').val(extension_settings[SETTINGS_KEY].clip_skip);
    $('#igm_clip_skip_value').val(extension_settings[SETTINGS_KEY].clip_skip);
    $('#igm_seed').val(extension_settings[SETTINGS_KEY].seed);
    $('#igm_free_extend').prop('checked', extension_settings[SETTINGS_KEY].free_extend);
    $('#igm_wand_visible').prop('checked', extension_settings[SETTINGS_KEY].wand_visible);
    $('#igm_command_visible').prop('checked', extension_settings[SETTINGS_KEY].command_visible);
    $('#igm_interactive_visible').prop('checked', extension_settings[SETTINGS_KEY].interactive_visible);
    $('#igm_tool_visible').prop('checked', extension_settings[SETTINGS_KEY].tool_visible);
    $('#igm_stability_style_preset').val(extension_settings[SETTINGS_KEY].stability_style_preset);
    $('#igm_huggingface_model_id').val(extension_settings[SETTINGS_KEY].huggingface_model_id);
    $('#igm_function_tool').prop('checked', extension_settings[SETTINGS_KEY].function_tool);
    $('#igm_bfl_upsampling').prop('checked', extension_settings[SETTINGS_KEY].bfl_upsampling);
    $('#igm_google_api').val(extension_settings[SETTINGS_KEY].google_api);
    $('#igm_google_enhance').prop('checked', extension_settings[SETTINGS_KEY].google_enhance);
    $('#igm_google_duration').val(extension_settings[SETTINGS_KEY].google_duration);

    for (const style of extension_settings[SETTINGS_KEY].styles) {
        const option = document.createElement('option');
        option.value = style.name;
        option.text = style.name;
        option.selected = style.name === extension_settings[SETTINGS_KEY].style;
        $('#igm_style').append(option);
    }

    const resolutionId = getClosestKnownResolution();
    $('#igm_resolution').val(resolutionId);

    toggleSourceControls();
    addPromptTemplates();
    registerFunctionTool();

    // Fork: upstream awaits this. A backend that accepts the connection but never answers then holds up
    // SillyTavern's start by its 5 s extension timeout and stops the rest of init (paintbrush button,
    // macros) for good, so fill the backend lists in the background instead.
    loadSettingOptions().catch(error => console.error('[Image Generation] Could not load backend options', error));
}

function addPromptTemplates() {
    $('#igm_prompt_templates').empty();

    for (const [name, prompt] of Object.entries(extension_settings[SETTINGS_KEY].prompts).sort((a, b) => Number(a[0]) - Number(b[0]))) {
        const label = $('<label></label>')
            .text(modeLabels[name])
            .attr('for', `sd_prompt_${name}`)
            .attr('data-i18n', `sd_prompt_${name}`);
        const textarea = $('<textarea></textarea>')
            .addClass('textarea_compact text_pole')
            .attr('id', `sd_prompt_${name}`)
            .attr('rows', 3)
            .val(prompt).on('input', () => {
                extension_settings[SETTINGS_KEY].prompts[name] = textarea.val();
                saveSettingsDebounced();
            });
        const button = $('<button></button>')
            .addClass('menu_button fa-solid fa-undo')
            .attr('title', 'Restore default')
            .attr('data-i18n', 'Restore default')
            .on('click', () => {
                textarea.val(promptTemplates[name]);
                extension_settings[SETTINGS_KEY].prompts[name] = promptTemplates[name];
                if (String(name) === String(generationMode.TOOL)) {
                    registerFunctionTool();
                }
                saveSettingsDebounced();
            });
        const container = $('<div></div>')
            .addClass('title_restorable')
            .append(label)
            .append(button);
        $('#igm_prompt_templates').append(container);
        $('#igm_prompt_templates').append(textarea);
    }
}

export async function adjustElementScrollHeight() {
    if (CSS.supports('field-sizing', 'content') || !$('.igm_settings').is(':visible')) {
        return;
    }

    await resetScrollHeight($('#igm_prompt_prefix'));
    await resetScrollHeight($('#igm_negative_prompt'));
    await resetScrollHeight($('#igm_character_prompt'));
    await resetScrollHeight($('#igm_character_negative_prompt'));
}

/**
 * Show or hide model-specific controls based on the selected model.
 * @param {string} modelId Model ID
 */
export function switchModelSpecificControls(modelId) {
    const modelControls = $('.igm_settings [data-sd-model]');
    modelControls.hide();

    if (!modelId) {
        return;
    }

    modelControls.each(function () {
        const models = String($(this).attr('data-sd-model') || '').split(',').map(m => m.trim());
        $(this).toggle(models.some(m => modelId.includes(m)));
    });
}
