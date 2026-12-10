// Entry point named in manifest.json. SillyTavern calls `init` through the
// manifest's `activate` hook on every page load.

import { saveSettingsDebounced } from '../../../../script.js';
import { extension_settings, findExtension } from '../../../extensions.js';
import { t } from '../../../i18n.js';
import { processTriggers } from './src/commands.js';
import {
    BUILTIN_EXTENSION_NAME,
    BUILTIN_SETTINGS_KEY,
    INTERCEPTOR_GLOBAL,
    SETTINGS_KEY,
} from './src/fork/namespace.js';
import { initPromptLlmUi } from './src/fork/prompt-llm/ui.js';
import { init as initUpstream } from './src/init.js';

/**
 * The fork and the built-in share the per-message paintbrush button, the wand
 * menu slot, the /imagine commands, the {{charPrefix}} macros and the
 * GenerateImage tool, so only one of them may run.
 * @returns {boolean} True if the built-in is installed and enabled.
 */
function isBuiltinEnabled() {
    return Boolean(findExtension(BUILTIN_EXTENSION_NAME)?.enabled);
}

/**
 * Creates this extension's settings object. The first time, copies the
 * built-in's settings if it has ever run, so switching keeps the user's
 * setup; the built-in's own settings are left untouched.
 */
function ensureSettings() {
    const own = extension_settings[SETTINGS_KEY];
    if (own && typeof own === 'object' && Object.keys(own).length > 0) {
        return;
    }

    const builtin = extension_settings[BUILTIN_SETTINGS_KEY];
    // SillyTavern pre-seeds `sd` with empty containers; `source` appears once the built-in has run.
    const builtinWasUsed = builtin && typeof builtin === 'object' && 'source' in builtin;
    extension_settings[SETTINGS_KEY] = builtinWasUsed ? structuredClone(builtin) : {};

    if (builtinWasUsed) {
        console.info(`[${SETTINGS_KEY}] Imported settings from the built-in Image Generation extension.`);
        toastr.info(t`Your Image Generation settings were copied from the built-in extension.`, t`Image Generation (Modular)`);
        saveSettingsDebounced();
    }
}

export async function init() {
    if (isBuiltinEnabled()) {
        console.warn(`[${SETTINGS_KEY}] The built-in Image Generation extension is enabled; the modular fork stays inactive.`);
        toastr.warning(
            t`Disable the built-in "Image Generation" extension in Manage Extensions, then reload, to use the modular fork.`,
            t`Image Generation (Modular) is inactive`,
            { timeOut: 0, extendedTimeOut: 0 },
        );
        return;
    }

    ensureSettings();
    globalThis[INTERCEPTOR_GLOBAL] = processTriggers;
    await initUpstream();
    await initPromptLlmUi();
}
