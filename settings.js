import {
    sources,
    resolutionOptions,
    promptTemplates,
} from './constants.js';
import { defaultSettings } from './default-settings.js';
import { saveSettingsDebounced } from '../../../../script.js';
import { extension_settings } from '../../../extensions.js';
import { getCharaFilename } from '../../../utils.js';
import { t } from '../../../i18n.js';
import { this_chid } from '../../../../script.js';
import { selected_group } from '../../../group-chats.js';
import { onChatChanged } from './character-prompts.js';
import { registerFunctionTool } from './commands.js';
import { loadSettingOptions } from './loaders.js';
import { toggleSourceControls, addPromptTemplates, adjustElementScrollHeight } from './ui.js';
import { initScrollHeight, resetScrollHeight } from '../../../utils.js';

export async function loadSettings() {
    if (Object.keys(extension_settings.sd).length === 0) Object.assign(extension_settings.sd, defaultSettings);
    for (const [key, value] of Object.entries(defaultSettings)) {
        if (extension_settings.sd[key] === undefined) extension_settings.sd[key] = value;
    }
    if (extension_settings.sd.prompts === undefined) extension_settings.sd.prompts = promptTemplates;
    for (const [key, value] of Object.entries(promptTemplates)) {
        if (extension_settings.sd.prompts[key] === undefined) extension_settings.sd.prompts[key] = value;
    }
    if (extension_settings.sd.character_prompts === undefined) extension_settings.sd.character_prompts = {};
    if (extension_settings.sd.character_negative_prompts === undefined) extension_settings.sd.character_negative_prompts = {};
    if (!Array.isArray(extension_settings.sd.styles)) extension_settings.sd.styles = (await import('./default-settings.js')).defaultStyles;
    if (extension_settings.sd.original_seed >= 0) { extension_settings.sd.seed = extension_settings.sd.original_seed; delete extension_settings.sd.original_seed; }

    // Populate UI from settings
    const setters = {
        'sd_source': 'source', 'sd_scale': 'scale', 'sd_steps': 'steps',
        'sd_prompt_prefix': 'prompt_prefix', 'sd_negative_prompt': 'negative_prompt',
        'sd_width': 'width', 'sd_height': 'height', 'sd_hr_scale': 'hr_scale',
        'sd_denoising_strength': 'denoising_strength', 'sd_hr_second_pass_steps': 'hr_second_pass_steps',
        'sd_auto_url': 'auto_url', 'sd_auto_auth': 'auto_auth',
        'sd_sdcpp_url': 'sdcpp_url', 'sd_vlad_url': 'vlad_url', 'sd_vlad_auth': 'vlad_auth',
        'sd_drawthings_url': 'drawthings_url', 'sd_drawthings_auth': 'drawthings_auth',
        'sd_comfy_url': 'comfy_url', 'sd_comfy_runpod_url': 'comfy_runpod_url',
        'sd_clip_skip': 'clip_skip', 'sd_seed': 'seed',
        'sd_huggingface_model_id': 'huggingface_model_id',
        'sd_stability_style_preset': 'stability_style_preset',
        'sd_openai_duration': 'openai_duration',
    };
    for (const [id, key] of Object.entries(setters)) $(`#${id}`).val(extension_settings.sd[key]);

    // Trigger inputs for display
    $('#sd_scale').val(extension_settings.sd.scale).trigger('input');
    $('#sd_steps').val(extension_settings.sd.steps).trigger('input');
    $('#sd_width').val(extension_settings.sd.width).trigger('input');
    $('#sd_height').val(extension_settings.sd.height).trigger('input');
    $('#sd_hr_scale').val(extension_settings.sd.hr_scale).trigger('input');
    $('#sd_denoising_strength').val(extension_settings.sd.denoising_strength).trigger('input');
    $('#sd_hr_second_pass_steps').val(extension_settings.sd.hr_second_pass_steps).trigger('input');

    // Checkboxes
    const checkboxes = {
        'sd_novel_anlas_guard': 'novel_anlas_guard', 'sd_novel_sm': 'novel_sm',
        'sd_novel_sm_dyn': 'novel_sm_dyn', 'sd_novel_decrisper': 'novel_decrisper',
        'sd_novel_variety_boost': 'novel_variety_boost', 'sd_pollinations_enhance': 'pollinations_enhance',
        'sd_horde': 'horde', 'sd_horde_nsfw': 'horde_nsfw', 'sd_horde_karras': 'horde_karras',
        'sd_horde_sanitize': 'horde_sanitize', 'sd_restore_faces': 'restore_faces',
        'sd_enable_hr': 'enable_hr', 'sd_adetailer_face': 'adetailer_face',
        'sd_refine_mode': 'refine_mode', 'sd_multimodal_captioning': 'multimodal_captioning',
        'sd_interactive_mode': 'interactive_mode', 'sd_snap': 'snap',
        'sd_minimal_prompt_processing': 'minimal_prompt_processing',
        'sd_free_extend': 'free_extend', 'sd_wand_visible': 'wand_visible',
        'sd_command_visible': 'command_visible', 'sd_interactive_visible': 'interactive_visible',
        'sd_tool_visible': 'tool_visible', 'sd_function_tool': 'function_tool',
        'sd_bfl_upsampling': 'bfl_upsampling', 'sd_google_enhance': 'google_enhance',
    };
    for (const [id, key] of Object.entries(checkboxes)) $(`#${id}`).prop('checked', extension_settings.sd[key]);

    $('#sd_novel_sm_dyn').prop('disabled', !extension_settings.sd.novel_sm);
    $('#sd_comfy_type').val(extension_settings.sd.comfy_type);
    $('#sd_clip_skip_value').val(extension_settings.sd.clip_skip);
    $('#sd_openai_style').val(extension_settings.sd.openai_style);
    $('#sd_openai_quality').val(extension_settings.sd.openai_quality);
    $('#sd_openai_quality_gpt').val(extension_settings.sd.openai_quality_gpt);
    $('#sd_google_api').val(extension_settings.sd.google_api);
    $('#sd_google_duration').val(extension_settings.sd.google_duration);

    // Style dropdown
    const { defaultStyles } = await import('./default-settings.js');
    for (const style of extension_settings.sd.styles) {
        const option = document.createElement('option');
        option.value = style.name; option.text = style.name;
        option.selected = style.name === extension_settings.sd.style;
        $('#sd_style').append(option);
    }
    const { getClosestKnownResolution } = await import('./utils.js');
    $('#sd_resolution').val(getClosestKnownResolution());

    toggleSourceControls();
    addPromptTemplates();
    registerFunctionTool();
    await loadSettingOptions();
}

