/**
 * Image Generation Extension — Shared Utilities
 */

import { extension_settings } from '../../../extensions.js';
import { saveSettingsDebounced } from '../../../../script.js';

/**
 * Gets an aspect ratio for Stability that is the closest to the given width and height.
 * @param {number} width Target width
 * @param {number} height Target height
 * @param {'google'|'stability'|'zai'|'xai'} source Source of the request, used to determine aspect ratio
 * @returns {string} Closest aspect ratio as a string
 */
export function getClosestAspectRatio(width, height, source) {
    function getAspectRatios() {
        switch (source) {
            case 'stability':
                return {
                    '16:9': 16 / 9,
                    '1:1': 1,
                    '21:9': 21 / 9,
                    '2:3': 2 / 3,
                    '3:2': 3 / 2,
                    '4:5': 4 / 5,
                    '5:4': 5 / 4,
                    '9:16': 9 / 16,
                    '9:21': 9 / 21,
                };
            case 'google':
                return {
                    '1:1': 1,
                    '16:9': 16 / 9,
                    '9:16': 9 / 16,
                    '4:3': 4 / 3,
                    '3:4': 3 / 4,
                };
            case 'zai':
                return {
                    '1:1': 1,
                    '16:9': 16 / 9,
                    '9:16': 9 / 16,
                };
            case 'xai':
                return {
                    '1:1': 1,
                    '3:4': 3 / 4,
                    '4:3': 4 / 3,
                    '9:16': 9 / 16,
                    '16:9': 16 / 9,
                    '2:3': 2 / 3,
                    '3:2': 3 / 2,
                    '9:19.5': 9 / 19.5,
                    '19.5:9': 19.5 / 9,
                    '9:20': 9 / 20,
                    '20:9': 20 / 9,
                    '1:2': 1 / 2,
                    '2:1': 2 / 1,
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
 * Get closest size for Electron Hub
 * @param {number} width - The width of the image
 * @param {number} height - The height of the image
 * @param {string[]} sizes - Available sizes
 * @returns {Promise<string>} - The closest size
 */
export async function getClosestSize(width, height, sizes = []) {
    const sizesData = [];

    if (Array.isArray(sizes) && sizes.length > 0) {
        sizesData.push(...sizes);
    } else if (extension_settings.sd.source === sources.electronhub) {
        const response = await fetch('/api/sd/electronhub/sizes', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({
                model: extension_settings.sd.model,
            }),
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

    if (isNaN(targetWidth) || isNaN(targetHeight)) {
        return null;
    }

    const targetAspect = targetWidth / targetHeight;
    const targetResolution = targetWidth * targetHeight;

    const closestSize = sizesData.reduce((closest, size) => {
        if (!size || typeof size !== 'string') {
            return closest;
        }
        const sizeParts = size.split('x');
        if (sizeParts.length !== 2) {
            return closest;
        }

        const sizeWidth = Number(sizeParts[0]);
        const sizeHeight = Number(sizeParts[1]);

        if (isNaN(sizeWidth) || isNaN(sizeHeight)) {
            return closest;
        }

        const aspectDiff = Math.abs((sizeWidth / sizeHeight) - targetAspect) / targetAspect;
        const resolutionDiff = Math.abs(sizeWidth * sizeHeight - targetResolution) / targetResolution;
        const diff = aspectDiff + resolutionDiff;

        return diff < closest.diff ? { size, diff } : closest;
    }, { size: null, diff: Infinity });

    const size = closestSize.size;
    return size;
}

/**
 * Ensure that the selected option exists in the dropdown.
 * @param {string} setting Setting key
 * @param {string} selector Dropdown selector
 * @returns {void}
 */
export function ensureSelectionExists(setting, selector) {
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
