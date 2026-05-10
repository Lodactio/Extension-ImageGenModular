import {
    sources,
    comfyTypes,
    initiators,
    generationMode,
    CUSTOM_STOP_EVENT,
} from './constants.js';
import {
    substituteParams,
    substituteParamsExtended,
    saveSettingsDebounced,
    systemUserName,
    this_chid,
    getCurrentChatId,
    getRequestHeaders,
    saveBase64AsFile,
    eventSource,
    event_types,
    appendMediaToMessage,
    modules,
    secret_state,
} from '../../../../script.js';
import { getMessageTimeStamp, humanizedDateTime } from '../../../RossAscends-mods.js';
import { extension_settings } from '../../../extensions.js';
import { selected_group } from '../../../group-chats.js';
import { isFalseBoolean } from '../../../utils.js';
import { SECRET_KEYS } from '../../../secrets.js';
import { Popup } from '../../../popup.js';
import {
    MEDIA_DISPLAY, MEDIA_SOURCE, MEDIA_TYPE, SCROLL_BEHAVIOR,
    SWIPE_DIRECTION, IMAGE_OVERSWIPE, debounce_timeout,
} from '../../../constants.js';
import { t } from '../../../i18n.js';
import {
    getPrompt,
    refinePrompt,
} from './prompt.js';
import { getCharacterPrefix, getCharacterNegativePrefix } from './character-prompts.js';
import { combinePrefixes, isVideo, ensureSelectionExists } from './utils.js';
import { loadSettingOptions, updateAutoRemoteModel, updateExtrasRemoteModel } from './loaders.js';
import {
    generateExtrasImage, generateHordeImage, generateAutoImage,
    generateSdcppImage, generateNovelImage, generateOpenAiImage,
    generateAimlapiImage, generateComfyImage, generateComfyRunPodImage,
    generateTogetherAIImage, generatePollinationsImage, generateStabilityImage,
    generateHuggingFaceImage, generateChutesImage, generateElectronHubImage,
    generateNanoGPTImage, generateBflImage, generateFalaiImage,
    generateXAIImage, generateGoogleImage, generateZaiImage,
    generateOpenRouterImage, generateDrawthingsImage,
} from './generators.js';
import { startGenerationTracking, endGenerationTracking } from './tracking.js';
import { setTypeSpecificDimensions, restoreOriginalDimensions } from './dimensions.js';

export function isValidState() {
    switch (extension_settings.sd.source) {
        case sources.extras: return modules.includes('sd');
        case sources.horde: return true;
        case sources.auto: return !!extension_settings.sd.auto_url;
        case sources.sdcpp: return !!extension_settings.sd.sdcpp_url;
        case sources.drawthings: return !!extension_settings.sd.drawthings_url;
        case sources.vlad: return !!extension_settings.sd.vlad_url;
        case sources.novel: return secret_state[SECRET_KEYS.NOVEL];
        case sources.openai: return secret_state[SECRET_KEYS.OPENAI];
        case sources.aimlapi: return secret_state[SECRET_KEYS.AIMLAPI];
        case sources.comfy:
            if (extension_settings.sd.comfy_type === comfyTypes.runpod_serverless)
                return !!extension_settings.sd.comfy_runpod_url && secret_state[SECRET_KEYS.COMFY_RUNPOD];
        return !!extension_settings.sd.comfy_url;
        case sources.togetherai: return secret_state[SECRET_KEYS.TOGETHERAI];
        case sources.pollinations: return secret_state[SECRET_KEYS.POLLINATIONS];
        case sources.stability: return secret_state[SECRET_KEYS.STABILITY];
        case sources.huggingface: return secret_state[SECRET_KEYS.HUGGINGFACE];
        case sources.chutes: return secret_state[SECRET_KEYS.CHUTES];
        case sources.electronhub: return secret_state[SECRET_KEYS.ELECTRONHUB];
        case sources.nanogpt: return secret_state[SECRET_KEYS.NANOGPT];
        case sources.bfl: return secret_state[SECRET_KEYS.BFL];
        case sources.falai: return secret_state[SECRET_KEYS.FALAI];
        case sources.xai: return secret_state[SECRET_KEYS.XAI];
        case sources.google: return secret_state[SECRET_KEYS.MAKERSUITE] || secret_state[SECRET_KEYS.VERTEXAI] || secret_state[SECRET_KEYS.VERTEXAI_SERVICE_ACCOUNT];
        case sources.zai: return secret_state[SECRET_KEYS.ZAI];
        case sources.openrouter: return secret_state[SECRET_KEYS.OPENROUTER];
        default: return false;
    }
}

