import { MODULE_NAME } from './constants.js';
import { sources, SECRET_KEYS, event_types } from '../../../../script.js';
import { extension_settings, renderExtensionTemplateAsync } from '../../../extensions.js';
import { power_user } from '/scripts/power-user.js';
import { MacrosParser } from '/scripts/macros.js';
import { macros, MacroCategory } from '../../../macros/macro-system.js';
import { t } from '../../../i18n.js';
import { getCharaFilename } from '../../../utils.js';
import { this_chid, saveSettingsDebounced } from '../../../../script.js';
import { selected_group } from '../../../group-chats.js';
import { debounce_timeout, SWIPE_DIRECTION, IMAGE_OVERSWIPE } from '../../../constants.js';

// ─── Module exports ─────────────────────────────────────────────
export { MODULE_NAME };

// ─── Interactive mode interceptor (used by manifest.json) ──────
import { processTriggers } from './interactive.js';
globalThis.SD_ProcessTriggers = processTriggers;

// ─── Init ───────────────────────────────────────────────────────
jQuery(async () => {
    // UI
    const { addSDGenButtons, adjustElementScrollHeight } = await import('./ui.js');
    await addSDGenButtons();

    // Slash commands & function tool
    const { registerCommands } = await import('./commands.js');
    registerCommands();

    // Settings panel
    const template = await renderExtensionTemplateAsync('stable-diffusion', 'settings', (await import('./default-settings.js')).defaultSettings);
    $('#sd_container').append(template);

    // Settings UI bindings
    const { bindSettingsUI, loadSettings } = await import('./settings.js');
    bindSettingsUI();

    // Events
    const { onImageSwiped } = await import('./generation.js');
    const { onChatChanged, getCharacterMacroValue } = await import('./character-prompts.js');

    eventSource.on(event_types.EXTRAS_CONNECTED, async () => {
        if (extension_settings.sd.source === sources.extras) {
            const { loadSettingOptions } = await import('./loaders.js');
            await loadSettingOptions();
        }
    });
    eventSource.on(event_types.CHAT_CHANGED, onChatChanged);
    eventSource.on(event_types.IMAGE_SWIPED, onImageSwiped);

    [event_types.SECRET_WRITTEN, event_types.SECRET_DELETED, event_types.SECRET_ROTATED].forEach(event => {
        eventSource.on(event, async (key) => {
            const { sources: sdSources, SECRET_KEYS: SK } = await import('./constants.js');
            const keySourceMap = {
                [sdSources.bfl]: SK.BFL, [sdSources.falai]: SK.FALAI, [sdSources.stability]: SK.STABILITY,
                [sdSources.aimlapi]: SK.AIMLAPI, [sdSources.comfy]: SK.COMFY_RUNPOD, [sdSources.pollinations]: SK.POLLINATIONS,
            };
            const shouldReload = Object.entries(keySourceMap).some(([k, v]) => k === extension_settings.sd.source && v === key);
            if (shouldReload) { const { loadSettingOptions } = await import('./loaders.js'); await loadSettingOptions(); }
        });
    });

    // Load persisted settings (populates UI)
    await loadSettings();
    await adjustElementScrollHeight();
    $('body').addClass('sd');

    // Macros
    const macroHandler = ({ isNegative }) => getCharacterMacroValue({ isNegative });
    if (power_user.experimental_macro_engine) {
        macros.register('charPrefix', { category: MacroCategory.PROMPTS, description: t`Character's positive Image Generation prompt prefix`, handler: () => macroHandler({ isNegative: false }) });
        macros.register('charNegativePrefix', { category: MacroCategory.PROMPTS, description: t`Character's negative Image Generation prompt prefix`, handler: () => macroHandler({ isNegative: true }) });
    } else {
        MacrosParser.registerMacro('charPrefix', () => macroHandler({ isNegative: false }), t`Character's positive Image Generation prompt prefix`);
        MacrosParser.registerMacro('charNegativePrefix', () => macroHandler({ isNegative: true }), t`Character's negative Image Generation prompt prefix`);
    }
});