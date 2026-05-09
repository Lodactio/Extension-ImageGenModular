/**
* Image Generation Extension — Entry Point (Modular Fork)
*
* Split from the monolithic index.js into:
*   constants.js, connectionutil.js, prompt-builder.js, core.js,
*   settings.js, validation.js, utils.js, sources/*, ui/*
*/

export { MODULE_NAME } from './constants.js';

import {
    MODULE_NAME, sources, comfyTypes, initiators, generationMode,
    multimodalMap, modeLabels, triggerWords, messageTrigger,
    promptTemplates, defaultPrefix, defaultNegative, defaultStyles,
    placeholderVae, defaultSettings, resolutionOptions,
} from './constants.js';

import {
    setConnectionSettings, setCustomSystemPrompt,
    generatePromptIsolated, getPrompt, generateFreeModePrompt,
    generateMultimodalPrompt, getQuietPrompt, processReply,
    getRawLastMessage, getGenerationType, refinePrompt,
    combinePrefixes, getCharacterPrefix, getCharacterNegativePrefix,
    getCharacterAvatarUrl, getUserAvatarUrl,
} from './prompt-builder.js';

import { initConnectionSettings } from './connection-settings.js';

import {
    getClosestAspectRatio, getClosestSize, ensureSelectionExists,
} from './utils.js';

import {
    validateAutoUrl, validateSdcppUrl, validateDrawthingsUrl,
    validateVladUrl, validateComfyUrl, validateComfyRunPodUrl,
    isValidState, getSdRequestBody,
} from './validation.js';

import {
    generatePicture, sendGenerationRequest, processTriggers,
    loadSettings, loadSettingOptions, loadSamplers, loadModels,
    loadSchedulers, loadVaes, writePromptFields,
} from './core.js';

import {
    addSDGenButtons, addPromptTemplates, toggleSourceControls,
    adjustElementScrollHeight, switchModelSpecificControls,
    getClosestKnownResolution,
    onComfyOpenWorkflowEditorClick, onComfyNewWorkflowClick,
    onComfyDeleteWorkflowClick, onComfyRenameWorkflowClick,
    onStyleSelect, onDeleteStyleClick, onSaveStyleClick, onRenameStyleClick,
} from './ui/ui.js';

import {
    sdMessageButton, generateMediaSwipe, sendMessage,
    getVisibilityByInitiator, onImageSwiped,
    setTypeSpecificDimensions, restoreOriginalDimensions,
} from './ui/gallery.js';

import {
    registerFunctionTool, changeComfyWorkflow, applyCommandArguments,
} from './ui/slash-commands.js';

import * as settingsHandlers from './settings.js';

import * as extrasSource from './sources/extras.js';
import * as hordeSource from './sources/horde.js';
import * as autoSource from './sources/auto.js';
import * as novelSource from './sources/novel.js';
import * as openaiSource from './sources/openai.js';
import * as aimlapiSource from './sources/aimlapi.js';
import * as comfySource from './sources/comfy.js';
import * as togetheraiSource from './sources/togetherai.js';
import * as pollinationsSource from './sources/pollinations.js';
import * as stabilitySource from './sources/stability.js';
import * as huggingfaceSource from './sources/huggingface.js';
import * as chutesSource from './sources/chutes.js';
import * as electronhubSource from './sources/electronhub.js';
import * as nanogptSource from './sources/nanogpt.js';
import * as bflSource from './sources/bfl.js';
import * as falaiSource from './sources/falai.js';
import * as xaiSource from './sources/xai.js';
import * as googleSource from './sources/google.js';
import * as zaiSource from './sources/zai.js';
import * as openrouterSource from './sources/openrouter.js';

// ─── ST Core Imports ─────────────────────────────────────────────────
// Extension served at: /scripts/extensions/third-party/Extension-ImageGenModular/index.js
//
// ../../../../  = / (server root)
// ../../../     = /scripts/
// ../../        = /scripts/extensions/
// ../           = /scripts/extensions/third-party/