/**
 * Generates an image based on the given trigger word.
 */
export async function generatePicture(initiator, args, trigger, message, callback) {
    if (!trigger || trigger.trim().length === 0) return;
    if (!isValidState()) { toastr.warning('Image generation is not available. Check your settings and try again.'); return; }

    ensureSelectionExists('sampler', '#sd_sampler');
    ensureSelectionExists('model', '#sd_model');

    trigger = trigger.trim();
    const { getGenerationType, getQuietPrompt } = await import('./prompt.js');
    const generationType = getGenerationType(trigger);
    const generationTypeKey = Object.keys(generationMode).find(key => generationMode[key] === generationType);
    console.log(`Image generation mode ${generationTypeKey} triggered with "${trigger}"`);

    const quietPrompt = getQuietPrompt(generationType, trigger);
    const context = getContext();

    let characterName = context.groupId
    ? context.groups[Object.keys(context.groups).filter(x => context.groups[x].id === context.groupId)[0]]?.id?.toString()
    : context.characters[context.characterId]?.name;

    if (generationType === generationMode.BACKGROUND) {
        const callbackOriginal = callback;
        callback = async function (prompt, imagePath, genType, negPrefix, init, prefixedPrompt, format) {
            const imgUrl = `url("${encodeURI(imagePath)}")`;
            await eventSource.emit(event_types.FORCE_SET_BACKGROUND, { url: imgUrl, path: imagePath });
            if (typeof callbackOriginal === 'function') await callbackOriginal(prompt, imagePath, genType, negPrefix, init, prefixedPrompt, format);
            else await sendMessage(prompt, imagePath, genType, negPrefix, init, prefixedPrompt, format);
        };
    }

    if (isFalseBoolean(args?.quiet)) callback = () => {};
    if (isFalseBoolean(args?.gallery)) characterName = '';

    const dimensions = setTypeSpecificDimensions(generationType);
    const abortController = new AbortController();
    const stopButton = document.getElementById('sd_stop_gen');
    let negativePromptPrefix = args?.negative || '';
    let imagePath = '';

    const stopListener = () => abortController.abort('Aborted by user');

    try {
        const combineNegatives = (prefix) => { negativePromptPrefix = combinePrefixes(negativePromptPrefix, prefix); };

        let prompt = await getPrompt(generationType, message, trigger, quietPrompt, combineNegatives);
        console.log('Processed image prompt:', prompt);

        const eventData = { prompt, generationType, message, trigger };
        await eventSource.emit(event_types.SD_PROMPT_PROCESSING, eventData);
        prompt = eventData.prompt;

        startGenerationTracking();
        $(stopButton).show();
        eventSource.once(CUSTOM_STOP_EVENT, stopListener);
        if (typeof args?._abortController?.addEventListener === 'function') args._abortController.addEventListener('abort', stopListener);

        imagePath = await sendGenerationRequest(generationType, prompt, negativePromptPrefix, characterName, callback, initiator, abortController.signal);
    } catch (err) {
        if (abortController.signal.aborted) { console.log('SD: Image generation aborted by user'); toastr.info('Image generation stopped.', 'Image Generation'); return; }
        console.trace(err);
        const reason = err.error?.message || err.message || 'Unknown error';
        toastr.error('SD prompt text generation failed. ' + reason, 'Image Generation');
        throw new Error('SD prompt text generation failed. ' + reason);
    } finally {
        $(stopButton).hide();
        restoreOriginalDimensions(dimensions);
        eventSource.removeListener(CUSTOM_STOP_EVENT, stopListener);
        endGenerationTracking();
    }

    return imagePath;
}

