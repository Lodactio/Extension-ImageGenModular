/**
 * Image Generation Extension — Prompt Builder
 * Handles LLM prompt generation and processing.
 *
 * KEY CHANGE: generatePrompt() now routes through connectionutil.js
 * instead of the main ST connection, allowing isolated system prompts
 * and connection settings.
 */

import { sendSummarizerRequest } from './connectionutil.js';
import { generationMode, promptTemplates } from './constants.js';

// ─── Re-imports from ST core (filled by index.js at init) ───────────
// These get set by the orchestrator so we don't have circular deps.
let _stContext = {};
export function setSTContext(ctx) { _stContext = ctx; }

/**
 * Extension-level connection settings for the prompt generation LLM.
 * Configured in the extension settings UI.
 * @type {object}
 */
let _connectionSettings = { connectionSource: 'default' };
export function setConnectionSettings(settings) { _connectionSettings = settings; }

/**
 * Custom system prompt for image prompt generation.
 * When set, overrides the default tag-generator prompt.
 * @type {string|null}
 */
let _customSystemPrompt = null;
export function setCustomSystemPrompt(prompt) { _customSystemPrompt = prompt; }

const DEFAULT_IMAGE_SYSTEM_PROMPT = [
    'You are an image prompt generator.',
    'Given a description or conversation context, output ONLY a detailed comma-separated list of visual descriptive tags.',
    'Do not write prose, sentences, or dialogue.',
    'Do not include non-visual qualities (personality, feelings, smells, sounds).',
    'Focus on: subject, appearance, clothing, pose, expression, setting, lighting, composition, art style.',
].join(' ');

// ─── Extracted Functions ─────────────────────────────────────────────

/**
 * Generates a prompt for image generation.
 * @param {number} generationType The type of image generation to perform.
 * @param {string} message A message text to use for the image generation.
 * @param {string} trigger A trigger string to use for the image generation.
 * @param {string} quietPrompt A quiet prompt to use for the image generation.
 * @param {function} combineNegatives A function that combines the negative prompt with other prompts.
 * @returns {Promise<string>} - A promise that resolves when the prompt generation completes.
 */
async function getPrompt(generationType, message, trigger, quietPrompt, combineNegatives) {
    let prompt;
    console.log('getPrompt: Generation mode', generationType, 'triggered with', trigger);
    switch (generationType) {
        case generationMode.RAW_LAST:
            prompt = message || getRawLastMessage();
            break;
        case generationMode.FREE:
            prompt = generateFreeModePrompt(trigger.trim(), combineNegatives);
            break;
        case generationMode.FACE_MULTIMODAL:
        case generationMode.CHARACTER_MULTIMODAL:
        case generationMode.USER_MULTIMODAL:
            prompt = await generateMultimodalPrompt(generationType, quietPrompt);
            break;
        default:
            prompt = await generatePrompt(quietPrompt);
            break;
    }

    if (generationType === generationMode.FREE_EXTENDED) {
        prompt = generateFreeModePrompt(prompt.trim(), combineNegatives);
    }

    if (generationType !== generationMode.FREE) {
        prompt = await refinePrompt(prompt);
    }

    return prompt;
}

/**
 * Generates a prompt using the main LLM API.
 * @param {string} quietPrompt - The prompt to use for the image generation.
 * @returns {Promise<string>} - A promise that resolves when the prompt generation completes.
 */
async function generatePrompt(quietPrompt) {
    const toast = toastr.info('Generating image prompt with an LLM...', 'Image Generation');
    const reply = await generateQuietPrompt({ quietPrompt });
    const processedReply = processReply(reply);
    toastr.clear(toast);

    if (!processedReply) {
        toastr.error('Prompt generation produced no text. Make sure you\'re using a valid instruct template and try again', 'Image Generation');
        throw new Error('Prompt generation failed.');
    }

    return processedReply;
}

/**
 * Generates a prompt using multimodal captioning.
 * @param {number} generationType - The type of image generation to perform.
 * @param {string} quietPrompt - The prompt to use for the image generation.
 */
