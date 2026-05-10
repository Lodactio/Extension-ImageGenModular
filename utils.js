import {
    sources,
    resolutionOptions,
} from './constants.js';
import { VIDEO_EXTENSIONS } from '../../../constants.js';
import {
    formatCharacterAvatar,
        getCharacterAvatar,
        getUserAvatar,
        user_avatar,
} from '../../../../script.js';
import { clamp } from '../../../utils.js';

/**
 * Combines two prompt prefixes into one with a comma.
 * @param {string} str1 Base string
 * @param {string} str2 Secondary string
 * @param {string} macro If set and found in str1, replaces macro with str2 instead of appending
 * @returns {string}
 */
export function combinePrefixes(str1, str2, macro = '') {
    const process = (s) => s.trim().replace(/^,|,$/g, '').trim();

    if (!str2) {
        return str1;
    }

    str1 = process(str1);
    str2 = process(str2);

    const result = macro && str1.includes(macro)
    ? str1.replace(macro, str2)
    : `${str1}, ${str2},`;
    return process(result);
}

/**
 * Get the request body for SD WebUI / SD.Next / DrawThings sources.
 */
export function getSdRequestBody() {
    switch (extension_settings.sd.source) {
        case sources.vlad:
            return { url: extension_settings.sd.vlad_url, auth: extension_settings.sd.vlad_auth };
        case sources.auto:
            return { url: extension_settings.sd.auto_url, auth: extension_settings.sd.auto_auth };
        case sources.drawthings:
            return { url: extension_settings.sd.drawthings_url, auth: extension_settings.sd.drawthings_auth };
        default:
            throw new Error('Invalid SD source.');
    }
}

/**
 * Get the character avatar URL (handles groups).
 */