async function sendGenerationRequest(generationType, prompt, additionalNegativePrefix, characterName, callback, initiator, signal) {
    const noCharPrefix = [generationMode.FREE, generationMode.BACKGROUND, generationMode.USER, generationMode.USER_MULTIMODAL, generationMode.FREE_EXTENDED];
    const isCharChat = this_chid !== undefined && !selected_group;
    const ignoreNoCharForSwipe = initiator === initiators.swipe && isCharChat;
    const skipCharPrefix = !ignoreNoCharForSwipe && noCharPrefix.includes(generationType);

    const prefix = skipCharPrefix
    ? extension_settings.sd.prompt_prefix
    : combinePrefixes(extension_settings.sd.prompt_prefix, getCharacterPrefix());

    const negativePrefix = skipCharPrefix
    ? extension_settings.sd.negative_prompt
    : combinePrefixes(extension_settings.sd.negative_prompt, getCharacterNegativePrefix());

    const prefixedPrompt = substituteParams(combinePrefixes(prefix, prompt, '{prompt}'));
    const negativePrompt = substituteParams(combinePrefixes(additionalNegativePrefix, negativePrefix));

    let result = { format: '', data: '' };
    const currentChatId = getCurrentChatId();

    try {
        switch (extension_settings.sd.source) {
            case sources.extras: result = await generateExtrasImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.horde: result = await generateHordeImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.vlad: result = await generateAutoImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.drawthings: result = await generateDrawthingsImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.auto: result = await generateAutoImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.sdcpp: result = await generateSdcppImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.novel: result = await generateNovelImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.openai: result = await generateOpenAiImage(prefixedPrompt, signal); break;
            case sources.aimlapi: result = await generateAimlapiImage(prefixedPrompt, signal); break;
            case sources.comfy:
                if (extension_settings.sd.comfy_type === comfyTypes.runpod_serverless) result = await generateComfyRunPodImage(prefixedPrompt, negativePrompt, signal);
                else result = await generateComfyImage(prefixedPrompt, negativePrompt, signal);
                break;
            case sources.togetherai: result = await generateTogetherAIImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.pollinations: result = await generatePollinationsImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.stability: result = await generateStabilityImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.huggingface: result = await generateHuggingFaceImage(prefixedPrompt, signal); break;
            case sources.chutes: result = await generateChutesImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.electronhub: result = await generateElectronHubImage(prefixedPrompt, signal); break;
            case sources.nanogpt: result = await generateNanoGPTImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.bfl: result = await generateBflImage(prefixedPrompt, signal); break;
            case sources.falai: result = await generateFalaiImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.xai: result = await generateXAIImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.google: result = await generateGoogleImage(prefixedPrompt, negativePrompt, signal); break;
            case sources.zai: result = await generateZaiImage(prefixedPrompt, signal); break;
            case sources.openrouter: result = await generateOpenRouterImage(prefixedPrompt, signal); break;
        }
        if (!result.data) throw new Error('Endpoint did not return image data.');
    } catch (err) {
        if (signal?.aborted) { console.log('SD: Image generation aborted by user'); toastr.info('Image generation stopped.', 'Image Generation'); return; }
        console.error('Image generation request error: ', err);
        toastr.error('Image generation failed. Please try again.' + '\n\n' + String(err), 'Image Generation');
        return;
    }

    if (currentChatId !== getCurrentChatId()) { console.warn('Chat changed, aborting SD result saving'); toastr.warning('Chat changed, generated image discarded.', 'Image Generation'); return; }

    const filename = characterName ? `${characterName}_${humanizedDateTime()}` : humanizedDateTime();
    const base64Image = await saveBase64AsFile(result.data, characterName, filename, result.format);

    callback
    ? await callback(prompt, base64Image, generationType, additionalNegativePrefix, initiator, prefixedPrompt, result.format)
    : await sendMessage(prompt, base64Image, generationType, additionalNegativePrefix, initiator, prefixedPrompt, result.format);

    return base64Image;
}

