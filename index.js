import { MODULE_NAME, sources, SECRET_KEYS } from './constants.js';
import { processTriggers } from './interactive.js';
import { addSDGenButtons, adjustElementScrollHeight } from './ui.js';
import { registerCommands } from './commands.js';
import { defaultSettings } from './default-settings.js';
import { bindSettingsUI, loadSettings } from './settings.js';
import { loadSettingOptions } from './loaders.js';
import { onImageSwiped } from './generation.js';
import { onChatChanged, getCharacterMacroValue } from './character-prompts.js';
import { adjustElementScrollHeight } from './ui.js';
import {
    saveSettingsDebounced,
    extension_settings,
    renderExtensionTemplateAsync,
    eventSource,
    event_types,
} from '../../../../script.js';
import { power_user } from '/scripts/power-user.js';
import { MacrosParser } from '/scripts/macros.js';
import { macros, MacroCategory } from '../../../macros/macro-system.js';
import { t } from '../../../i18n.js';
import { debounce_timeout, SWIPE_DIRECTION, IMAGE_OVERSWIPE } from '../../../constants.js';

export { MODULE_NAME };

globalThis.SD_ProcessTriggers = processTriggers;

jQuery(async () => {
    await addSDGenButtons();
    registerCommands();

    const template = await renderExtensionTemplateAsync('stable-diffusion', 'settings', defaultSettings);
    $('#sd_container').append(template);

    bindSettingsUI();

    eventSource.on(event_types.EXTRAS_CONNECTED, async () => {
        if (extension_settings.sd.source === sources.extras) {
            await loadSettingOptions();
        }
    });
    eventSource.on(event_types.CHAT_CHANGED, async () => {
        await onChatChanged();
        await adjustElementScrollHeight();
    });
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
            };
            const shouldReload = Object.entries(keySourceMap).some(
                ([k, v]) => k === extension_settings.sd.source && v === key,
            );
            if (shouldReload) {
                await loadSettingOptions();
            }
        });
    });

    await loadSettings();
    await adjustElementScrollHeight();
    $('body').addClass('sd');

    const macroHandler = ({ isNegative }) => getCharacterMacroValue({ isNegative });
    if (power_user.experimental_macro_engine) {
        macros.register('charPrefix', {
            category: MacroCategory.PROMPTS,
            description: t`Character's positive Image Generation prompt prefix`,
            handler: () => macroHandler({ isNegative: false }),
        });
        macros.register('charNegativePrefix', {
            category: MacroCategory.PROMPTS,
            description: t`Character's negative Image Generation prompt prefix`,
            handler: () => macroHandler({ isNegative: true }),
        });
    } else {
        MacrosParser.registerMacro('charPrefix',
                                   () => macroHandler({ isNegative: false }),
                                   t`Character's positive Image Generation prompt prefix`,
        );
        MacrosParser.registerMacro('charNegativePrefix',
                                   () => macroHandler({ isNegative: true }),
                                   t`Character's negative Image Generation prompt prefix`,
        );
    }
});