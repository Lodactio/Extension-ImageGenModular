import {
    sources,
    resolutionOptions,
    promptTemplates,
} from './constants.js';
import { defaultSettings, defaultStyles } from './default-settings.js';
import {
    saveSettingsDebounced,
} from '../../../../script.js';
import {
    extension_settings,
    renderExtensionTemplateAsync,
} from '../../../extensions.js';
import {
    resetScrollHeight,
    initScrollHeight,
    getClosestKnownResolution,
} from '../../../utils.js';
import { t } from '../../../i18n.js';
import {
    onCharacterPromptShareInput,
    onCharacterPromptInput,
    onCharacterNegativePromptInput,
} from './character-prompts.js';
import { registerFunctionTool } from './commands.js';
import { loadSettingOptions } from './loaders.js';
import {
    toggleSourceControls,
    addPromptTemplates,
    adjustElementScrollHeight,
    onComfyOpenWorkflowEditorClick,
    onComfyNewWorkflowClick,
    onComfyDeleteWorkflowClick,
    onComfyRenameWorkflowClick,
} from './ui.js';
import {
    onStyleSelect,
    onSaveStyleClick,
    onRenameStyleClick,
    onDeleteStyleClick,
} from './styles.js';
import {
    validateAutoUrl,
    validateSdcppUrl,
    validateDrawthingsUrl,
    validateVladUrl,
    validateComfyUrl,
    validateComfyRunPodUrl,
} from './validation.js';
import { onModelChange } from './generation.js';
import {
    getNovelAnlas,
    getNovelUnlimitedImageGeneration,
    loadNovelSubscriptionData,
} from '../../../nai-settings.js';

export async function loadSettings() {
    if (Object.keys(extension_settings.sd).length === 0) {
        Object.assign(extension_settings.sd, defaultSettings);
    }
    for (const [key, value] of Object.entries(defaultSettings)) {
        if (extension_settings.sd[key] === undefined) extension_settings.sd[key] = value;
    }
    if (extension_settings.sd.prompts === undefined) {
        extension_settings.sd.prompts = promptTemplates;
    }
    for (const [key, value] of Object.entries(promptTemplates)) {
        if (extension_settings.sd.prompts[key] === undefined) {
            extension_settings.sd.prompts[key] = value;
        }
    }
    if (extension_settings.sd.character_prompts === undefined) extension_settings.sd.character_prompts = {};
    if (extension_settings.sd.character_negative_prompts === undefined) extension_settings.sd.character_negative_prompts = {};
    if (!Array.isArray(extension_settings.sd.styles)) extension_settings.sd.styles = defaultStyles;
    if (extension_settings.sd.original_seed >= 0) {
        extension_settings.sd.seed = extension_settings.sd.original_seed;
        delete extension_settings.sd.original_seed;
    }

    // Populate UI from settings
    const valIds = {
        'sd_source': 'source', 'sd_scale': 'scale', 'sd_steps': 'steps',
        'sd_prompt_prefix': 'prompt_prefix', 'sd_negative_prompt': 'negative_prompt',
        'sd_auto_url': 'auto_url', 'sd_auto_auth': 'auto_auth',
        'sd_sdcpp_url': 'sdcpp_url', 'sd_vlad_url': 'vlad_url', 'sd_vlad_auth': 'vlad_auth',
        'sd_drawthings_url': 'drawthings_url', 'sd_drawthings_auth': 'drawthings_auth',
        'sd_comfy_url': 'comfy_url', 'sd_comfy_runpod_url': 'comfy_runpod_url',
        'sd_clip_skip': 'clip_skip', 'sd_seed': 'seed',
        'sd_huggingface_model_id': 'huggingface_model_id',
        'sd_stability_style_preset': 'stability_style_preset',
        'sd_openai_duration': 'openai_duration',
        'sd_openai_quality_gpt': 'openai_quality_gpt',
    };
    for (const [id, key] of Object.entries(valIds)) {
        $(`#${id}`).val(extension_settings.sd[key]);
    }

    // Trigger inputs for slider display values
    ['sd_scale', 'sd_steps', 'sd_width', 'sd_height', 'sd_hr_scale',
    'sd_denoising_strength', 'sd_hr_second_pass_steps'].forEach(id => {
        $(`#${id}`).trigger('input');
    });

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
    for (const [id, key] of Object.entries(checkboxes)) {
        $(`#${id}`).prop('checked', extension_settings.sd[key]);
    }
    $('#sd_novel_sm_dyn').prop('disabled', !extension_settings.sd.novel_sm);

    $('#sd_comfy_type').val(extension_settings.sd.comfy_type);
    $('#sd_clip_skip_value').val(extension_settings.sd.clip_skip);
    $('#sd_openai_style').val(extension_settings.sd.openai_style);
    $('#sd_openai_quality').val(extension_settings.sd.openai_quality);
    $('#sd_google_api').val(extension_settings.sd.google_api);
    $('#sd_google_duration').val(extension_settings.sd.google_duration);

    // Style dropdown
    for (const style of extension_settings.sd.styles) {
        const option = document.createElement('option');
        option.value = style.name;
        option.text = style.name;
        option.selected = style.name === extension_settings.sd.style;
        $('#sd_style').append(option);
    }

    $('#sd_resolution').val(getClosestKnownResolution());
    toggleSourceControls();
    addPromptTemplates();
    registerFunctionTool();
    await loadSettingOptions();
}