async function sendMessage(prompt, image, generationType, additionalNegativePrefix, initiator, prefixedPrompt, format) {
    const context = getContext();
    const name = context.groupId ? systemUserName : context.name2;
    const template = extension_settings.sd.prompts[generationMode.MESSAGE] || '{{prompt}}';
    const messageText = substituteParamsExtended(template, { char: name, prompt, prefixedPrompt });
    const mediaType = isVideo(format) ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE;

    const mediaAttachment = {
        url: image,
        type: mediaType,
        title: prompt,
        generation_type: generationType,
        negative: additionalNegativePrefix,
        source: MEDIA_SOURCE.GENERATED,
    };

    const message = {
        name,
        is_user: false,
        is_system: !getVisibilityByInitiator(initiator),
        send_date: getMessageTimeStamp(),
        mes: messageText,
        extra: {
            media: [mediaAttachment],
            media_display: MEDIA_DISPLAY.GALLERY,
            media_index: 0,
            inline_image: false,
        },
    };

    context.chat.push(message);
    const messageId = context.chat.length - 1;
    await eventSource.emit(event_types.MESSAGE_RECEIVED, messageId, 'extension');
    context.addOneMessage(message);
    await eventSource.emit(event_types.CHARACTER_MESSAGE_RENDERED, messageId, 'extension');
    await context.saveChat();
    setTimeout(() => context.scrollOnMediaLoad(), debounce_timeout.short);
}

function getVisibilityByInitiator(initiator) {
    switch (initiator) {
        case initiators.interactive: return !!extension_settings.sd.interactive_visible;
        case initiators.wand: return !!extension_settings.sd.wand_visible;
        case initiators.command: return !!extension_settings.sd.command_visible;
        case initiators.tool: return !!extension_settings.sd.tool_visible;
        default: return false;
    }
}

export async function generateMediaSwipe(mediaAttachment, message, onStart, onComplete, abortController = new AbortController()) {
    const stopButton = document.getElementById('sd_stop_gen');
    const stopListener = () => abortController.abort('Aborted by user');

    const generationType = mediaAttachment.generation_type ?? message?.extra?.generationType ?? generationMode.FREE;
    let dimensions = { width: extension_settings.sd.width, height: extension_settings.sd.height };

    extension_settings.sd.original_seed = extension_settings.sd.seed;
    extension_settings.sd.seed = extension_settings.sd.seed >= 0
    ? Math.round(Math.random() * (Math.pow(2, 32) - 1))
    : -1;

    const result = { url: '', type: MEDIA_TYPE.IMAGE, source: MEDIA_SOURCE.GENERATED };

    try {
        $(stopButton).show();
        eventSource.once(CUSTOM_STOP_EVENT, stopListener);

        const callback = (_a, _b, _c, _d, _e, _f, format) => {
            result.type = isVideo(format) ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE;
        };

        const savedPrompt = mediaAttachment.title ?? message.extra.title ?? '';
        const savedNegative = mediaAttachment.negative ?? message.extra.negative ?? '';
        const refineArgs = {
            negative: savedNegative,
            resolution: mediaAttachment.width && mediaAttachment.height
            ? `${mediaAttachment.width}x${mediaAttachment.height}`
            : null,
        };

        const prompt = await refinePrompt(savedPrompt, refineArgs);
        dimensions = setTypeSpecificDimensions(generationType, refineArgs.resolution ? mediaAttachment : null);

        const context = getContext();
        const characterName = context.groupId
        ? context.groups[Object.keys(context.groups).filter(x => context.groups[x].id === context.groupId)[0]]?.id?.toString()
        : context.characters[context.characterId]?.name;

        onStart();
        result.url = await sendGenerationRequest(generationType, prompt, refineArgs.negative, characterName, callback, initiators.swipe, abortController.signal);
        result.generation_type = generationType;
        result.title = prompt;
        result.negative = refineArgs.negative;
        if (refineArgs.resolution) {
            result.width = mediaAttachment.width;
            result.height = mediaAttachment.height;
        }
    } finally {
        onComplete();
        $(stopButton).hide();
        eventSource.removeListener(CUSTOM_STOP_EVENT, stopListener);
        restoreOriginalDimensions(dimensions);
        extension_settings.sd.seed = extension_settings.sd.original_seed;
        delete extension_settings.sd.original_seed;
    }

    return result.url ? result : null;
}

/** @type {WeakMap<HTMLElement, AbortController>} */
const buttonAbortControllers = new WeakMap();

