import {
    getCharaFilename,
} from '../../../utils.js';
import {
    saveSettingsDebounced,
} from '../../../../script.js';
import {
    writeExtensionField,
} from '../../../extensions.js';
import {
    selected_group,
} from '../../../group-chats.js';
import {
    resetScrollHeight,
} from '../../../utils.js';
import {
    this_chid,
} from '../../../../script.js';

export function getCharacterPrefix() {
    if (this_chid === undefined || selected_group) return '';
    const key = getCharaFilename(this_chid);
    return key ? (extension_settings.sd.character_prompts[key] || '') : '';
}

export function getCharacterNegativePrefix() {
    if (this_chid === undefined || selected_group) return '';
    const key = getCharaFilename(this_chid);
    return key ? (extension_settings.sd.character_negative_prompts[key] || '') : '';
}

export async function onCharacterPromptInput() {
    const key = getCharaFilename(this_chid);
    extension_settings.sd.character_prompts[key] = $('#sd_character_prompt').val();
    saveSettingsDebounced();
    writePromptFieldsDebounced(this_chid);
    if (CSS.supports('field-sizing', 'content')) return;
    await resetScrollHeight($(this));
}

export async function onCharacterNegativePromptInput() {
    const key = getCharaFilename(this_chid);
    extension_settings.sd.character_negative_prompts[key] = $('#sd_character_negative_prompt').val();
    saveSettingsDebounced();
    writePromptFieldsDebounced(this_chid);
    if (CSS.supports('field-sizing', 'content')) return;
    await resetScrollHeight($(this));
}

export async function onCharacterPromptShareInput() {
    if (this_chid === undefined || selected_group) return;
    const shouldShare = !!$('#sd_character_prompt_share').prop('checked');
    if (shouldShare) {
        await writePromptFields(this_chid);
    } else {
        await writeExtensionField(this_chid, 'sd_character_prompt', null);
    }
}

export async function writePromptFields(characterId) {
    const key = getCharaFilename(characterId);
    const promptPrefix = key ? (extension_settings.sd.character_prompts[key] || '') : '';
    const negativePromptPrefix = key ? (extension_settings.sd.character_negative_prompts[key] || '') : '';
    const promptObject = {
        positive: promptPrefix,
        negative: negativePromptPrefix,
    };
    await writeExtensionField(characterId, 'sd_character_prompt', promptObject);
}

/**
 * Get the macro value for charPrefix / charNegativePrefix.
 */
export function getCharacterMacroValue({ isNegative }) {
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
}