export async function onSourceChange() {
    extension_settings.sd.source = $('#sd_source').find(':selected').val();
    extension_settings.sd.model = null;
    extension_settings.sd.sampler = null;
    extension_settings.sd.scheduler = null;
    extension_settings.sd.vae = null;
    toggleSourceControls();
    saveSettingsDebounced();
    await loadSettingOptions();
}

export async function onComfyTypeChange() {
    extension_settings.sd.comfy_type = $('#sd_comfy_type').find(':selected').val();
    await onSourceChange();
}

export function bindSettingsUI() {
    // Source & type
    $('#sd_source').on('change', onSourceChange);
    $('#sd_comfy_type').on('change', onComfyTypeChange);

    // Sliders
    const sliderMap = {
        'sd_scale': { key: 'scale', display: 'sd_scale_value', fmt: v => v.toFixed(1) },
        'sd_steps': { key: 'steps', display: 'sd_steps_value', fmt: v => v },
        'sd_width': { key: 'width', display: 'sd_width_value', fmt: v => v },
        'sd_height': { key: 'height', display: 'sd_height_value', fmt: v => v },
        'sd_hr_scale': { key: 'hr_scale', display: 'sd_hr_scale_value', fmt: v => v.toFixed(1) },
        'sd_denoising_strength': { key: 'denoising_strength', display: 'sd_denoising_strength_value', fmt: v => v.toFixed(2) },
        'sd_hr_second_pass_steps': { key: 'hr_second_pass_steps', display: 'sd_hr_second_pass_steps_value', fmt: v => v },
        'sd_clip_skip': { key: 'clip_skip', display: 'sd_clip_skip_value', fmt: v => v },
    };
    for (const [id, cfg] of Object.entries(sliderMap)) {
        $(`#${id}`).on('input', () => {
            extension_settings.sd[cfg.key] = Number($(`#${id}`).val());
            $(`#${cfg.display}`).val(cfg.fmt(extension_settings.sd[cfg.key]));
            saveSettingsDebounced();
        });
    }

    // Seed
    $('#sd_seed').on('input', () => {
        extension_settings.sd.seed = Number($('#sd_seed').val());
        saveSettingsDebounced();
    });

    // Text inputs
    const textMap = {
        'sd_prompt_prefix': 'prompt_prefix', 'sd_negative_prompt': 'negative_prompt',
        'sd_auto_url': 'auto_url', 'sd_auto_auth': 'auto_auth',
        'sd_sdcpp_url': 'sdcpp_url', 'sd_vlad_url': 'vlad_url', 'sd_vlad_auth': 'vlad_auth',
        'sd_drawthings_url': 'drawthings_url', 'sd_drawthings_auth': 'drawthings_auth',
        'sd_comfy_url': 'comfy_url', 'sd_comfy_runpod_url': 'comfy_runpod_url',
        'sd_huggingface_model_id': 'huggingface_model_id',
    };
    for (const [id, key] of Object.entries(textMap)) {
        $(`#${id}`).on('input', () => {
            extension_settings.sd[key] = String($(`#${id}`).val());
            saveSettingsDebounced();
        });
    }

    // Auto-resize textareas
    $('#sd_prompt_prefix, #sd_negative_prompt').on('input', async function () {
        if (!CSS.supports('field-sizing', 'content')) await resetScrollHeight($(this));
    });

        // Selects
        $('#sd_model').on('change', onModelChange);
        $('#sd_vae').on('change', () => { extension_settings.sd.vae = $('#sd_vae').find(':selected').val(); });
        $('#sd_sampler').on('change', () => { extension_settings.sd.sampler = $('#sd_sampler').find(':selected').val(); saveSettingsDebounced(); });
        $('#sd_scheduler').on('change', () => { extension_settings.sd.scheduler = $('#sd_scheduler').find(':selected').val(); saveSettingsDebounced(); });
        $('#sd_hr_upscaler').on('change', () => { extension_settings.sd.hr_upscaler = $('#sd_hr_upscaler').find(':selected').val(); saveSettingsDebounced(); });
        $('#sd_resolution').on('change', () => {
            const selectedOption = $('#sd_resolution').val();
            const res = resolutionOptions[selectedOption];
            if (res) {
                $('#sd_height').val(res.height).trigger('input');
                $('#sd_width').val(res.width).trigger('input');
            }
        });
        $('#sd_comfy_workflow').on('change', () => { extension_settings.sd.comfy_workflow = $('#sd_comfy_workflow').find(':selected').val(); saveSettingsDebounced(); });
        $('#sd_openai_style').on('change', () => { extension_settings.sd.openai_style = String($('#sd_openai_style').find(':selected').val()); saveSettingsDebounced(); });
        $('#sd_openai_quality').on('change', () => { extension_settings.sd.openai_quality = String($('#sd_openai_quality').find(':selected').val()); saveSettingsDebounced(); });
        $('#sd_openai_duration').on('change', () => { extension_settings.sd.openai_duration = String($('#sd_openai_duration').find(':selected').val()); saveSettingsDebounced(); });
        $('#sd_stability_style_preset').on('change', () => { extension_settings.sd.stability_style_preset = String($('#sd_stability_style_preset').find(':selected').val()); saveSettingsDebounced(); });
        $('#sd_electronhub_quality').on('change', function () { extension_settings.sd.electronhub_quality = String($(this).val()); saveSettingsDebounced(); });
        $('#sd_openai_quality_gpt').on('input', function () { extension_settings.sd.openai_quality_gpt = String($(this).val()); saveSettingsDebounced(); });
        $('#sd_google_api').on('input', function () { extension_settings.sd.google_api = String($(this).val()); saveSettingsDebounced(); });
        $('#sd_google_duration').on('input', function () { extension_settings.sd.google_duration = Number($(this).val()); saveSettingsDebounced(); });

        // Checkboxes
        const checkboxMap = {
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
            'sd_google_enhance': 'google_enhance',
        };
        for (const [id, key] of Object.entries(checkboxMap)) {
            $(`#${id}`).on('input', function () {
                extension_settings.sd[key] = $(this).prop('checked');
                saveSettingsDebounced();
            });
        }

        // NovelAI special
        $('#sd_novel_sm').on('input', function () {
            extension_settings.sd.novel_sm = $(this).prop('checked');
            saveSettingsDebounced();
            $('#sd_novel_sm_dyn').prop('disabled', !extension_settings.sd.novel_sm);
        });

        // Character prompts
        $('#sd_character_prompt').on('input', onCharacterPromptInput);
        $('#sd_character_negative_prompt').on('input', onCharacterNegativePromptInput);
        $('#sd_character_prompt_share').on('input', onCharacterPromptShareInput);

        // Validate buttons
        $('#sd_auto_validate').on('click', validateAutoUrl);
        $('#sd_sdcpp_validate').on('click', validateSdcppUrl);
        $('#sd_drawthings_validate').on('click', validateDrawthingsUrl);
        $('#sd_vlad_validate').on('click', validateVladUrl);
        $('#sd_comfy_validate').on('click', validateComfyUrl);
        $('#sd_comfy_runpod_validate').on('click', validateComfyRunPodUrl);

        // Swap dimensions
        $('#sd_swap_dimensions').on('click', () => {
            const w = extension_settings.sd.height, h = extension_settings.sd.width;
            extension_settings.sd.width = w;
            extension_settings.sd.height = h;
            $('#sd_width').val(w).trigger('input');
            $('#sd_height').val(h).trigger('input');
        });

        // Styles
        $('#sd_style').on('change', onStyleSelect);
        $('#sd_save_style').on('click', onSaveStyleClick);
        $('#sd_rename_style').on('click', onRenameStyleClick);
        $('#sd_delete_style').on('click', onDeleteStyleClick);

        // Comfy editor
        $('#sd_comfy_open_workflow_editor').on('click', onComfyOpenWorkflowEditorClick);
        $('#sd_comfy_new_workflow').on('click', onComfyNewWorkflowClick);
        $('#sd_comfy_delete_workflow').on('click', onComfyDeleteWorkflowClick);
        $('#sd_comfy_rename_workflow').on('click', onComfyRenameWorkflowClick);

        // NovelAI anlas
        $('#sd_novel_view_anlas').on('click', async () => {
            const result = await loadNovelSubscriptionData();
            if (!result) { toastr.warning('Are you subscribed?', 'Could not load NovelAI subscription data'); return; }
            const anlas = getNovelAnlas();
            const unlimitedGeneration = getNovelUnlimitedImageGeneration();
            toastr.info(`Free image generation: ${unlimitedGeneration ? 'Yes' : 'No'}`, `Anlas: ${anlas}`);
        });

        // Scroll height init
        if (!CSS.supports('field-sizing', 'content')) {
            $('.sd_settings .inline-drawer-toggle').on('click', () => {
                initScrollHeight($('#sd_prompt_prefix'));
                initScrollHeight($('#sd_negative_prompt'));
                initScrollHeight($('#sd_character_prompt'));
                initScrollHeight($('#sd_character_negative_prompt'));
            });
        }

        // Resolution options
        for (const [key, value] of Object.entries(resolutionOptions)) {
            const option = document.createElement('option');
            option.value = key;
            option.text = value.name;
            $('#sd_resolution').append(option);
        }

        $('#sd_character_prompt_block').hide();
}