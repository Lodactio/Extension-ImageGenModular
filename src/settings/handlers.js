// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { saveSettingsDebounced } from '../../../../../../script.js';
import { extension_settings } from '../../../../../extensions.js';
import { resetScrollHeight } from '../../../../../utils.js';
import { registerFunctionTool } from '../commands.js';
import { resolutionOptions, sources } from '../constants.js';
import { SETTINGS_KEY } from '../fork/namespace.js';
import { loadSettingOptions } from '../loaders.js';
import { updateAutoRemoteModel } from '../sources/auto.js';
import { ensureElectronHubQualitySelect, loadElectronHubModels } from '../sources/electronhub.js';
import { updateExtrasRemoteModel } from '../sources/extras.js';
import { switchModelSpecificControls, toggleSourceControls } from './settings.js';

export function onInteractiveModeInput() {
    extension_settings[SETTINGS_KEY].interactive_mode = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onMultimodalCaptioningInput() {
    extension_settings[SETTINGS_KEY].multimodal_captioning = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onSnapInput() {
    extension_settings[SETTINGS_KEY].snap = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onMinimalPromptProcessing() {
    extension_settings[SETTINGS_KEY].minimal_prompt_processing = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onRefineModeInput() {
    extension_settings[SETTINGS_KEY].refine_mode = !!$('#igm_refine_mode').prop('checked');
    saveSettingsDebounced();
}

export function onFreeExtendInput() {
    extension_settings[SETTINGS_KEY].free_extend = !!$('#igm_free_extend').prop('checked');
    saveSettingsDebounced();
}

export function onWandVisibleInput() {
    extension_settings[SETTINGS_KEY].wand_visible = !!$('#igm_wand_visible').prop('checked');
    saveSettingsDebounced();
}

export function onCommandVisibleInput() {
    extension_settings[SETTINGS_KEY].command_visible = !!$('#igm_command_visible').prop('checked');
    saveSettingsDebounced();
}

export function onInteractiveVisibleInput() {
    extension_settings[SETTINGS_KEY].interactive_visible = !!$('#igm_interactive_visible').prop('checked');
    saveSettingsDebounced();
}

export function onToolVisibleInput() {
    extension_settings[SETTINGS_KEY].tool_visible = !!$('#igm_tool_visible').prop('checked');
    saveSettingsDebounced();
}

export function onClipSkipInput() {
    extension_settings[SETTINGS_KEY].clip_skip = Number($('#igm_clip_skip').val());
    $('#igm_clip_skip_value').val(extension_settings[SETTINGS_KEY].clip_skip);
    saveSettingsDebounced();
}

export function onSeedInput() {
    extension_settings[SETTINGS_KEY].seed = Number($('#igm_seed').val());
    saveSettingsDebounced();
}

export function onScaleInput() {
    extension_settings[SETTINGS_KEY].scale = Number($('#igm_scale').val());
    $('#igm_scale_value').val(extension_settings[SETTINGS_KEY].scale.toFixed(1));
    saveSettingsDebounced();
}

export function onStepsInput() {
    extension_settings[SETTINGS_KEY].steps = Number($('#igm_steps').val());
    $('#igm_steps_value').val(extension_settings[SETTINGS_KEY].steps);
    saveSettingsDebounced();
}

export async function onPromptPrefixInput() {
    extension_settings[SETTINGS_KEY].prompt_prefix = $('#igm_prompt_prefix').val();
    saveSettingsDebounced();
    if (CSS.supports('field-sizing', 'content')) return;
    await resetScrollHeight($(this));
}

export async function onNegativePromptInput() {
    extension_settings[SETTINGS_KEY].negative_prompt = $('#igm_negative_prompt').val();
    saveSettingsDebounced();
    if (CSS.supports('field-sizing', 'content')) return;
    await resetScrollHeight($(this));
}

export function onSamplerChange() {
    extension_settings[SETTINGS_KEY].sampler = $('#igm_sampler').find(':selected').val();
    saveSettingsDebounced();
}

export function onADetailerFaceChange() {
    extension_settings[SETTINGS_KEY].adetailer_face = !!$('#igm_adetailer_face').prop('checked');
    saveSettingsDebounced();
}

export function onResolutionChange() {
    const selectedOption = $('#igm_resolution').val();
    const selectedResolution = resolutionOptions[selectedOption];

    if (!selectedResolution) {
        console.warn(`Could not find resolution option for ${selectedOption}`);
        return;
    }

    $('#igm_height').val(selectedResolution.height).trigger('input');
    $('#igm_width').val(selectedResolution.width).trigger('input');
}

export function onSchedulerChange() {
    extension_settings[SETTINGS_KEY].scheduler = $('#igm_scheduler').find(':selected').val();
    saveSettingsDebounced();
}

export function onWidthInput() {
    extension_settings[SETTINGS_KEY].width = Number($('#igm_width').val());
    $('#igm_width_value').val(extension_settings[SETTINGS_KEY].width);
    saveSettingsDebounced();
}

export function onHeightInput() {
    extension_settings[SETTINGS_KEY].height = Number($('#igm_height').val());
    $('#igm_height_value').val(extension_settings[SETTINGS_KEY].height);
    saveSettingsDebounced();
}

export function onSwapDimensionsClick() {
    const w = extension_settings[SETTINGS_KEY].height;
    const h = extension_settings[SETTINGS_KEY].width;
    extension_settings[SETTINGS_KEY].width = w;
    extension_settings[SETTINGS_KEY].height = h;
    $('#igm_width').val(w).trigger('input');
    $('#igm_height').val(h).trigger('input');
    saveSettingsDebounced();
}

export async function onSourceChange() {
    extension_settings[SETTINGS_KEY].source = $('#igm_source').find(':selected').val();
    extension_settings[SETTINGS_KEY].model = null;
    extension_settings[SETTINGS_KEY].sampler = null;
    extension_settings[SETTINGS_KEY].scheduler = null;
    extension_settings[SETTINGS_KEY].vae = null;
    toggleSourceControls();
    saveSettingsDebounced();
    await loadSettingOptions();
}

export function onFunctionToolInput() {
    extension_settings[SETTINGS_KEY].function_tool = !!$(this).prop('checked');
    saveSettingsDebounced();
    registerFunctionTool();
}

export function onRestoreFacesInput() {
    extension_settings[SETTINGS_KEY].restore_faces = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onHighResFixInput() {
    extension_settings[SETTINGS_KEY].enable_hr = !!$(this).prop('checked');
    saveSettingsDebounced();
}

export function onHrUpscalerChange() {
    extension_settings[SETTINGS_KEY].hr_upscaler = $('#igm_hr_upscaler').find(':selected').val();
    saveSettingsDebounced();
}

export function onHrScaleInput() {
    extension_settings[SETTINGS_KEY].hr_scale = Number($('#igm_hr_scale').val());
    $('#igm_hr_scale_value').val(extension_settings[SETTINGS_KEY].hr_scale.toFixed(1));
    saveSettingsDebounced();
}

export function onDenoisingStrengthInput() {
    extension_settings[SETTINGS_KEY].denoising_strength = Number($('#igm_denoising_strength').val());
    $('#igm_denoising_strength_value').val(extension_settings[SETTINGS_KEY].denoising_strength.toFixed(2));
    saveSettingsDebounced();
}

export function onHrSecondPassStepsInput() {
    extension_settings[SETTINGS_KEY].hr_second_pass_steps = Number($('#igm_hr_second_pass_steps').val());
    $('#igm_hr_second_pass_steps_value').val(extension_settings[SETTINGS_KEY].hr_second_pass_steps);
    saveSettingsDebounced();
}

export async function onModelChange() {
    const selectedModel = $('#igm_model').find(':selected');
    extension_settings[SETTINGS_KEY].model = selectedModel.val();
    saveSettingsDebounced();

    if (extension_settings[SETTINGS_KEY].model && extension_settings[SETTINGS_KEY].source === sources.electronhub) {
        const cachedModel = selectedModel.data('model');
        const models = cachedModel ? [cachedModel] : await loadElectronHubModels();
        ensureElectronHubQualitySelect(models);
    }

    switchModelSpecificControls(extension_settings[SETTINGS_KEY].model);

    const updateRemoteModelSources = [
        sources.auto,
        sources.vlad,
        sources.extras,
    ];

    if (!updateRemoteModelSources.includes(extension_settings[SETTINGS_KEY].source)) {
        return;
    }

    toastr.info('Updating remote model...', 'Please wait');
    if (extension_settings[SETTINGS_KEY].source === sources.extras) {
        await updateExtrasRemoteModel();
    }
    if (extension_settings[SETTINGS_KEY].source === sources.auto || extension_settings[SETTINGS_KEY].source === sources.vlad) {
        await updateAutoRemoteModel();
    }
    toastr.success('Model successfully loaded!', 'Image Generation');
}

export async function onVaeChange() {
    extension_settings[SETTINGS_KEY].vae = $('#igm_vae').find(':selected').val();
}