import { Popper } from '../../../../lib.js';
import {
    animation_duration, appendMediaToMessage, event_types, eventSource,
    formatCharacterAvatar, generateQuietPrompt, getCharacterAvatar,
        getCurrentChatId, getRequestHeaders, getUserAvatar,
        saveSettingsDebounced, substituteParams, substituteParamsExtended,
        systemUserName, this_chid, user_avatar,
} from '../../../../script.js';
import {
    doExtrasFetch, extension_settings, getApiUrl, getContext,
    modules, renderExtensionTemplateAsync, writeExtensionField,
} from '../../../extensions.js';
import { selected_group } from '../../../group-chats.js';
import {
    clamp, debounce, deepMerge, delay, getBase64Async,
    getCharaFilename, initScrollHeight, isFalseBoolean,
    isTrueBoolean, resetScrollHeight, saveBase64AsFile,
    stringFormat,
} from '../../../utils.js';
import { getMessageTimeStamp, humanizedDateTime } from '../../../RossAscends-mods.js';
import { SECRET_KEYS, secret_state } from '../../../secrets.js';
import { getNovelAnlas, getNovelUnlimitedImageGeneration, loadNovelSubscriptionData } from '../../../nai-settings.js';
import { getMultimodalCaption } from '../../shared.js';
import { SlashCommandParser } from '../../../slash-commands/SlashCommandParser.js';
import { SlashCommand } from '../../../slash-commands/SlashCommand.js';
import {
    ARGUMENT_TYPE, SlashCommandArgument, SlashCommandNamedArgument,
} from '../../../slash-commands/SlashCommandArgument.js';
import {
    debounce_timeout, IMAGE_OVERSWIPE, MEDIA_DISPLAY, MEDIA_SOURCE,
    MEDIA_TYPE, SCROLL_BEHAVIOR, SWIPE_DIRECTION, VIDEO_EXTENSIONS,
} from '../../../constants.js';
import { SlashCommandEnumValue } from '../../../slash-commands/SlashCommandEnumValue.js';
import { callGenericPopup, Popup, POPUP_TYPE } from '../../../popup.js';
import { commonEnumProviders } from '../../../slash-commands/SlashCommandCommonEnumsProvider.js';
import { ToolManager } from '../../../tool-calling.js';
import { macros, MacroCategory } from '../../../macros/macro-system.js';
import { t, translate } from '../../../i18n.js';
import { oai_settings } from '../../../openai.js';
import { power_user } from '../../../power-user.js';
import { MacrosParser } from '../../../macros.js';
import { ActionLoaderHandle, loader } from '../../../action-loader.js';

// ─── Expose trigger processor globally (ST expects this) ─────────────
// Must be at module top-level, not inside init()
// ST's generator calls this before init() may have run
globalThis.SD_ProcessTriggers = processTriggers;

// ─── Init ────────────────────────────────────────────────────────────

