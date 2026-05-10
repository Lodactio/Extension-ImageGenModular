import { t } from '../../../i18n.js';
import { saveSettingsDebounced } from '../../../../script.js';
import { callGenericPopup, POPUP_TYPE } from '../../../popup.js';

export function onStyleSelect() {
    const selectedStyle = String($('#sd_style').find(':selected').val());
    const styleObject = extension_settings.sd.styles.find(x => x.name === selectedStyle);
    if (!styleObject) {
        console.warn(`Could not find style object for ${selectedStyle}`);
        return;
    }
    $('#sd_prompt_prefix').val(styleObject.prefix).trigger('input');
    $('#sd_negative_prompt').val(styleObject.negative).trigger('input');
    extension_settings.sd.style = selectedStyle;
    saveSettingsDebounced();
}

export async function onDeleteStyleClick() {
    const selectedStyle = String($('#sd_style').find(':selected').val());
    const styleObject = extension_settings.sd.styles.find(x => x.name === selectedStyle);
    if (!styleObject) return;
    const confirmed = await callGenericPopup(t`Are you sure you want to delete the style "${selectedStyle}"?`, POPUP_TYPE.CONFIRM, '', { okButton: 'Delete', cancelButton: 'Cancel' });
    if (!confirmed) return;
    const index = extension_settings.sd.styles.indexOf(styleObject);
    if (index === -1) return;
    extension_settings.sd.styles.splice(index, 1);
    $('#sd_style').find(`option[value="${selectedStyle}"]`).remove();
    if (extension_settings.sd.styles.length > 0) {
        extension_settings.sd.style = extension_settings.sd.styles[0].name;
        $('#sd_style').val(extension_settings.sd.style).trigger('change');
    } else {
        extension_settings.sd.style = '';
        $('#sd_prompt_prefix').val('').trigger('input');
        $('#sd_negative_prompt').val('').trigger('input');
        $('#sd_style').val('');
    }
    saveSettingsDebounced();
}

export async function onSaveStyleClick() {
    const selectedStyle = extension_settings.sd.style || '';
    const userInput = await callGenericPopup(t`Enter style name:`, POPUP_TYPE.INPUT, selectedStyle);
    if (!userInput) return;
    const name = String(userInput).trim();
    const prefix = String($('#sd_prompt_prefix').val());
    const negative = String($('#sd_negative_prompt').val());
    const existingStyle = extension_settings.sd.styles.find(x => x.name === name);
    if (existingStyle) {
        existingStyle.prefix = prefix;
        existingStyle.negative = negative;
        $('#sd_style').val(name);
        saveSettingsDebounced();
        return;
    }
    const styleObject = { name, prefix, negative };
    extension_settings.sd.styles.push(styleObject);
    const option = document.createElement('option');
    option.value = styleObject.name;
    option.text = styleObject.name;
    option.selected = true;
    $('#sd_style').append(option);
    $('#sd_style').val(styleObject.name);
    saveSettingsDebounced();
}

export async function onRenameStyleClick() {
    const selectedStyle = extension_settings.sd.style;
    const styleObject = extension_settings.sd.styles.find(x => x.name === selectedStyle);
    if (!styleObject) return;
    const newName = await callGenericPopup(t`Enter new style name:`, POPUP_TYPE.INPUT, selectedStyle);
    if (!newName) return;
    const name = String(newName).trim();
    if (name === selectedStyle) return;
    const existingStyle = extension_settings.sd.styles.find(x => x.name === name);
    if (existingStyle) {
        toastr.error(t`A style with that name already exists`);
        return;
    }
    styleObject.name = name;
    extension_settings.sd.style = name;
    $('#sd_style').empty();
    for (const style of extension_settings.sd.styles) {
        const option = document.createElement('option');
        option.value = style.name;
        option.text = style.name;
        option.selected = style.name === extension_settings.sd.style;
        $('#sd_style').append(option);
    }
    saveSettingsDebounced();
}