export async function onSourceChange() {
    extension_settings.sd.source = $('#sd_source').find(':selected').val();
    extension_settings.sd.model = null; extension_settings.sd.sampler = null;
    extension_settings.sd.scheduler = null; extension_settings.sd.vae = null;
    toggleSourceControls();
    saveSettingsDebounced();
    await loadSettingOptions();
}

export async function onComfyTypeChange() {
    extension_settings.sd.comfy_type = $('#sd_comfy_type').find(':selected').val();
    await onSourceChange();
}

export function bindSettingsUI() {
    // Source & type changes
    $('#sd_source').on('change', onSourceChange);
    $('#sd_comfy_type').on('change', onComfyTypeChange);

    // Sliders
    $('#sd_scale').on('input', () => { extension_settings.sd.scale = Number($('#sd_scale').val()); $('#sd_scale_value').val(extension_settings.sd.scale.toFixed(1)); saveSettingsDebounced(); });
    $('#sd_steps').on('input', () => { extension_settings.sd.steps = Number($('#sd_steps').val()); $('#sd_steps_value').val(extension_settings.sd.steps); saveSettingsDebounced(); });
    $('#sd_width').on('input', () => { extension_settings.sd.width = Number($('#sd_width').val()); $('#sd_width_value').val(extension_settings.sd.width); saveSettingsDebounced(); });
    $('#sd_height').on('input', () => { extension_settings.sd.height = Number($('#sd_height').val()); $('#sd_height_value').val(extension_settings.sd.height); saveSettingsDebounced(); });
    $('#sd_hr_scale').on('input', () => { extension_settings.sd.hr_scale = Number($('#sd_hr_scale').val()); $('#sd_hr_scale_value').val(extension_settings.sd.hr_scale.toFixed(1)); saveSettingsDebounced(); });
    $('#sd_denoising_strength').on('input', () => { extension_settings.sd.denoising_strength = Number($('#sd_denoising_strength').val()); $('#sd_denoising_strength_value').val(extension_settings.sd.denoising_strength.toFixed(2)); saveSettingsDebounced(); });
    $('#sd_hr_second_pass_steps').on('input', () => { extension_settings.sd.hr_second_pass_steps = Number($('#sd_hr_second_pass_steps').val()); $('#sd_hr_second_pass_steps_value').val(extension_settings.sd.hr_second_pass_steps); saveSettingsDebounced(); });
    $('#sd_clip_skip').on('input', () => { extension_settings.sd.clip_skip = Number($('#sd_clip_skip').val()); $('#sd_clip_skip_value').val(extension_settings.sd.clip_skip); saveSettingsDebounced(); });
    $('#sd_seed').on('input', () => { extension_settings.sd.seed = Number($('#sd_seed').val()); saveSettingsDebounced(); });

    // Text inputs
    $('#sd_prompt_prefix').on('input', async function () { extension_settings.sd.prompt_prefix = $(this).val(); saveSettingsDebounced(); if (!CSS.supports('field-sizing', 'content')) await resetScrollHeight($(this)); });
    $('#sd_negative_prompt').on('input', async function () { extension_settings.sd.negative_prompt = $(this).val(); saveSettingsDebounced(); if (!CSS.supports('field-sizing', 'content')) await resetScrollHeight($(this)); });
    $('#sd_auto_url').on('input', () => { extension_settings.sd.auto_url = $('#sd_auto_url').val(); saveSettingsDebounced(); });
    $('#sd_auto_auth').on('input', () => { extension_settings.sd.auto_auth = $('#sd_auto_auth').val(); saveSettingsDebounced(); });
    $('#sd_sdcpp_url').on('input', () => { extension_settings.sd.sdcpp_url = $('#sd_sdcpp_url').val(); saveSettingsDebounced(); });
    $('#sd_vlad_url').on('input', () => { extension_settings.sd.vlad_url = $('#sd_vlad_url').val(); saveSettingsDebounced(); });
    $('#sd_vlad_auth').on('input', () => { extension_settings.sd.vlad_auth = $('#sd_vlad_auth').val(); saveSettingsDebounced(); });
    $('#sd_drawthings_url').on('input', () => { extension_settings.sd.drawthings_url = $('#sd_drawthings_url').val(); saveSettingsDebounced(); });
    $('#sd_drawthings_auth').on('input', () => { extension_settings.sd.drawthings_auth = $('#sd_drawthings_auth').val(); saveSettingsDebounced(); });
    $('#sd_comfy_url').on('input', () => { extension_settings.sd.comfy_url = String($('#sd_comfy_url').val()); saveSettingsDebounced(); });
    $('#sd_comfy_runpod_url').on('input', () => { extension_settings.sd.comfy_runpod_url = String($('#sd_comfy_runpod_url').val()); saveSettingsDebounced(); });
    $('#sd_huggingface_model_id').on('input', () => { extension_settings.sd.huggingface_model_id = $('#sd_huggingface_model_id').val(); saveSettingsDebounced(); });
    $('#sd_google_api').on('input', function () { extension_settings.sd.google_api = String($(this).val()); saveSettingsDebounced(); });
    $('#sd_google_duration').on('input', function () { extension_settings.sd.google_duration = Number($(this).val()); saveSettingsDebounced(); });
    $('#sd_openai_quality_gpt').on('input', function () { extension_settings.sd.openai_quality_gpt = String($(this).val()); saveSettingsDebounced(); });

    // Model/sampler/etc changes
    $('#sd_model').on('change', () => (async () => (await import('./generation.js')).onModelChange())());
    $('#sd_vae').on('change', () => { extension_settings.sd.vae = $('#sd_vae').find(':selected').val(); });
    $('#sd_sampler').on('change', () => { extension_settings.sd.sampler = $('#sd_sampler').find(':selected').val(); saveSettingsDebounced(); });
    $('#sd_scheduler').on('change', () => { extension_settings.sd.scheduler = $('#sd_scheduler').find(':selected').val(); saveSettingsDebounced(); });
    $('#sd_hr_upscaler').on('change', () => { extension_settings.sd.hr_upscaler = $('#sd_hr_upscaler').find(':selected').val(); saveSettingsDebounced(); });
    $('#sd_resolution').on('change', () => {
        const { resolutionOptions } = await import('./constants.js');
        const selectedOption = $('#sd_resolution').val();
        const res = resolutionOptions[selectedOption];
        if (res) { $('#sd_height').val(res.height).trigger('input'); $('#sd_width').val(res.width).trigger('input'); }
    });
    $('#sd_comfy_workflow').on('change', () => { extension_settings.sd.comfy_workflow = $('#sd_comfy_workflow').find(':selected').val(); saveSettingsDebounced(); });
    $('#sd_openai_style').on('change', () => { extension_settings.sd.openai_style = String($('#sd_openai_style').find(':selected').val()); saveSettingsDebounced(); });
    $('#sd_openai_quality').on('change', () => { extension_settings.sd.openai_quality = String($('#sd_openai_quality').find(':selected').val()); saveSettingsDebounced(); });
    $('#sd_openai_duration').on('change', () => { extension_settings.sd.openai_duration = String($('#sd_openai_duration').find(':selected').val()); saveSettingsDebounced(); });
    $('#sd_stability_style_preset').on('change', () => { extension_settings.sd.stability_style_preset = String($('#sd_stability_style_preset').find(':selected').val()); saveSettingsDebounced(); });
    $('#sd_electronhub_quality').on('change', function () { extension_settings.sd.electronhub_quality = String($(this).val()); saveSettingsDebounced(); });

    // Checkboxes (bulk bind)
    const checkboxBindings = {
        'sd_horde_nsfw': 'horde_nsfw', 'sd_horde_karras': 'horde_karras', 'sd_horde_sanitize': 'horde_sanitize',
        'sd_restore_faces': 'restore_faces', 'sd_enable_hr': 'enable_hr', 'sd_adetailer_face': 'adetailer_face',
        'sd_refine_mode': 'refine_mode', 'sd_interactive_mode': 'interactive_mode',
        'sd_multimodal_captioning': 'multimodal_captioning', 'sd_snap': 'snap',
        'sd_minimal_prompt_processing': 'minimal_prompt_processing', 'sd_free_extend': 'free_extend',
        'sd_wand_visible': 'wand_visible', 'sd_command_visible': 'command_visible',
        'sd_interactive_visible': 'interactive_visible', 'sd_tool_visible': 'tool_visible',
        'sd_novel_anlas_guard': 'novel_anlas_guard', 'sd_novel_sm': 'novel_sm',
        'sd_novel_sm_dyn': 'novel_sm_dyn', 'sd_novel_decrisper': 'novel_decrisper',
        'sd_novel_variety_boost': 'novel_variety_boost', 'sd_pollinations_enhance': 'pollinations_enhance',
        'sd_function_tool': 'function_tool', 'sd_bfl_upsampling': 'bfl_upsampling',
        'sd_google_enhance': 'google_enhance', 'sd_character_prompt_share': '_character_prompt_share',
    };
    for (const [id, key] of Object.entries(checkboxBindings)) {
        if (key === '_character_prompt_share') {
            $(`#${id}`).on('input', () => (async () => (await import('./character-prompts.js')).onCharacterPromptShareInput())());
        } else {
            $(`#${id}`).on('input', function () { extension_settings.sd[key] = $(this).prop('checked'); saveSettingsDebounced(); });
        }
    }

    // NovelAI special handling
    $('#sd_novel_sm').on('input', function () {
        extension_settings.sd.novel_sm = $(this).prop('checked'); saveSettingsDebounced();
        $('#sd_novel_sm_dyn').prop('disabled', !extension_settings.sd.novel_sm);
    });

    // Character prompts
    $('#sd_character_prompt').on('input', () => (async () => (await import('./character-prompts.js')).onCharacterPromptInput())());
    $('#sd_character_negative_prompt').on('input', () => (async () => (await import('./character-prompts.js')).onCharacterNegativePromptInput())());

    // Buttons
    (async () => {
        const { validateAutoUrl, validateSdcppUrl, validateDrawthingsUrl, validateVladUrl, validateComfyUrl, validateComfyRunPodUrl } = await import('./validation.js');
        $('#sd_auto_validate').on('click', validateAutoUrl);
        $('#sd_sdcpp_validate').on('click', validateSdcppUrl);
        $('#sd_drawthings_validate').on('click', validateDrawthingsUrl);
        $('#sd_vlad_validate').on('click', validateVladUrl);
        $('#sd_comfy_validate').on('click', validateComfyUrl);
        $('#sd_comfy_runpod_validate').on('click', validateComfyRunPodUrl);
    })();

    $('#sd_swap_dimensions').on('click', () => {
        const w = extension_settings.sd.height, h = extension_settings.sd.width;
        extension_settings.sd.width = w; extension_settings.sd.height = h;
        $('#sd_width').val(w).trigger('input'); $('#sd_height').val(h).trigger('input');
    });

    // Styles
    (async () => {
        const { onStyleSelect, onSaveStyleClick, onRenameStyleClick, onDeleteStyleClick } = await import('./styles.js');
        $('#sd_style').on('change', onStyleSelect);
        $('#sd_save_style').on('click', onSaveStyleClick);
        $('#sd_rename_style').on('click', onRenameStyleClick);
        $('#sd_delete_style').on('click', onDeleteStyleClick);
    })();

    // Comfy editor
    (async () => {
        const { onComfyOpenWorkflowEditorClick, onComfyNewWorkflowClick, onComfyDeleteWorkflowClick, onComfyRenameWorkflowClick } = await import('./ui.js');
        $('#sd_comfy_open_workflow_editor').on('click', onComfyOpenWorkflowEditorClick);
        $('#sd_comfy_new_workflow').on('click', onComfyNewWorkflowClick);
        $('#sd_comfy_delete_workflow').on('click', onComfyDeleteWorkflowClick);
        $('#sd_comfy_rename_workflow').on('click', onComfyRenameWorkflowClick);
    })();

    // NovelAI
    $('#sd_novel_view_anlas').on('click', async () => {
        const { getNovelAnlas, getNovelUnlimitedImageGeneration, loadNovelSubscriptionData } = await import('../../nai-settings.js');
        const result = await loadNovelSubscriptionData();
        if (!result) { toastr.warning('Are you subscribed?'); return; }
        toastr.info(`Free: ${getNovelUnlimitedImageGeneration() ? 'Yes' : 'No'}`, `Anlas: ${getNovelAnlas()}`);
    });

    // Scroll height
    if (!CSS.supports('field-sizing', 'content')) {
        $('.sd_settings .inline-drawer-toggle').on('click', async () => {
            initScrollHeight($('#sd_prompt_prefix')); initScrollHeight($('#sd_negative_prompt'));
            initScrollHeight($('#sd_character_prompt')); initScrollHeight($('#sd_character_negative_prompt'));
        });
    }

    // Resolution options
    for (const [key, value] of Object.entries(resolutionOptions)) {
        const option = document.createElement('option');
        option.value = key; option.text = value.name;
        $('#sd_resolution').append(option);
    }

    $('#sd_character_prompt_block').hide();
}