export async function init() {
    console.log('[ImageGen] Initializing modular image generation extension...');

    // Load connection settings for isolated prompt generation
    if (extension_settings.sd.connection) {
        setConnectionSettings(extension_settings.sd.connection);
    }
    if (extension_settings.sd.image_prompt_system) {
        setCustomSystemPrompt(extension_settings.sd.image_prompt_system);
    }

    // Wire up buttons & UI
    await addSDGenButtons();

    // Register slash commands
    const getSelectEnumProvider = (id, text) =>
    () => Array.from(document.querySelectorAll(`#${id} > [value]`))
    .map(x => new SlashCommandEnumValue(x.getAttribute('value'), text ? x.textContent : null));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine',
        returns: 'URL of the generated image, or an empty string if the generation failed',
        callback: async (args, trigger) => {
            const currentSettings = applyCommandArguments(args);
            try {
                const url = await generatePicture(initiators.command, args, String(trigger));
                if (!isTrueBoolean(args?.quiet?.toString()) && Object.hasOwn(args, 'width') && Object.hasOwn(args, 'height')) {
                    const context = getContext();
                    const message = context.chat.at(-1);
                    if (Array.isArray(message?.extra?.media) && message.extra.media.length > 0) {
                        const mediaAttachment = message.extra.media.findLast(m => m.url === url);
                        if (mediaAttachment) {
                            mediaAttachment.width = extension_settings.sd.width;
                            mediaAttachment.height = extension_settings.sd.height;
                            await context.saveChat();
                        }
                    }
                }
                return url;
            } catch (error) {
                console.error('Failed to generate image:', error);
                return '';
            } finally {
                if (Object.keys(currentSettings).length) {
                    Object.assign(extension_settings.sd, currentSettings);
                    saveSettingsDebounced();
                }
            }
        },
        aliases: ['sd', 'img', 'image'],
        namedArgumentList: [
            new SlashCommandNamedArgument('quiet', 'whether to post the generated image to chat', [ARGUMENT_TYPE.BOOLEAN], false, false, 'false'),
                                                               new SlashCommandNamedArgument('gallery', 'whether to save to character gallery', [ARGUMENT_TYPE.BOOLEAN], false, false, 'true'),
                                                               SlashCommandNamedArgument.fromProps({ name: 'negative', description: 'negative prompt prefix', typeList: [ARGUMENT_TYPE.STRING], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'extend', description: 'auto-extend free mode prompts with the LLM', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'edit', description: 'edit the prompt before generation', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'multimodal', description: 'use multimodal captioning (portraits only)', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'snap', description: 'snap to nearest known resolution', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'processing', description: 'prompt processing level', typeList: [ARGUMENT_TYPE.STRING], enumList: [new SlashCommandEnumValue('standard'), new SlashCommandEnumValue('minimal')], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'seed', description: 'random seed', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'width', description: 'image width', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'height', description: 'image height', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'steps', description: 'number of steps', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'cfg', description: 'CFG scale', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'skip', description: 'CLIP skip layers', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'model', description: 'model override', typeList: [ARGUMENT_TYPE.STRING], forceEnum: true, enumProvider: getSelectEnumProvider('sd_model', true), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'sampler', description: 'sampler override', typeList: [ARGUMENT_TYPE.STRING], forceEnum: true, enumProvider: getSelectEnumProvider('sd_sampler', false), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'scheduler', description: 'scheduler override', typeList: [ARGUMENT_TYPE.STRING], forceEnum: true, enumProvider: getSelectEnumProvider('sd_scheduler', false), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'vae', description: 'VAE name override', typeList: [ARGUMENT_TYPE.STRING], forceEnum: true, enumProvider: getSelectEnumProvider('sd_vae', false), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'upscaler', description: 'upscaler override', typeList: [ARGUMENT_TYPE.STRING], forceEnum: true, enumProvider: getSelectEnumProvider('sd_hr_upscaler', false), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'hires', description: 'enable high-res fix', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'scale', description: 'upscale amount', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'denoise', description: 'denoising strength', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: '2ndpass', description: 'second pass steps', typeList: [ARGUMENT_TYPE.NUMBER], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'faces', description: 'restore faces', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
        ],
        unnamedArgumentList: [
            new SlashCommandArgument('argument', [ARGUMENT_TYPE.STRING], false, false, null, Object.values(triggerWords).flat()),
        ],
        helpString: '<div>Requests to generate an image and posts it to chat.</div>',
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-source',
        aliases: ['sd-source', 'img-source'],
        returns: 'a name of the current generation source',
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({ description: 'source name', typeList: [ARGUMENT_TYPE.STRING], isRequired: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_source', true) }),
        ],
        helpString: 'Get or set the image generation source.',
        callback: async (_args, name) => {
            if (!name) return extension_settings.sd.source;
            const isKnownSource = Object.keys(sources).includes(String(name));
            if (!isKnownSource) throw new Error('Invalid image generation source.');
            const option = document.querySelector(`#sd_source [value="${name}"]`);
            if (!(option instanceof HTMLOptionElement)) throw new Error('Source option not found.');
            option.selected = true;
            await settingsHandlers.onSourceChange();
            return extension_settings.sd.source;
        },
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-style',
        aliases: ['sd-style', 'img-style'],
        returns: 'a name of the current style',
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({ description: 'style name', typeList: [ARGUMENT_TYPE.STRING], isRequired: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_style', false) }),
        ],
        helpString: 'Get or set the image generation style.',
        callback: async (_args, name) => {
            if (!name) return extension_settings.sd.style;
            const option = document.querySelector(`#sd_style [value="${name}"]`);
            if (!(option instanceof HTMLOptionElement)) throw new Error('Style option not found.');
            option.selected = true;
            onStyleSelect();
            return extension_settings.sd.style;
        },
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-comfy-workflow',
        callback: changeComfyWorkflow,
        aliases: ['icw'],
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({ description: 'workflow name', typeList: [ARGUMENT_TYPE.STRING], isRequired: true, enumProvider: getSelectEnumProvider('sd_comfy_workflow', false) }),
        ],
        helpString: 'Change the ComfyUI workflow.',
    }));

    // ─── Load settings template and bind all event handlers ──────────
    // Manual template loading (renderExtensionTemplateAsync doesn't work reliably for third-party)
    const settingsResponse = await fetch('/scripts/extensions/third-party/Extension-ImageGenModular/settings.html');
    let settingsHtml = await settingsResponse.text();

    // Replace {{placeholder}} values with defaults (same as what renderExtensionTemplateAsync does)
    for (const [key, value] of Object.entries(defaultSettings)) {
        settingsHtml = settingsHtml.replaceAll(`{{${key}}}`, value);
    }

    // Create the extension settings drawer
    $('#extensions_settings2').append(`
        <div class="extension_container" id="sd_modular_container">
            <div class="inline-drawer">
                <div class="inline-drawer-toggle inline-drawer-header">
                    <b>Image Generation (Modular)</b>
                    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
                </div>
                <div class="inline-drawer-content">
                    ${settingsHtml}
                </div>
            </div>
        </div>
    `);

    $('#sd_modular_container').append(settingsHtml);

    $('#sd_container').append(settingsHtml);

    // Bind all settings event handlers
    $('#sd_source').on('change', settingsHandlers.onSourceChange);
    $('#sd_scale').on('input', settingsHandlers.onScaleInput);
    $('#sd_steps').on('input', settingsHandlers.onStepsInput);
    $('#sd_model').on('change', settingsHandlers.onModelChange);
    $('#sd_vae').on('change', settingsHandlers.onVaeChange);
    $('#sd_sampler').on('change', settingsHandlers.onSamplerChange);
    $('#sd_resolution').on('change', settingsHandlers.onResolutionChange);
    $('#sd_scheduler').on('change', settingsHandlers.onSchedulerChange);
    $('#sd_prompt_prefix').on('input', settingsHandlers.onPromptPrefixInput);
    $('#sd_negative_prompt').on('input', settingsHandlers.onNegativePromptInput);
    $('#sd_width').on('input', settingsHandlers.onWidthInput);
    $('#sd_height').on('input', settingsHandlers.onHeightInput);
    $('#sd_horde_nsfw').on('input', settingsHandlers.onHordeNsfwInput);
    $('#sd_horde_karras').on('input', settingsHandlers.onHordeKarrasInput);
    $('#sd_horde_sanitize').on('input', settingsHandlers.onHordeSanitizeInput);
    $('#sd_restore_faces').on('input', settingsHandlers.onRestoreFacesInput);
    $('#sd_enable_hr').on('input', settingsHandlers.onHighResFixInput);
    $('#sd_adetailer_face').on('change', settingsHandlers.onADetailerFaceChange);
    $('#sd_refine_mode').on('input', settingsHandlers.onRefineModeInput);
    $('#sd_character_prompt').on('input', settingsHandlers.onCharacterPromptInput);
    $('#sd_character_negative_prompt').on('input', settingsHandlers.onCharacterNegativePromptInput);
    $('#sd_auto_validate').on('click', validateAutoUrl);
    $('#sd_auto_url').on('input', settingsHandlers.onAutoUrlInput);
    $('#sd_auto_auth').on('input', settingsHandlers.onAutoAuthInput);
    $('#sd_sdcpp_validate').on('click', validateSdcppUrl);
    $('#sd_sdcpp_url').on('input', settingsHandlers.onSdcppUrlInput);
    $('#sd_drawthings_validate').on('click', validateDrawthingsUrl);
    $('#sd_drawthings_url').on('input', settingsHandlers.onDrawthingsUrlInput);
    $('#sd_drawthings_auth').on('input', settingsHandlers.onDrawthingsAuthInput);
    $('#sd_vlad_validate').on('click', validateVladUrl);
    $('#sd_vlad_url').on('input', settingsHandlers.onVladUrlInput);
    $('#sd_vlad_auth').on('input', settingsHandlers.onVladAuthInput);
    $('#sd_hr_upscaler').on('change', settingsHandlers.onHrUpscalerChange);
    $('#sd_hr_scale').on('input', settingsHandlers.onHrScaleInput);
    $('#sd_denoising_strength').on('input', settingsHandlers.onDenoisingStrengthInput);
    $('#sd_hr_second_pass_steps').on('input', settingsHandlers.onHrSecondPassStepsInput);
    $('#sd_novel_anlas_guard').on('input', settingsHandlers.onNovelAnlasGuardInput);
    $('#sd_novel_view_anlas').on('click', settingsHandlers.onViewAnlasClick);
    $('#sd_novel_sm').on('input', settingsHandlers.onNovelSmInput);
    $('#sd_novel_sm_dyn').on('input', settingsHandlers.onNovelSmDynInput);
    $('#sd_novel_decrisper').on('input', settingsHandlers.onNovelDecrisperInput);
    $('#sd_novel_variety_boost').on('input', settingsHandlers.onNovelVarietyBoostInput);
    $('#sd_pollinations_enhance').on('input', settingsHandlers.onPollinationsEnhanceInput);
    $('#sd_comfy_type').on('change', settingsHandlers.onComfyTypeChange);
    $('#sd_comfy_validate').on('click', validateComfyUrl);
    $('#sd_comfy_runpod_validate').on('click', validateComfyRunPodUrl);
    $('#sd_comfy_url').on('input', settingsHandlers.onComfyUrlInput);
    $('#sd_comfy_runpod_url').on('input', settingsHandlers.onComfyRunPodUrlInput);
    $('#sd_comfy_workflow').on('change', settingsHandlers.onComfyWorkflowChange);
    $('#sd_comfy_open_workflow_editor').on('click', onComfyOpenWorkflowEditorClick);
    $('#sd_comfy_new_workflow').on('click', onComfyNewWorkflowClick);
    $('#sd_comfy_rename_workflow').on('click', onComfyRenameWorkflowClick);
    $('#sd_comfy_delete_workflow').on('click', onComfyDeleteWorkflowClick);
    $('#sd_style').on('change', onStyleSelect);
    $('#sd_save_style').on('click', onSaveStyleClick);
    $('#sd_rename_style').on('click', onRenameStyleClick);
    $('#sd_delete_style').on('click', onDeleteStyleClick);
    $('#sd_character_prompt_block').hide();
    $('#sd_interactive_mode').on('input', settingsHandlers.onInteractiveModeInput);
    $('#sd_openai_style').on('change', settingsHandlers.onOpenAiStyleSelect);
    $('#sd_openai_quality').on('change', settingsHandlers.onOpenAiQualitySelect);
    $('#sd_openai_duration').on('input', settingsHandlers.onOpenAiDurationSelect);
    $('#sd_multimodal_captioning').on('input', settingsHandlers.onMultimodalCaptioningInput);
    $('#sd_snap').on('input', settingsHandlers.onSnapInput);
    $('#sd_minimal_prompt_processing').on('input', settingsHandlers.onMinimalPromptProcessing);
    $('#sd_clip_skip').on('input', settingsHandlers.onClipSkipInput);
    $('#sd_seed').on('input', settingsHandlers.onSeedInput);
    $('#sd_character_prompt_share').on('input', settingsHandlers.onCharacterPromptShareInput);
    $('#sd_free_extend').on('input', settingsHandlers.onFreeExtendInput);
    $('#sd_wand_visible').on('input', settingsHandlers.onWandVisibleInput);
    $('#sd_command_visible').on('input', settingsHandlers.onCommandVisibleInput);
    $('#sd_interactive_visible').on('input', settingsHandlers.onInteractiveVisibleInput);
    $('#sd_tool_visible').on('input', settingsHandlers.onToolVisibleInput);
    $('#sd_swap_dimensions').on('click', settingsHandlers.onSwapDimensionsClick);
    $('#sd_stability_style_preset').on('change', settingsHandlers.onStabilityStylePresetChange);
    $('#sd_huggingface_model_id').on('input', settingsHandlers.onHFModelInput);
    $('#sd_function_tool').on('input', settingsHandlers.onFunctionToolInput);
    $('#sd_bfl_upsampling').on('input', settingsHandlers.onBflUpsamplingInput);
    $('#sd_google_api').on('input', function () {
        extension_settings.sd.google_api = String($(this).val());
        saveSettingsDebounced();
    });
    $('#sd_google_enhance').on('input', function () {
        extension_settings.sd.google_enhance = $(this).prop('checked');
        saveSettingsDebounced();
    });
    $('#sd_google_duration').on('input', function () {
        extension_settings.sd.google_duration = Number($(this).val());
        saveSettingsDebounced();
    });
    $('#sd_models_refresh').on('click', async () => { await loadModels(); });
    $('#sd_electronhub_quality').on('change', function () {
        extension_settings.sd.electronhub_quality = String($(this).val());
        saveSettingsDebounced();
    });
    $('#sd_openai_quality_gpt').on('input', function () {
        extension_settings.sd.openai_quality_gpt = String($(this).val());
        saveSettingsDebounced();
    });

    if (!CSS.supports('field-sizing', 'content')) {
        $('.sd_settings .inline-drawer-toggle').on('click', function () {
            initScrollHeight($('#sd_prompt_prefix'));
            initScrollHeight($('#sd_negative_prompt'));
            initScrollHeight($('#sd_character_prompt'));
            initScrollHeight($('#sd_character_negative_prompt'));
        });
    }

    // Resolution options dropdown
    for (const [key, value] of Object.entries(resolutionOptions)) {
        const option = document.createElement('option');
        option.value = key;
        option.text = value.name;
        $('#sd_resolution').append(option);
    }

    // ─── Event listeners ─────────────────────────────────────────────
    eventSource.on(event_types.EXTRAS_CONNECTED, async () => {
        if (extension_settings.sd.source === sources.extras) {
            await loadSettingOptions();
        }
    });

    eventSource.on(event_types.CHAT_CHANGED, settingsHandlers.onChatChanged);
    eventSource.on(event_types.IMAGE_SWIPED, onImageSwiped);

    [event_types.SECRET_WRITTEN, event_types.SECRET_DELETED, event_types.SECRET_ROTATED].forEach(event => {
        eventSource.on(event, async (key) => {
            const keySourceMap = {
                [sources.bfl]: SECRET_KEYS.BFL,
                [sources.falai]: SECRET_KEYS.FALAI,
                [sources.stability]: SECRET_KEYS.STABILITY,
                [sources.aimlapi]: SECRET_KEYS.AIMLAPI,
                [sources.comfy]: SECRET_KEYS.COMFY_RUNPOD,
                [sources.pollinations]: SECRET_KEYS.POLLINATIONS,
                [sources.workersai]: SECRET_KEYS.WORKERS_AI,
            };
            const shouldReloadOptions = Object.entries(keySourceMap).some(([k, v]) => k === extension_settings.sd.source && v === key);
            if (shouldReloadOptions) await loadSettingOptions();
        });
    });

    // ─── Load settings & finalize ────────────────────────────────────
    await loadSettings();
    // Initialize the prompt LLM connection settings panel
    initConnectionSettings();
    $('body').addClass('sd');

    // ─── Register macros ─────────────────────────────────────────────
    const getMacroValue = ({ isNegative }) => {
        if (selected_group || this_chid === undefined) return '';
        const key = getCharaFilename(this_chid);
        let characterPrompt = key ? (extension_settings.sd.character_prompts[key] || '') : '';
        let negativePrompt = key ? (extension_settings.sd.character_negative_prompts[key] || '') : '';
        const context = getContext();
        const sharedPromptData = context?.characters[this_chid]?.data?.extensions?.sd_character_prompt;
        if (typeof sharedPromptData?.positive === 'string' && !characterPrompt && sharedPromptData.positive) {
            characterPrompt = sharedPromptData.positive || '';
        }
        if (typeof sharedPromptData?.negative === 'string' && !negativePrompt && sharedPromptData.negative) {
            negativePrompt = sharedPromptData.negative || '';
        }
        return isNegative ? negativePrompt : characterPrompt;
    };

    if (power_user.experimental_macro_engine) {
        macros.register('charPrefix', { category: MacroCategory.PROMPTS, description: t`Character's positive Image Generation prompt prefix`, handler: () => getMacroValue({ isNegative: false }) });
        macros.register('charNegativePrefix', { category: MacroCategory.PROMPTS, description: t`Character's negative Image Generation prompt prefix`, handler: () => getMacroValue({ isNegative: true }) });
    } else {
        MacrosParser.registerMacro('charPrefix', () => getMacroValue({ isNegative: false }), t`Character's positive Image Generation prompt prefix`);
        MacrosParser.registerMacro('charNegativePrefix', () => getMacroValue({ isNegative: true }), t`Character's negative Image Generation prompt prefix`);
    }

    console.log('[ImageGen] Modular init complete.');
}