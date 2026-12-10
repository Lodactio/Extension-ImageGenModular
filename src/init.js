// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import {
    eventSource,
    event_types,
    saveSettingsDebounced,
    this_chid,
} from '../../../../../script.js';
import { extension_settings, getContext, renderExtensionTemplateAsync } from '../../../../extensions.js';
import { selected_group } from '../../../../group-chats.js';
import { t } from '../../../../i18n.js';
import { MacroCategory, macros } from '../../../../macros/macro-system.js';
import { SECRET_KEYS } from '../../../../secrets.js';
import { SlashCommand } from '../../../../slash-commands/SlashCommand.js';
import { ARGUMENT_TYPE, SlashCommandArgument, SlashCommandNamedArgument } from '../../../../slash-commands/SlashCommandArgument.js';
import { commonEnumProviders } from '../../../../slash-commands/SlashCommandCommonEnumsProvider.js';
import { SlashCommandEnumValue } from '../../../../slash-commands/SlashCommandEnumValue.js';
import { SlashCommandParser } from '../../../../slash-commands/SlashCommandParser.js';
import { getCharaFilename, initScrollHeight, isTrueBoolean } from '../../../../utils.js';
import { MacrosParser } from '/scripts/macros.js';
import { power_user } from '/scripts/power-user.js';
import {
    onCharacterNegativePromptInput,
    onCharacterPromptInput,
    onCharacterPromptShareInput,
    onChatChanged,
} from './character-prompts.js';
import { applyCommandArguments } from './commands.js';
import {
    initiators,
    resolutionOptions,
    sources,
    triggerWords,
} from './constants.js';
import { EXTENSION_TEMPLATE_PATH, SETTINGS_KEY } from './fork/namespace.js';
import { generatePicture, onImageSwiped } from './generation.js';
import { loadModels, loadSettingOptions } from './loaders.js';
import { defaultSettings } from './settings/defaults.js';
import {
    onADetailerFaceChange,
    onClipSkipInput,
    onCommandVisibleInput,
    onDenoisingStrengthInput,
    onFreeExtendInput,
    onFunctionToolInput,
    onHeightInput,
    onHighResFixInput,
    onHrScaleInput,
    onHrSecondPassStepsInput,
    onHrUpscalerChange,
    onInteractiveModeInput,
    onInteractiveVisibleInput,
    onMinimalPromptProcessing,
    onModelChange,
    onMultimodalCaptioningInput,
    onNegativePromptInput,
    onPromptPrefixInput,
    onRefineModeInput,
    onResolutionChange,
    onRestoreFacesInput,
    onSamplerChange,
    onScaleInput,
    onSchedulerChange,
    onSeedInput,
    onSnapInput,
    onSourceChange,
    onStepsInput,
    onSwapDimensionsClick,
    onToolVisibleInput,
    onVaeChange,
    onWandVisibleInput,
    onWidthInput,
} from './settings/handlers.js';
import { loadSettings } from './settings/settings.js';
import { onAutoAuthInput, onAutoUrlInput, validateAutoUrl } from './sources/auto.js';
import { onBflUpsamplingInput } from './sources/bfl.js';
import {
    changeComfyWorkflow,
    onComfyDeleteWorkflowClick,
    onComfyNewWorkflowClick,
    onComfyOpenWorkflowEditorClick,
    onComfyRenameWorkflowClick,
    onComfyRunPodUrlInput,
    onComfyTypeChange,
    onComfyUrlInput,
    onComfyWorkflowChange,
    validateComfyRunPodUrl,
    validateComfyUrl,
} from './sources/comfy.js';
import { onDrawthingsAuthInput, onDrawthingsUrlInput, validateDrawthingsUrl } from './sources/drawthings.js';
import { onHordeKarrasInput, onHordeNsfwInput, onHordeSanitizeInput } from './sources/horde.js';
import { onHFModelInput } from './sources/huggingface.js';
import {
    onNovelAnlasGuardInput,
    onNovelDecrisperInput,
    onNovelSmDynInput,
    onNovelSmInput,
    onNovelVarietyBoostInput,
    onViewAnlasClick,
} from './sources/novel.js';
import { onOpenAiDurationSelect, onOpenAiQualitySelect, onOpenAiStyleSelect } from './sources/openai.js';
import { onPollinationsEnhanceInput } from './sources/pollinations.js';
import { onSdcppUrlInput, validateSdcppUrl } from './sources/sdcpp.js';
import { onStabilityStylePresetChange } from './sources/stability.js';
import { onVladAuthInput, onVladUrlInput, validateVladUrl } from './sources/vlad.js';
import {
    onDeleteStyleClick,
    onRenameStyleClick,
    onSaveStyleClick,
    onStyleSelect,
} from './styles.js';
import { addSDGenButtons } from './ui.js';