async function generateMultimodalPrompt(generationType, quietPrompt) {
    let avatarUrl;

    if (generationType === generationMode.USER_MULTIMODAL) {
        avatarUrl = getUserAvatarUrl();
    }

    if (generationType === generationMode.CHARACTER_MULTIMODAL || generationType === generationMode.FACE_MULTIMODAL) {
        avatarUrl = getCharacterAvatarUrl();
    }

    try {
        const toast = toastr.info('Generating multimodal caption...', 'Image Generation');
        const response = await fetch(avatarUrl);

        if (!response.ok) {
            throw new Error('Could not fetch avatar image.');
        }

        const avatarBlob = await response.blob();
        const avatarBase64 = await getBase64Async(avatarBlob);

        const caption = await getMultimodalCaption(avatarBase64, quietPrompt);
        toastr.clear(toast);

        if (!caption) {
            throw new Error('No caption returned from the API.');
        }

        return caption;
    } catch (error) {
        console.error(error);
        toastr.error('Multimodal captioning failed. Please try again.', 'Image Generation');
        throw new Error('Multimodal captioning failed.');
    }
}

/**
 * Generates a free prompt with a character-specific prompt prefix support.
 * @param {string} trigger - The prompt to use for the image generation.
 * @param {function} combineNegatives - A function that combines the negative prompt with other prompts.
 * @returns {string}
 */
function generateFreeModePrompt(trigger, combineNegatives) {
    return trigger
        .replace(/^char(\s|,)|{{charPrefix}}/gi, (_, suffix) => {
            const getLastCharacterKey = () => {
                if (typeof this_chid !== 'undefined') {
                    return getCharaFilename(this_chid);
                }
                const context = getContext();
                for (let i = context.chat.length - 1; i >= 0; i--) {
                    const message = context.chat[i];
                    if (!message.is_user && !message.is_system && typeof message.original_avatar === 'string') {
                        return message.original_avatar.replace(/\.[^/.]+$/, '');
                    }
                }
                return '';
            };

            const key = getLastCharacterKey();
            const value = (extension_settings.sd.character_prompts[key] || '').trim();
            const negativeValue = (extension_settings.sd.character_negative_prompts[key] || '').trim();
            typeof combineNegatives === 'function' && negativeValue ? combineNegatives(negativeValue) : void 0;
            return value ? combinePrefixes(value, (suffix || '')) : '';
        });
}

function getQuietPrompt(mode, trigger) {
    if (mode === generationMode.FREE) {
        return trigger;
    }

    return stringFormat(extension_settings.sd.prompts[mode], trigger);
}

/**
 * Sanitizes generated prompt for image generation.
 * @param {string} str String to process
 * @returns {string} Processed reply
 */
