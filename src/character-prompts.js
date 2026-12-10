// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { saveSettingsDebounced, this_chid } from '../../../../../script.js';
import { debounce_timeout } from '../../../../constants.js';
import { extension_settings, getContext, writeExtensionField } from '../../../../extensions.js';
import { selected_group } from '../../../../group-chats.js';
import { debounce, getCharaFilename, resetScrollHeight } from '../../../../utils.js';
import { SETTINGS_KEY } from './fork/namespace.js';
import { adjustElementScrollHeight } from './settings/settings.js';

const writePromptFieldsDebounced = debounce(writePromptFields, debounce_timeout.relaxed);

export async function onChatChanged() {
    if (this_chid === undefined || selected_group) {
        $('#igm_character_prompt_block').hide();
        return;
    }

    $('#igm_character_prompt_block').show();

    const key = getCharaFilename(this_chid);
    let characterPrompt = key ? (extension_settings[SETTINGS_KEY].character_prompts[key] || '') : '';
    let negativePrompt = key ? (extension_settings[SETTINGS_KEY].character_negative_prompts[key] || '') : '';

    const context = getContext();
    const sharedPromptData = context?.characters[this_chid]?.data?.extensions?.sd_character_prompt;
    const hasSharedData = sharedPromptData && typeof sharedPromptData === 'object';

    if (typeof sharedPromptData?.positive === 'string' && !characterPrompt && sharedPromptData.positive) {
        characterPrompt = sharedPromptData.positive;
        extension_settings[SETTINGS_KEY].character_prompts[key] = characterPrompt;
    }
    if (typeof sharedPromptData?.negative === 'string' && !negativePrompt && sharedPromptData.negative) {
        negativePrompt = sharedPromptData.negative;
        extension_settings[SETTINGS_KEY].character_negative_prompts[key] = negativePrompt;
    }

    $('#igm_character_prompt').val(characterPrompt);
    $('#igm_character_negative_prompt').val(negativePrompt);
    $('#igm_character_prompt_share').prop('checked', hasSharedData);
    await adjustElementScrollHeight();
}

export async function onCharacterPromptInput() {
    const key = getCharaFilename(this_chid);
    extension_settings[SETTINGS_KEY].character_prompts[key] = $('#igm_character_prompt').val();
    saveSettingsDebounced();
    writePromptFieldsDebounced(this_chid);
    if (CSS.supports('field-sizing', 'content')) return;
    await resetScrollHeight($(this));
}

export async function onCharacterNegativePromptInput() {
    const key = getCharaFilename(this_chid);
    extension_settings[SETTINGS_KEY].character_negative_prompts[key] = $('#igm_character_negative_prompt').val();
    saveSettingsDebounced();
    writePromptFieldsDebounced(this_chid);
    if (CSS.supports('field-sizing', 'content')) return;
    await resetScrollHeight($(this));
}

export function getCharacterPrefix() {
    if (this_chid === undefined || selected_group) {
        return '';
    }

    const key = getCharaFilename(this_chid);

    if (key) {
        return extension_settings[SETTINGS_KEY].character_prompts[key] || '';
    }

    return '';
}

export function getCharacterNegativePrefix() {
    if (this_chid === undefined || selected_group) {
        return '';
    }

    const key = getCharaFilename(this_chid);

    if (key) {
        return extension_settings[SETTINGS_KEY].character_negative_prompts[key] || '';
    }

    return '';
}

export async function onCharacterPromptShareInput() {
    // Not a valid state to share character prompt
    if (this_chid === undefined || selected_group) {
        return;
    }

    const shouldShare = !!$('#igm_character_prompt_share').prop('checked');

    if (shouldShare) {
        await writePromptFields(this_chid);
    } else {
        await writeExtensionField(this_chid, 'sd_character_prompt', null);
    }
}

async function writePromptFields(characterId) {
    const key = getCharaFilename(characterId);
    const promptPrefix = key ? (extension_settings[SETTINGS_KEY].character_prompts[key] || '') : '';
    const negativePromptPrefix = key ? (extension_settings[SETTINGS_KEY].character_negative_prompts[key] || '') : '';
    const promptObject = {
        positive: promptPrefix,
        negative: negativePromptPrefix,
    };
    await writeExtensionField(characterId, 'sd_character_prompt', promptObject);
}