export async function init() {
    await addSDGenButtons();

    const getSelectEnumProvider = (id, text) => () => Array.from(document.querySelectorAll(`#${id} > [value]`)).map(x => new SlashCommandEnumValue(x.getAttribute('value'), text ? x.textContent : null));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine',
        returns: 'URL of the generated image, or an empty string if the generation failed',
        callback: async (args, trigger) => {
            const currentSettings = applyCommandArguments(args);

            try {
                const url = await generatePicture(initiators.command, args, String(trigger));

                // Save override width/height into a message result
                if (!isTrueBoolean(args?.quiet?.toString()) && Object.hasOwn(args, 'width') && Object.hasOwn(args, 'height')) {
                    const context = getContext();
                    const message = context.chat.at(-1);
                    if (Array.isArray(message?.extra?.media) && message.extra.media.length > 0) {
                        const mediaAttachment = message.extra.media.findLast(m => m.url === url);
                        if (mediaAttachment) {
                            mediaAttachment.width = extension_settings[SETTINGS_KEY].width;
                            mediaAttachment.height = extension_settings[SETTINGS_KEY].height;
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
                    Object.assign(extension_settings[SETTINGS_KEY], currentSettings);
                    saveSettingsDebounced();
                }
            }
        },
        aliases: ['sd', 'img', 'image'],
        namedArgumentList: [
            new SlashCommandNamedArgument(
                'quiet', 'whether to post the generated image to chat', [ARGUMENT_TYPE.BOOLEAN], false, false, 'false',
            ),
            new SlashCommandNamedArgument(
                'gallery', 'whether to save the generated image to the character gallery', [ARGUMENT_TYPE.BOOLEAN], false, false, 'true',
            ),
            SlashCommandNamedArgument.fromProps({
                name: 'negative',
                description: 'negative prompt prefix',
                typeList: [ARGUMENT_TYPE.STRING],
                isRequired: false,
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'extend',
                description: 'auto-extend free mode prompts with the LLM',
                typeList: [ARGUMENT_TYPE.BOOLEAN],
                enumProvider: commonEnumProviders.boolean('trueFalse'),
                isRequired: false,
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'edit',
                description: 'edit the prompt before generation',
                typeList: [ARGUMENT_TYPE.BOOLEAN],
                enumProvider: commonEnumProviders.boolean('trueFalse'),
                isRequired: false,
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'multimodal',
                description: 'use multimodal captioning (for portraits only)',
                typeList: [ARGUMENT_TYPE.BOOLEAN],
                enumProvider: commonEnumProviders.boolean('trueFalse'),
                isRequired: false,
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'snap',
                description: 'snap auto-adjusted dimensions to the nearest known resolution (portraits and backgrounds only)',
                typeList: [ARGUMENT_TYPE.BOOLEAN],
                enumProvider: commonEnumProviders.boolean('trueFalse'),
                isRequired: false,
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'processing',
                description: 'level of response prompt processing returned by the LLM',
                typeList: [ARGUMENT_TYPE.STRING],
                enumList: [
                    new SlashCommandEnumValue('standard', 'Standard prompt processing'),
                    new SlashCommandEnumValue('minimal', 'Minimal prompt processing'),
                ],
                isRequired: false,
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'seed',
                description: 'random seed',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'width',
                description: 'image width',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'height',
                description: 'image height',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'steps',
                description: 'number of steps',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'cfg',
                description: 'CFG scale',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'skip',
                description: 'CLIP skip layers',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'model',
                description: 'model override',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.STRING],
                acceptsMultiple: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_model', true),
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'sampler',
                description: 'sampler override',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.STRING],
                acceptsMultiple: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_sampler', false),
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'scheduler',
                description: 'scheduler override',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.STRING],
                acceptsMultiple: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_scheduler', false),
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'vae',
                description: 'VAE name override',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.STRING],
                acceptsMultiple: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_vae', false),
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'upscaler',
                description: 'upscaler override',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.STRING],
                acceptsMultiple: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_hr_upscaler', false),
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'hires',
                description: 'enable high-res fix',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.BOOLEAN],
                acceptsMultiple: false,
                enumProvider: commonEnumProviders.boolean('trueFalse'),
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'scale',
                description: 'upscale amount',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'denoise',
                description: 'denoising strength',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: '2ndpass',
                description: 'second pass steps',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.NUMBER],
                acceptsMultiple: false,
            }),
            SlashCommandNamedArgument.fromProps({
                name: 'faces',
                description: 'restore faces',
                isRequired: false,
                typeList: [ARGUMENT_TYPE.BOOLEAN],
                acceptsMultiple: false,
                enumProvider: commonEnumProviders.boolean('trueFalse'),
            }),
        ],
        unnamedArgumentList: [
            new SlashCommandArgument(
                'argument', [ARGUMENT_TYPE.STRING], false, false, null, Object.values(triggerWords).flat(),
            ),
        ],
        helpString: `
            <div>
                Requests to generate an image and posts it to chat (unless <code>quiet=true</code> argument is specified). The image is saved to the character gallery by default; use <code>gallery=false</code> to save to the root of the user images directory.
            </div>
            <div>
                Supported arguments: <code>${Object.values(triggerWords).flat().join(', ')}</code>.
            </div>
            <div>
                Anything else would trigger a "free mode" to make generate whatever you prompted. Example: <code>/imagine apple tree</code> would generate a picture of an apple tree. Returns a link to the generated image.
            </div>
        `,
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-source',
        aliases: ['sd-source', 'img-source'],
        returns: 'a name of the current generation source',
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({
                description: 'source name',
                typeList: [ARGUMENT_TYPE.STRING],
                isRequired: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_source', true),
            }),
        ],
        helpString: 'If an argument is provided, change the source of the image generation, e.g. <code>/imagine-source comfy</code>. Returns the current source.',
        callback: async (_args, name) => {
            if (!name) {
                return extension_settings[SETTINGS_KEY].source;
            }
            const isKnownSource = Object.keys(sources).includes(String(name));
            if (!isKnownSource) {
                throw new Error('The value provided is not a valid image generation source.');
            }
            const option = document.querySelector(`#igm_source [value="${name}"]`);
            if (!(option instanceof HTMLOptionElement)) {
                throw new Error('Could not find the source option in the dropdown.');
            }
            option.selected = true;
            await onSourceChange();
            return extension_settings[SETTINGS_KEY].source;
        },
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-style',
        aliases: ['sd-style', 'img-style'],
        returns: 'a name of the current style',
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({
                description: 'style name',
                typeList: [ARGUMENT_TYPE.STRING],
                isRequired: false,
                forceEnum: true,
                enumProvider: getSelectEnumProvider('igm_style', false),
            }),
        ],
        helpString: 'If an argument is provided, change the style of the image generation, e.g. <code>/imagine-style MyStyle</code>. Returns the current style.',
        callback: async (_args, name) => {
            if (!name) {
                return extension_settings[SETTINGS_KEY].style;
            }
            const option = document.querySelector(`#igm_style [value="${name}"]`);
            if (!(option instanceof HTMLOptionElement)) {
                throw new Error('Could not find the style option in the dropdown.');
            }
            option.selected = true;
            onStyleSelect();
            return extension_settings[SETTINGS_KEY].style;
        },
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-comfy-workflow',
        callback: changeComfyWorkflow,
        aliases: ['icw'],
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({
                description: 'workflow name',
                typeList: [ARGUMENT_TYPE.STRING],
                isRequired: true,
                enumProvider: getSelectEnumProvider('igm_comfy_workflow', false),
            }),
        ],
        helpString: '(workflowName) - change the workflow to be used for image generation with ComfyUI, e.g. <pre><code>/imagine-comfy-workflow MyWorkflow</code></pre>',
    }));


    const template = await renderExtensionTemplateAsync(EXTENSION_TEMPLATE_PATH, 'settings', defaultSettings);
    $('#sd_container').append(template);
    $('#igm_source').on('change', onSourceChange);
    $('#igm_scale').on('input', onScaleInput);
    $('#igm_steps').on('input', onStepsInput);
    $('#igm_model').on('change', onModelChange);
    $('#igm_vae').on('change', onVaeChange);
    $('#igm_sampler').on('change', onSamplerChange);
    $('#igm_resolution').on('change', onResolutionChange);
    $('#igm_scheduler').on('change', onSchedulerChange);
    $('#igm_prompt_prefix').on('input', onPromptPrefixInput);
    $('#igm_negative_prompt').on('input', onNegativePromptInput);
    $('#igm_width').on('input', onWidthInput);
    $('#igm_height').on('input', onHeightInput);
    $('#igm_horde_nsfw').on('input', onHordeNsfwInput);
    $('#igm_horde_karras').on('input', onHordeKarrasInput);
    $('#igm_horde_sanitize').on('input', onHordeSanitizeInput);
    $('#igm_restore_faces').on('input', onRestoreFacesInput);
    $('#igm_enable_hr').on('input', onHighResFixInput);
    $('#igm_adetailer_face').on('change', onADetailerFaceChange);
    $('#igm_refine_mode').on('input', onRefineModeInput);
    $('#igm_character_prompt').on('input', onCharacterPromptInput);
    $('#igm_character_negative_prompt').on('input', onCharacterNegativePromptInput);
    $('#igm_auto_validate').on('click', validateAutoUrl);
    $('#igm_auto_url').on('input', onAutoUrlInput);
    $('#igm_auto_auth').on('input', onAutoAuthInput);
    $('#igm_sdcpp_validate').on('click', validateSdcppUrl);
    $('#igm_sdcpp_url').on('input', onSdcppUrlInput);
    $('#igm_drawthings_validate').on('click', validateDrawthingsUrl);
    $('#igm_drawthings_url').on('input', onDrawthingsUrlInput);
    $('#igm_drawthings_auth').on('input', onDrawthingsAuthInput);
    $('#igm_vlad_validate').on('click', validateVladUrl);
    $('#igm_vlad_url').on('input', onVladUrlInput);
    $('#igm_vlad_auth').on('input', onVladAuthInput);
    $('#igm_hr_upscaler').on('change', onHrUpscalerChange);
    $('#igm_hr_scale').on('input', onHrScaleInput);
    $('#igm_denoising_strength').on('input', onDenoisingStrengthInput);
    $('#igm_hr_second_pass_steps').on('input', onHrSecondPassStepsInput);
    $('#igm_novel_anlas_guard').on('input', onNovelAnlasGuardInput);
    $('#igm_novel_view_anlas').on('click', onViewAnlasClick);
    $('#igm_novel_sm').on('input', onNovelSmInput);
    $('#igm_novel_sm_dyn').on('input', onNovelSmDynInput);
    $('#igm_novel_decrisper').on('input', onNovelDecrisperInput);
    $('#igm_novel_variety_boost').on('input', onNovelVarietyBoostInput);
    $('#igm_pollinations_enhance').on('input', onPollinationsEnhanceInput);
    $('#igm_comfy_type').on('change', onComfyTypeChange);
    $('#igm_comfy_validate').on('click', validateComfyUrl);
    $('#igm_comfy_runpod_validate').on('click', validateComfyRunPodUrl);
    $('#igm_comfy_url').on('input', onComfyUrlInput);
    $('#igm_comfy_runpod_url').on('input', onComfyRunPodUrlInput);
    $('#igm_comfy_workflow').on('change', onComfyWorkflowChange);
    $('#igm_comfy_open_workflow_editor').on('click', onComfyOpenWorkflowEditorClick);
    $('#igm_comfy_new_workflow').on('click', onComfyNewWorkflowClick);
    $('#igm_comfy_rename_workflow').on('click', onComfyRenameWorkflowClick);
    $('#igm_comfy_delete_workflow').on('click', onComfyDeleteWorkflowClick);
    $('#igm_style').on('change', onStyleSelect);
    $('#igm_save_style').on('click', onSaveStyleClick);
    $('#igm_rename_style').on('click', onRenameStyleClick);
    $('#igm_delete_style').on('click', onDeleteStyleClick);
    $('#igm_character_prompt_block').hide();
    $('#igm_interactive_mode').on('input', onInteractiveModeInput);
    $('#igm_openai_style').on('change', onOpenAiStyleSelect);
    $('#igm_openai_quality').on('change', onOpenAiQualitySelect);
    $('#igm_openai_duration').on('input', onOpenAiDurationSelect);
    $('#igm_multimodal_captioning').on('input', onMultimodalCaptioningInput);
    $('#igm_snap').on('input', onSnapInput);
    $('#igm_minimal_prompt_processing').on('input', onMinimalPromptProcessing);
    $('#igm_clip_skip').on('input', onClipSkipInput);
    $('#igm_seed').on('input', onSeedInput);
    $('#igm_character_prompt_share').on('input', onCharacterPromptShareInput);
    $('#igm_free_extend').on('input', onFreeExtendInput);
    $('#igm_wand_visible').on('input', onWandVisibleInput);
    $('#igm_command_visible').on('input', onCommandVisibleInput);
    $('#igm_interactive_visible').on('input', onInteractiveVisibleInput);
    $('#igm_tool_visible').on('input', onToolVisibleInput);
    $('#igm_swap_dimensions').on('click', onSwapDimensionsClick);
    $('#igm_stability_style_preset').on('change', onStabilityStylePresetChange);
    $('#igm_huggingface_model_id').on('input', onHFModelInput);
    $('#igm_function_tool').on('input', onFunctionToolInput);
    $('#igm_bfl_upsampling').on('input', onBflUpsamplingInput);

    $('#igm_google_api').on('input', function () {
        extension_settings[SETTINGS_KEY].google_api = String($(this).val());
        saveSettingsDebounced();
    });
    $('#igm_google_enhance').on('input', function () {
        extension_settings[SETTINGS_KEY].google_enhance = $(this).prop('checked');
        saveSettingsDebounced();
    });
    $('#igm_google_duration').on('input', function () {
        extension_settings[SETTINGS_KEY].google_duration = Number($(this).val());
        saveSettingsDebounced();
    });
    $('#igm_models_refresh').on('click', async () => {
        await loadModels();
    });
    $('#igm_electronhub_quality').on('change', function () {
        extension_settings[SETTINGS_KEY].electronhub_quality = String($(this).val());
        saveSettingsDebounced();
    });
    $('#igm_openai_quality_gpt').on('input', function () {
        extension_settings[SETTINGS_KEY].openai_quality_gpt = String($(this).val());
        saveSettingsDebounced();
    });

    if (!CSS.supports('field-sizing', 'content')) {
        $('.igm_settings .inline-drawer-toggle').on('click', function () {
            initScrollHeight($('#igm_prompt_prefix'));
            initScrollHeight($('#igm_negative_prompt'));
            initScrollHeight($('#igm_character_prompt'));
            initScrollHeight($('#igm_character_negative_prompt'));
        });
    }

    for (const [key, value] of Object.entries(resolutionOptions)) {
        const option = document.createElement('option');
        option.value = key;
        option.text = value.name;
        $('#igm_resolution').append(option);
    }

    eventSource.on(event_types.EXTRAS_CONNECTED, async () => {
        if (extension_settings[SETTINGS_KEY].source === sources.extras) {
            await loadSettingOptions();
        }
    });

    eventSource.on(event_types.CHAT_CHANGED, onChatChanged);
    eventSource.on(event_types.IMAGE_SWIPED, onImageSwiped);

    [event_types.SECRET_WRITTEN, event_types.SECRET_DELETED, event_types.SECRET_ROTATED].forEach(event => {
        eventSource.on(event, async (/** @type {string} */ key) => {
            const keySourceMap = {
                [sources.bfl]: SECRET_KEYS.BFL,
                [sources.falai]: SECRET_KEYS.FALAI,
                [sources.stability]: SECRET_KEYS.STABILITY,
                [sources.aimlapi]: SECRET_KEYS.AIMLAPI,
                [sources.comfy]: SECRET_KEYS.COMFY_RUNPOD,
                [sources.pollinations]: SECRET_KEYS.POLLINATIONS,
                [sources.workersai]: SECRET_KEYS.WORKERS_AI,
            };
            const shouldReloadOptions = Object.entries(keySourceMap).some(([k, v]) => k === extension_settings[SETTINGS_KEY].source && v === key);
            if (!shouldReloadOptions) {
                return;
            }
            await loadSettingOptions();
        });
    });

    await loadSettings();
    $('body').addClass('sd');

    const getMacroValue = ({ isNegative }) => {
        if (selected_group || this_chid === undefined) {
            return '';
        }

        const key = getCharaFilename(this_chid);
        let characterPrompt = key ? (extension_settings[SETTINGS_KEY].character_prompts[key] || '') : '';
        let negativePrompt = key ? (extension_settings[SETTINGS_KEY].character_negative_prompts[key] || '') : '';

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
        macros.register('charPrefix', {
            category: MacroCategory.PROMPTS,
            description: t`Character's positive Image Generation prompt prefix`,
            handler: () => getMacroValue({ isNegative: false }),
        });
        macros.register('charNegativePrefix', {
            category: MacroCategory.PROMPTS,
            description: t`Character's negative Image Generation prompt prefix`,
            handler: () => getMacroValue({ isNegative: true }),
        });
    } else {
        MacrosParser.registerMacro('charPrefix',
            () => getMacroValue({ isNegative: false }),
            t`Character's positive Image Generation prompt prefix`,
        );
        MacrosParser.registerMacro('charNegativePrefix',
            () => getMacroValue({ isNegative: true }),
            t`Character's negative Image Generation prompt prefix`,
        );
    }
}
