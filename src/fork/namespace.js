// Names that keep this fork apart from SillyTavern's built-in Image Generation
// extension. Hand-written; not produced by tools/split-upstream.

/** Key of this extension's settings in `extension_settings` (the built-in uses `sd`). */
export const SETTINGS_KEY = 'imagegen_modular';

/** Settings key of the built-in extension, read once to import existing settings. */
export const BUILTIN_SETTINGS_KEY = 'sd';

/** Internal name of the built-in extension, as SillyTavern lists it. */
export const BUILTIN_EXTENSION_NAME = 'stable-diffusion';

/** Global the manifest's `generate_interceptor` names. Must match manifest.json. */
export const INTERCEPTOR_GLOBAL = 'IGM_ProcessTriggers';

/**
 * This extension's folder as `renderExtensionTemplateAsync` expects it, e.g.
 * `third-party/Extension-ImageGenModular`. Worked out from where this file was
 * served, so it holds for per-user and all-user installs and for a renamed folder.
 */
export const EXTENSION_TEMPLATE_PATH = decodeURIComponent(new URL('../../', import.meta.url).pathname)
    .replace(/^.*?\/scripts\/extensions\//, '')
    .replace(/\/$/, '');