export async function sdMessageButton($icon, { animate } = {}) {
    function setBusyIcon(isBusy) {
        $icon.toggleClass(classes.idle, !isBusy);
        $icon.toggleClass(classes.busy, isBusy);
        $media.toggleClass(classes.animation, isBusy);
        const trackingFunction = isBusy ? startGenerationTracking : endGenerationTracking;
        trackingFunction();
    }

    let $media = jQuery();
    const classes = { busy: 'fa-hourglass', idle: 'fa-paintbrush', animation: 'fa-fade' };
    const context = getContext();

    const abortController = (() => {
        const nativeElement = $icon.get(0);
        if (buttonAbortControllers.has(nativeElement)) return buttonAbortControllers.get(nativeElement);
        const controller = new AbortController();
        buttonAbortControllers.set(nativeElement, controller);
        return controller;
    })();

    if ($icon.hasClass(classes.busy)) { abortController.abort('Aborted by user'); return; }

    const messageElement = $icon.closest('.mes');
    const messageId = Number(messageElement.attr('mesid'));
    const message = context.chat[messageId];
    if (!message) return;

    if (!message.extra || typeof message.extra !== 'object') message.extra = {};
    if (!Array.isArray(message.extra.media)) message.extra.media = [];
    if (!message.extra.media.length && !message.extra.media_display) message.extra.media_display = MEDIA_DISPLAY.GALLERY;

    const selectedMedia = message.extra.media.length > 0
    ? (message.extra.media[message.extra.media_index] ?? message.extra.media[message.extra.media.length - 1])
    : { url: '', title: message.mes, type: MEDIA_TYPE.IMAGE, generation_type: generationMode.FREE };

    if (animate && message.extra.media.length > 0) {
        const index = message.extra.media.indexOf(selectedMedia);
        $media = messageElement.find(`.mes_media_container[data-index="${index}"]`).find('.mes_img, .mes_video');
    }

    const newMediaAttachment = await generateMediaSwipe(
        selectedMedia, message,
        () => setBusyIcon(true),
                                                        () => setBusyIcon(false),
                                                        abortController,
    );

    if (!newMediaAttachment) return;

    message.extra.inline_image = !(message.extra.media.length && !message.extra.inline_image);
    message.extra.media.push(newMediaAttachment);
    message.extra.media_index = message.extra.media.length - 1;
    appendMediaToMessage(message, messageElement, SCROLL_BEHAVIOR.KEEP);
    await context.saveChat();
}

export async function onImageSwiped({ message, element, direction }) {
    const { powerUserSettings, accountStorage } = getContext();
    if (!isValidState()) return;
    if (!message || direction !== SWIPE_DIRECTION.RIGHT || powerUserSettings.image_overswipe !== IMAGE_OVERSWIPE.GENERATE) return;

    const media = message?.extra?.media;
    if (!Array.isArray(media) || media.length === 0) return;
    if (message?.extra?.media_index !== media.length - 1) return;

    const key = 'imageSwipeNoticeShown';
    if (!accountStorage.getItem(key)) {
        await Popup.show.text(
            t`Image Generation Notice`,
            t`To disable generation on image swipes, change the "Image Swipe Behavior" setting in the User Settings panel. This message will not be shown again.`,
        );
        accountStorage.setItem(key, 'true');
    }

    await sdMessageButton(element.find('.sd_message_gen'), { animate: true });
}

export async function onModelChange() {
    const selectedModel = $('#sd_model').find(':selected');
    extension_settings.sd.model = selectedModel.val();
    saveSettingsDebounced();

    if (extension_settings.sd.model && extension_settings.sd.source === sources.electronhub) {
        const cachedModel = selectedModel.data('model');
        const { loadElectronHubModels } = await import('./loaders.js');
        const models = cachedModel ? [cachedModel] : await loadElectronHubModels();
        ensureElectronHubQualitySelect(models);
    }

    switchModelSpecificControls(extension_settings.sd.model);

    const updateRemoteModelSources = [sources.auto, sources.vlad, sources.extras];
    if (!updateRemoteModelSources.includes(extension_settings.sd.source)) return;

    toastr.info('Updating remote model...', 'Please wait');
    if (extension_settings.sd.source === sources.extras) await updateExtrasRemoteModel();
    if (extension_settings.sd.source === sources.auto || extension_settings.sd.source === sources.vlad) await updateAutoRemoteModel();
    toastr.success('Model successfully loaded!', 'Image Generation');
    await loadSettingOptions();
}