// Split from SillyTavern 82b64a4 (release) public/scripts/extensions/stable-diffusion/index.js
// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.

import { saveSettingsDebounced } from '../../../../../script.js';
import { extension_settings } from '../../../../extensions.js';
import { t } from '../../../../i18n.js';
import { POPUP_TYPE, callGenericPopup } from '../../../../popup.js';
import { SETTINGS_KEY } from './fork/namespace.js';

export function onStyleSelect() {
    const selectedStyle = String($('#igm_style').find(':selected').val());
    const styleObject = extension_settings[SETTINGS_KEY].styles.find(x => x.name === selectedStyle);

    if (!styleObject) {
        console.warn(`Could not find style object for ${selectedStyle}`);
        return;
    }

    $('#igm_prompt_prefix').val(styleObject.prefix).trigger('input');
    $('#igm_negative_prompt').val(styleObject.negative).trigger('input');
    extension_settings[SETTINGS_KEY].style = selectedStyle;
    saveSettingsDebounced();
}

export async function onDeleteStyleClick() {
    const selectedStyle = String($('#igm_style').find(':selected').val());
    const styleObject = extension_settings[SETTINGS_KEY].styles.find(x => x.name === selectedStyle);

    if (!styleObject) {
        return;
    }

    const confirmed = await callGenericPopup(t`Are you sure you want to delete the style "${selectedStyle}"?`, POPUP_TYPE.CONFIRM, '', { okButton: 'Delete', cancelButton: 'Cancel' });

    if (!confirmed) {
        return;
    }

    const index = extension_settings[SETTINGS_KEY].styles.indexOf(styleObject);

    if (index === -1) {
        return;
    }

    extension_settings[SETTINGS_KEY].styles.splice(index, 1);
    $('#igm_style').find(`option[value="${selectedStyle}"]`).remove();

    if (extension_settings[SETTINGS_KEY].styles.length > 0) {
        extension_settings[SETTINGS_KEY].style = extension_settings[SETTINGS_KEY].styles[0].name;
        $('#igm_style').val(extension_settings[SETTINGS_KEY].style).trigger('change');
    } else {
        extension_settings[SETTINGS_KEY].style = '';
        $('#igm_prompt_prefix').val('').trigger('input');
        $('#igm_negative_prompt').val('').trigger('input');
        $('#igm_style').val('');
    }

    saveSettingsDebounced();
}

export async function onSaveStyleClick() {
    const selectedStyle = extension_settings[SETTINGS_KEY].style || '';
    const userInput = await callGenericPopup(t`Enter style name:`, POPUP_TYPE.INPUT, selectedStyle);

    if (!userInput) {
        return;
    }

    const name = String(userInput).trim();
    const prefix = String($('#igm_prompt_prefix').val());
    const negative = String($('#igm_negative_prompt').val());

    const existingStyle = extension_settings[SETTINGS_KEY].styles.find(x => x.name === name);

    if (existingStyle) {
        existingStyle.prefix = prefix;
        existingStyle.negative = negative;
        $('#igm_style').val(name);
        saveSettingsDebounced();
        return;
    }

    const styleObject = {
        name: name,
        prefix: prefix,
        negative: negative,
    };

    extension_settings[SETTINGS_KEY].styles.push(styleObject);
    const option = document.createElement('option');
    option.value = styleObject.name;
    option.text = styleObject.name;
    option.selected = true;
    $('#igm_style').append(option);
    $('#igm_style').val(styleObject.name);
    saveSettingsDebounced();
}

export async function onRenameStyleClick() {
    const selectedStyle = extension_settings[SETTINGS_KEY].style;
    const styleObject = extension_settings[SETTINGS_KEY].styles.find(x => x.name === selectedStyle);

    if (!styleObject) {
        return;
    }

    const newName = await callGenericPopup(t`Enter new style name:`, POPUP_TYPE.INPUT, selectedStyle);

    if (!newName) {
        return;
    }

    const name = String(newName).trim();

    if (name === selectedStyle) {
        return;
    }

    const existingStyle = extension_settings[SETTINGS_KEY].styles.find(x => x.name === name);

    if (existingStyle) {
        toastr.error(t`A style with that name already exists`);
        return;
    }

    styleObject.name = name;
    extension_settings[SETTINGS_KEY].style = name;

    $('#igm_style').empty();
    for (const style of extension_settings[SETTINGS_KEY].styles) {
        const option = document.createElement('option');
        option.value = style.name;
        option.text = style.name;
        option.selected = style.name === extension_settings[SETTINGS_KEY].style;
        $('#igm_style').append(option);
    }

    saveSettingsDebounced();
}