export function getCharacterAvatarUrl() {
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

/**
 * Get the user avatar URL.
 */
export function getUserAvatarUrl() {
    return getUserAvatar(user_avatar);
}

/**
 * Check if a format string indicates a video file.
 * @param {string} format
 * @returns {boolean}
 */
export const isVideo = (format) => VIDEO_EXTENSIONS.includes(String(format || '').trim().toLowerCase());

/**
 * Find closest known resolution option for current width/height.
 */
export function getClosestKnownResolution() {
    let resolutionId = null;
    let minTotalDiff = Infinity;

    const targetAspect = extension_settings.sd.width / extension_settings.sd.height;
    const targetResolution = extension_settings.sd.width * extension_settings.sd.height;

    const diffs = Object.entries(resolutionOptions).map(([id, resolution]) => {
        const aspectDiff = Math.abs((resolution.width / resolution.height) - targetAspect) / targetAspect;
        const resolutionDiff = Math.abs(resolution.width * resolution.height - targetResolution) / targetResolution;
        return { id, totalDiff: aspectDiff + resolutionDiff };
    });

    for (const { id, totalDiff } of diffs) {
        if (totalDiff < minTotalDiff) {
            minTotalDiff = totalDiff;
            resolutionId = id;
        }
    }

    return resolutionId;
}

/**
 * Ensure the selected option exists in a dropdown.
 * @param {string} setting Setting key in extension_settings.sd
 * @param {string} selector CSS selector for the <select> element
 */
export function ensureSelectionExists(setting, selector) {
    const selectElement = document.querySelector(selector);
    if (!selectElement) return;
    const options = Array.from(selectElement.options);
    const value = extension_settings.sd[setting];
    if (selectElement.selectedOptions.length && !options.some(option => option.value === value)) {
        extension_settings.sd[setting] = selectElement.selectedOptions[0].value;
    }
}

/**
 * Get closest aspect ratio for API sources that require it.
 * @param {number} width
 * @param {number} height
 * @param {'stability'|'google'|'zai'|'xai'} source
 * @returns {string}
 */
export function getClosestAspectRatio(width, height, source) {
    function getAspectRatios() {
        switch (source) {
            case 'stability':
                return {
                    '16:9': 16 / 9, '1:1': 1, '21:9': 21 / 9,
                    '2:3': 2 / 3, '3:2': 3 / 2, '4:5': 4 / 5,
                    '5:4': 5 / 4, '9:16': 9 / 16, '9:21': 9 / 21,
                };
            case 'google':
                return { '1:1': 1, '16:9': 16 / 9, '9:16': 9 / 16, '4:3': 4 / 3, '3:4': 3 / 4 };
            case 'zai':
                return { '1:1': 1, '16:9': 16 / 9, '9:16': 9 / 16 };
            case 'xai':
                return {
                    '1:1': 1, '3:4': 3 / 4, '4:3': 4 / 3,
                    '9:16': 9 / 16, '16:9': 16 / 9, '2:3': 2 / 3,
                    '3:2': 3 / 2, '9:19.5': 9 / 19.5, '19.5:9': 19.5 / 9,
                    '9:20': 9 / 20, '20:9': 20 / 9, '1:2': 1 / 2, '2:1': 2 / 1,
                };
            default:
                console.warn(`Unknown source "${source}" for aspect ratio calculation.`);
                return null;
        }
    }

    const aspectRatios = getAspectRatios() || { '1:1': 1 };
    const aspectRatio = width / height;

    let closestAspectRatio = Object.keys(aspectRatios)[0];
    let minDiff = Math.abs(aspectRatio - aspectRatios[closestAspectRatio]);

    for (const key in aspectRatios) {
        const diff = Math.abs(aspectRatio - aspectRatios[key]);
        if (diff < minDiff) {
            minDiff = diff;
            closestAspectRatio = key;
        }
    }

    return closestAspectRatio;
}

/**
 * Get closest size for Electron Hub.
 * @param {number} width
 * @param {number} height
 * @param {string[]} sizes
 * @returns {Promise<string|null>}
 */
export async function getClosestSize(width, height, sizes = []) {
    const sizesData = [];

    if (Array.isArray(sizes) && sizes.length > 0) {
        sizesData.push(...sizes);
    } else if (extension_settings.sd.source === sources.electronhub) {
        const response = await fetch('/api/sd/electronhub/sizes', {
            method: 'POST',
            headers: getRequestHeaders(),
                                     body: JSON.stringify({ model: extension_settings.sd.model }),
        });
        if (!response.ok) {
            const text = await response.text();
            throw new Error(text);
        }
        const result = await response.json();
        sizesData.push(...result.sizes);
    } else {
        return null;
    }

    const targetWidth = Number(width);
    const targetHeight = Number(height);
    if (isNaN(targetWidth) || isNaN(targetHeight)) return null;

    const targetAspect = targetWidth / targetHeight;
    const targetResolution = targetWidth * targetHeight;

    const closestSize = sizesData.reduce((closest, size) => {
        if (!size || typeof size !== 'string') return closest;
        const sizeParts = size.split('x');
        if (sizeParts.length !== 2) return closest;

        const sizeWidth = Number(sizeParts[0]);
        const sizeHeight = Number(sizeParts[1]);
        if (isNaN(sizeWidth) || isNaN(sizeHeight)) return closest;

        const aspectDiff = Math.abs((sizeWidth / sizeHeight) - targetAspect) / targetAspect;
        const resolutionDiff = Math.abs(sizeWidth * sizeHeight - targetResolution) / targetResolution;
        const diff = aspectDiff + resolutionDiff;

        return diff < closest.diff ? { size, diff } : closest;
    }, { size: null, diff: Infinity });

    return closestSize.size;
}

/**
 * Show or hide model-specific controls based on selected model.
 * @param {string} modelId
 */
export function switchModelSpecificControls(modelId) {
    const modelControls = $('.sd_settings [data-sd-model]');
    modelControls.hide();

    if (!modelId) return;

    modelControls.each(function () {
        const models = String($(this).attr('data-sd-model') || '').split(',').map(m => m.trim());
        $(this).toggle(models.some(m => modelId.includes(m)));
    });
}

/**
 * Ensure Electron Hub quality select is populated based on selected model.
 * @param {any[]} models
 */
export function ensureElectronHubQualitySelect(models) {
    try {
        const modelId = String(extension_settings.sd.model || '');
        if (!modelId) return;

        const model = Array.isArray(models) ? models.find(m => String(m?.id) === modelId) : undefined;
        const qualities = Array.isArray(model?.qualities) ? model.qualities : undefined;

        const $qualityRow = $('#sd_electronhub_quality_row');
        const $select = $('#sd_electronhub_quality');

        $qualityRow.toggle(!!qualities && qualities.length > 0);
        $select.empty();

        if (!qualities || qualities.length === 0) {
            extension_settings.sd.electronhub_quality = undefined;
            saveSettingsDebounced();
            return;
        }

        for (const q of qualities) {
            const opt = document.createElement('option');
            opt.value = String(q);
            opt.textContent = String(q);
            opt.selected = String(q) === String(extension_settings.sd.electronhub_quality || '');
            $select.append(opt);
        }

        if (!$select.val()) {
            const first = String(qualities[0]);
            extension_settings.sd.electronhub_quality = first;
            $select.val(first);
            saveSettingsDebounced();
        }
    } catch (e) {
        console.error(e);
    }
}