function processReply(str) {
    if (!str) {
        return '';
    }

    if (extension_settings.sd.minimal_prompt_processing) {
        // Minimal prompt processing
        // JSON and similar should be preserved
        str = str.normalize('NFD');
        str = str.replace(/\s+/g, ' '); // Collapse multiple whitespaces into one
        str = str.trim();
        return str;
    }

    str = str.replaceAll('"', '');
    str = str.replaceAll('“', '');
    str = str.replaceAll('\n', ', ');
    str = str.normalize('NFD');

    // Strip out non-alphanumeric characters barring model syntax exceptions
    str = str.replace(/[^a-zA-Z0-9.,:_(){}<>[\]/\-'|#]+/g, ' ');

    str = str.replace(/\s+/g, ' '); // Collapse multiple whitespaces into one
    str = str.trim();

    str = str
        .split(',') // list split by commas
        .map(x => x.trim()) // trim each entry
        .filter(x => x) // remove empty entries
        .join(', '); // join it back with proper spacing

    return str;
}

function getRawLastMessage() {
    const getLastUsableMessage = () => {
        for (const message of context.chat.slice().reverse()) {
            if (message.is_system) {
                continue;
            }

            return {
                mes: message.mes,
                original_avatar: message.original_avatar,
            };
        }

        toastr.warning('No usable messages found.', 'Image Generation');
        throw new Error('No usable messages found.');
    };

    const context = getContext();
    const lastMessage = getLastUsableMessage();
    const character = context.groupId
        ? context.characters.find(c => c.avatar === lastMessage.original_avatar)
        : context.characters[context.characterId];

    if (!character) {
        console.debug('Character not found, using raw message.');
        return processReply(lastMessage.mes);
    }

    return `((${processReply(lastMessage.mes)})), (${processReply(character.scenario)}:0.7), (${processReply(character.description)}:0.5)`;
}

/**
 * Ensure that the selected option exists in the dropdown.
 * @param {string} setting Setting key
 * @param {string} selector Dropdown selector
 * @returns {void}
 */
function ensureSelectionExists(setting, selector) {
    /** @type {HTMLSelectElement} */
    const selectElement = document.querySelector(selector);
    if (!selectElement) {
        return;
    }
    const options = Array.from(selectElement.options);
    const value = extension_settings.sd[setting];
    if (selectElement.selectedOptions.length && !options.some(option => option.value === value)) {
        extension_settings.sd[setting] = selectElement.selectedOptions[0].value;
    }
}

/**
 * Updates the generation status indicator based on active generation count.
 * Shows/hides various UI indicators to inform user of background image generation.
 */
function updateGenerationIndicator() {
    if (activeGenerations > 0) {
        const countText = activeGenerations > 1 ? ` (${activeGenerations})` : '';
        const toastText = `<i class="fa-solid fa-spinner fa-spin"></i> ${t`Generating an image`}${countText}...`;

        // Show persistent toast if not already showing
        if (!generationToast) {
            generationToast = toastr.info(
                toastText,
                'Image Generation',
                {
                    timeOut: 0,
                    extendedTimeOut: 0,
                    tapToDismiss: true,
                    escapeHtml: false,
                    onHidden: () => {
                        generationToast = null;
                    },
                },
            );
        } else if (activeGenerations > 1) {
            // Update count in existing toast
            const toastMessage = $(generationToast).find('.toast-message');
            if (toastMessage.length) {
                toastMessage.html(toastText);
            }
        }
    } else {
        // Hide toast when done
        if (generationToast) {
            toastr.clear(generationToast);
            generationToast = null;
        }
    }
}

/**
 * Increments the active generation counter and updates indicators.
 */
function startGenerationTracking() {
    activeGenerations++;
    updateGenerationIndicator();
}

/**
 * Decrements the active generation counter and updates indicators.
 */
function endGenerationTracking() {
    activeGenerations = Math.max(0, activeGenerations - 1);
    updateGenerationIndicator();
}

/**
 * Generates an image based on the given trigger word.
 * @param {string} initiator The initiator of the image generation
 * @param {Record<string, object>} args Command arguments
 * @param {string} trigger Subject trigger word
 * @param {string} [message] Chat message
 * @param {function} [callback] Callback function
 * @returns {Promise<string|undefined>} Image path
 * @throws {Error} If the prompt or image generation fails
 */
async function generatePicture(initiator, args, trigger, message, callback) {
    if (!trigger || trigger.trim().length === 0) {
        console.log('Trigger word empty, aborting');
        return;
    }

    if (!isValidState()) {
        toastr.warning('Image generation is not available. Check your settings and try again.');
        return;
    }

    ensureSelectionExists('sampler', '#sd_sampler');
    ensureSelectionExists('model', '#sd_model');

    trigger = trigger.trim();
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
        callback = async function (prompt, imagePath, generationType, _negativePromptPrefix, _initiator, prefixedPrompt, format) {
            const imgUrl = `url("${encodeURI(imagePath)}")`;
            await eventSource.emit(event_types.FORCE_SET_BACKGROUND, { url: imgUrl, path: imagePath });

            if (typeof callbackOriginal === 'function') {
                await callbackOriginal(prompt, imagePath, generationType, negativePromptPrefix, initiator, prefixedPrompt, format);
            } else {
                await sendMessage(prompt, imagePath, generationType, negativePromptPrefix, initiator, prefixedPrompt, format);
            }
        };
    }

    if (isTrueBoolean(args?.quiet)) {
        callback = () => { };
    }

    if (isFalseBoolean(args?.gallery)) {
        characterName = '';
    }

    const dimensions = setTypeSpecificDimensions(generationType);
    const abortController = new AbortController();
    const stopButton = document.getElementById('sd_stop_gen');
    let negativePromptPrefix = args?.negative || '';
    let imagePath = '';

    const stopListener = () => abortController.abort('Aborted by user');

    try {
        const combineNegatives = (prefix) => { negativePromptPrefix = combinePrefixes(negativePromptPrefix, prefix); };

        // generate the text prompt for the image
        let prompt = await getPrompt(generationType, message, trigger, quietPrompt, combineNegatives);
        console.log('Processed image prompt:', prompt);

        // Extension hook for prompt processing
        const eventData = { prompt, generationType, message, trigger };
        await eventSource.emit(event_types.SD_PROMPT_PROCESSING, eventData);
        prompt = eventData.prompt; // Allow extensions to modify the prompt

        // Track this generation for status indicator
        startGenerationTracking();
        // Show stop button after prompt is ready (prompt generation uses separate abort mechanism)
        $(stopButton).show();
        eventSource.once(CUSTOM_STOP_EVENT, stopListener);

        if (typeof args?._abortController?.addEventListener === 'function') {
            args._abortController.addEventListener('abort', stopListener);
        }

        // generate the image
        imagePath = await sendGenerationRequest(generationType, prompt, negativePromptPrefix, characterName, callback, initiator, abortController.signal);
    } catch (err) {
        // Check if this was an intentional abort by user
        if (abortController.signal.aborted) {
            console.log('SD: Image generation aborted by user');
            toastr.info('Image generation stopped.', 'Image Generation');
            return;
        }

        console.trace(err);
        // errors here are most likely due to text generation failure
        // sendGenerationRequest mostly deals with its own errors
        const reason = err.error?.message || err.message || 'Unknown error';
        const errorText = 'SD prompt text generation failed. ' + reason;
        toastr.error(errorText, 'Image Generation');
        throw new Error(errorText);
    } finally {
        $(stopButton).hide();
        restoreOriginalDimensions(dimensions);
        eventSource.removeListener(CUSTOM_STOP_EVENT, stopListener);
        endGenerationTracking();
    }

    return imagePath;
}

/**
 * Adjusts image generation dimensions based on the generation type and/or previous media attachment.
 * @param {number} generationType The type of image generation to perform, used to determine dimension adjustments
 * @param {MediaAttachment} [mediaAttachment] Media attachment to base dimension adjustments on
 * @returns {{height: number, width: number}} Previous dimensions before modification
 */
function setTypeSpecificDimensions(generationType, mediaAttachment = null) {
    const prevSDHeight = extension_settings.sd.height;
    const prevSDWidth = extension_settings.sd.width;
    const aspectRatio = extension_settings.sd.width / extension_settings.sd.height;

    // 1. If there's a media attachment, match its previous dimensions
    // 2. Face images are always portrait (pun intended) - increase height if needed
    // 3. Background images are always landscape - increase width if needed
    if (Number.isInteger(mediaAttachment?.width) && Number.isInteger(mediaAttachment?.height)) {
        extension_settings.sd.width = mediaAttachment.width;
        extension_settings.sd.height = mediaAttachment.height;
    } else if ((generationType === generationMode.FACE || generationType === generationMode.FACE_MULTIMODAL) && aspectRatio >= 1) {
        // Round to nearest multiple of 64
        extension_settings.sd.height = Math.round(extension_settings.sd.width * 1.5 / 64) * 64;
    } else if (generationType === generationMode.BACKGROUND && aspectRatio <= 1) {
        // Round to nearest multiple of 64
        extension_settings.sd.width = Math.round(extension_settings.sd.height * 1.8 / 64) * 64;
    }

    if (extension_settings.sd.snap) {
        // Force to use roughly the same pixel count as before rescaling
        const prevPixelCount = prevSDHeight * prevSDWidth;
        const newPixelCount = extension_settings.sd.height * extension_settings.sd.width;

        if (prevPixelCount !== newPixelCount) {
            const ratio = Math.sqrt(prevPixelCount / newPixelCount);
            extension_settings.sd.height = Math.round(extension_settings.sd.height * ratio / 64) * 64;
            extension_settings.sd.width = Math.round(extension_settings.sd.width * ratio / 64) * 64;
            console.log(`Pixel counts after rescaling: ${prevPixelCount} -> ${newPixelCount} (ratio: ${ratio})`);

            const resolution = resolutionOptions[getClosestKnownResolution()];
            if (resolution) {
                extension_settings.sd.height = resolution.height;
                extension_settings.sd.width = resolution.width;
                console.log('Snap to resolution', JSON.stringify(resolution));
            } else {
                console.warn('Snap to resolution failed, using custom dimensions');
            }
        }
    }

    return { height: prevSDHeight, width: prevSDWidth };
}

function getRawLastMessage() {
    const getLastUsableMessage = () => {
        for (const message of context.chat.slice().reverse()) {
            if (message.is_system) {
                continue;
            }

            return {
                mes: message.mes,
                original_avatar: message.original_avatar,
            };
        }

        toastr.warning('No usable messages found.', 'Image Generation');
        throw new Error('No usable messages found.');
    };

    const context = getContext();
    const lastMessage = getLastUsableMessage();
    const character = context.groupId
        ? context.characters.find(c => c.avatar === lastMessage.original_avatar)
        : context.characters[context.characterId];

    if (!character) {
        console.debug('Character not found, using raw message.');
        return processReply(lastMessage.mes);
    }

    return `((${processReply(lastMessage.mes)})), (${processReply(character.scenario)}:0.7), (${processReply(character.description)}:0.5)`;
}

function getGenerationType(prompt) {
    let mode = generationMode.FREE;

    for (const [key, values] of Object.entries(triggerWords)) {
        for (const value of values) {
            if (value.toLowerCase() === prompt.toLowerCase().trim()) {
                mode = Number(key);
                break;
            }
        }
    }

    if (extension_settings.sd.multimodal_captioning && multimodalMap[mode] !== undefined) {
        mode = multimodalMap[mode];
    }

    if (mode === generationMode.FREE && extension_settings.sd.free_extend) {
        mode = generationMode.FREE_EXTENDED;
    }

    return mode;
}

/**
 * Modifies prompt based on user inputs.
 * @param {string} prompt Prompt to refine
 * @param {object} [args] Additional arguments for refinement
 * @param {string} [args.negative] Negative prompt to prefill
 * @param {string} [args.resolution] Saved resolution to offer as a checkbox option
 * @returns {Promise<string>} Refined prompt
 */
async function refinePrompt(prompt, args = null) {
    if (extension_settings.sd.refine_mode) {
        /** @type {import('../../popup.js').CustomPopupInput[]} */
        const customInputs = [];

        if (args?.negative) {
            customInputs.push({
                id: 'sd_refine_negative',
                label: t`Negative prompt (optional)`,
                type: 'textarea',
                rows: 4,
                defaultState: String(args.negative || ''),
            });
        }

        if (args?.resolution) {
            customInputs.push({
                id: 'sd_use_saved_resolution',
                label: t`Use saved resolution (${args.resolution})`,
                type: 'checkbox',
                defaultState: true,
            });
        }

        const refinedPrompt = await Popup.show.input(
            t`Review and edit the prompt:`,
            t`Press "Cancel" to abort the image generation.`,
            prompt.trim(),
            {
                rows: 8,
                okButton: t`Continue`,
                cancelButton: t`Cancel`,
                customInputs,
                onClose: (popup) => {
                    if (!popup.result || !(popup.inputResults instanceof Map) || !args) {
                        return;
                    }

                    const negativeInput = popup.inputResults.get('sd_refine_negative');
                    const useSavedResolution = popup.inputResults.get('sd_use_saved_resolution');

                    if (negativeInput) {
                        args.negative = negativeInput.toString().trim();
                    }
                    if (!useSavedResolution) {
                        args.resolution = null;
                    }
                },
            });

        if (refinedPrompt) {
            return String(refinedPrompt);
        } else {
            throw new Error('Generation aborted by user.');
        }
    }

    return prompt;
}

function getCharacterAvatarUrl() {
    const context = getContext();

    if (context.groupId) {
        const groupMembers = context.groups.find(x => x.id === context.groupId)?.members;
        const lastMessageAvatar = context.chat?.filter(x => !x.is_system && !x.is_user)?.slice(-1)[0]?.original_avatar;
        const randomMemberAvatar = Array.isArray(groupMembers) ? groupMembers[Math.floor(Math.random() * groupMembers.length)] : null;
        const avatarToUse = lastMessageAvatar || randomMemberAvatar;
        return formatCharacterAvatar(avatarToUse);
    } else {
        return getCharacterAvatar(context.characterId);
    }
}

function getUserAvatarUrl() {
    return getUserAvatar(user_avatar);
}

/**
 * Combines two prompt prefixes into one.
 * @param {string} str1 Base string
 * @param {string} str2 Secondary string
 * @param {string} macro Macro to replace with the secondary string
 * @returns {string} Combined string with a comma between them
 */
function combinePrefixes(str1, str2, macro = '') {
    // Remove leading/trailing white spaces and commas from the strings
    const process = (s) => s.trim().replace(/^,|,$/g, '').trim();

    if (!str2) {
        return str1;
    }

    str1 = process(str1);
    str2 = process(str2);

    // Combine the strings with a comma between them)
    const result = macro && str1.includes(macro) ? str1.replace(macro, str2) : `${str1}, ${str2},`;
    return process(result);
}

function getCharacterPrefix() {
    if (this_chid === undefined || selected_group) {
        return '';
    }

    const key = getCharaFilename(this_chid);

    if (key) {
        return extension_settings.sd.character_prompts[key] || '';
    }

    return '';
}

function getCharacterNegativePrefix() {
    if (this_chid === undefined || selected_group) {
        return '';
    }

    const key = getCharaFilename(this_chid);

    if (key) {
        return extension_settings.sd.character_negative_prompts[key] || '';
    }

    return '';
}

// ─── NEW: Isolated Prompt Generation ─────────────────────────────────

/**
 * Generates a prompt using an ISOLATED LLM connection (not the main RP connection).
 * This is the key improvement — no preset contamination, custom system prompt.
 *
 * Falls back to the original generatePrompt() if connectionSource is 'default'.
 *
 * @param {string} quietPrompt - The prompt to use for the image generation.
 * @returns {Promise<string>} - Generated and processed prompt text.
 */
export async function generatePromptIsolated(quietPrompt) {
    if (_connectionSettings.connectionSource === 'default') {
        // Use original behavior for backward compatibility
        return await generatePrompt(quietPrompt);
    }

    const systemPrompt = _customSystemPrompt || DEFAULT_IMAGE_SYSTEM_PROMPT;

    console.log('[ImageGen][PromptBuilder] Generating prompt via isolated connection:', _connectionSettings.connectionSource);

    const toast = toastr.info('Generating image prompt...', 'Image Generation');

    try {
        const reply = await sendSummarizerRequest(_connectionSettings, systemPrompt, quietPrompt);
        const processedReply = processReply(reply);
        toastr.clear(toast);

        if (!processedReply) {
            toastr.error('Isolated prompt generation produced no text.', 'Image Generation');
            throw new Error('Isolated prompt generation failed.');
        }

        return processedReply;
    } catch (error) {
        toastr.clear(toast);
        throw error;
    }
}
