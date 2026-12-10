// Configuration for tools/split-upstream/split.mjs.
//
// Maps every top-level declaration of SillyTavern's built-in
// `public/scripts/extensions/stable-diffusion/index.js` to a module of this
// extension, and lists the renames that give the fork its own namespace.
// The splitter fails if a declaration is not mapped, so an upstream addition
// cannot be dropped silently.

/** SillyTavern commit the current src/ was generated from. */
export const UPSTREAM = {
    repo: 'https://github.com/SillyTavern/SillyTavern',
    branch: 'release',
    commit: '82b64a4',
    dir: 'public/scripts/extensions/stable-diffusion',
};

/** Where generated modules go, relative to the extension root. */
export const OUT_DIR = 'src';

/**
 * Backend modules: function names containing one of these tokens (as a
 * CamelCase word) go to src/sources/<file>.js. Order matters: first match wins.
 */
export const SOURCE_TOKENS = [
    ['ComfyRunPod', 'comfy'],
    ['Comfy', 'comfy'],
    ['Drawthings', 'drawthings'],
    ['Sdcpp', 'sdcpp'],
    ['Vlad', 'vlad'],
    ['Auto', 'auto'],
    ['Novel', 'novel'],
    ['Anlas', 'novel'],
    ['Horde', 'horde'],
    ['Extras', 'extras'],
    ['OpenAi', 'openai'],
    ['Aimlapi', 'aimlapi'],
    ['Stability', 'stability'],
    ['Bfl', 'bfl'],
    ['Falai', 'falai'],
    ['XAI', 'xai'],
    ['WorkersAI', 'workersai'],
    ['Pollinations', 'pollinations'],
    ['TogetherAI', 'togetherai'],
    ['Chutes', 'chutes'],
    ['ElectronHub', 'electronhub'],
    ['NanoGPT', 'nanogpt'],
    ['Google', 'google'],
    ['Zai', 'zai'],
    ['OpenRouter', 'openrouter'],
    ['HuggingFace', 'huggingface'],
    ['HFModel', 'huggingface'],
];

/** Explicit placement; checked before SOURCE_TOKENS. Paths are relative to OUT_DIR, without .js. */
export const MODULES = {
    'constants': [
        'MODULE_NAME', 'PNG_PIXEL', 'sources', 'comfyTypes', 'initiators', 'generationMode',
        'multimodalMap', 'modeLabels', 'triggerWords', 'messageTrigger', 'promptTemplates',
        'defaultPrefix', 'defaultNegative', 'defaultStyles', 'placeholderVae', 'resolutionOptions',
    ],
    'settings/defaults': ['defaultSettings'],
    'settings/settings': [
        'loadSettings', 'toggleSourceControls', 'addPromptTemplates', 'adjustElementScrollHeight',
        'switchModelSpecificControls',
    ],
    'loaders': ['loadSettingOptions', 'loadSamplers', 'loadModels', 'loadSchedulers', 'loadVaes'],
    'styles': ['onStyleSelect', 'onDeleteStyleClick', 'onSaveStyleClick', 'onRenameStyleClick'],
    'character-prompts': [
        'onChatChanged', 'onCharacterPromptInput', 'onCharacterNegativePromptInput',
        'getCharacterPrefix', 'getCharacterNegativePrefix', 'onCharacterPromptShareInput',
        'writePromptFields', 'writePromptFieldsDebounced',
    ],
    'utils': [
        'getSdRequestBody', 'getClosestKnownResolution', 'combinePrefixes', 'isVideo',
        'ensureSelectionExists', 'getClosestAspectRatio', 'getClosestSize',
        'getCharacterAvatarUrl', 'getUserAvatarUrl',
    ],
    'prompt': [
        'refinePrompt', 'getGenerationType', 'getQuietPrompt', 'processReply', 'getRawLastMessage',
        'getPrompt', 'generateFreeModePrompt', 'generateMultimodalPrompt', 'generatePrompt',
    ],
    'generation': [
        'generatePicture', 'setTypeSpecificDimensions', 'restoreOriginalDimensions',
        'sendGenerationRequest', 'sendMessage', 'isValidState', 'generateMediaSwipe', 'onImageSwiped',
    ],
    'ui': ['addSDGenButtons', 'getVisibilityByInitiator', 'sdMessageButton', 'buttonAbortControllers'],
    'commands': ['processTriggers', 'applyCommandArguments', 'registerFunctionTool'],
    'init': ['init'],
};

/** Remaining `on…` handlers (generic settings inputs) go here. */
export const DEFAULT_HANDLER_MODULE = 'settings/handlers';

/** Declarations the hand-written entry point (index.js) imports. */
export const ALWAYS_EXPORT = ['init', 'processTriggers'];

/** Upstream top-level statements dropped on purpose (re-done by hand in the root index.js). */
export const DROP_STATEMENTS = [
    /^export \{ MODULE_NAME \};$/,
    /^globalThis\.SD_ProcessTriggers = processTriggers;$/,
];

/**
 * Text replacements applied to upstream JS before it is parsed. Each must
 * match at least once, so a silent no-op after an upstream change fails.
 */
export const JS_REPLACEMENTS = [
    // Own settings object instead of the built-in's `extension_settings.sd`.
    [/\bextension_settings\.sd\b(?![\w$])/g, 'extension_settings[SETTINGS_KEY]'],
    // Templates load from this extension's folder, wherever it is installed.
    [/renderExtensionTemplateAsync\('stable-diffusion',/g, 'renderExtensionTemplateAsync(EXTENSION_TEMPLATE_PATH,'],
    [/\$\.get\('scripts\/extensions\/stable-diffusion\/comfyWorkflowEditor\.html'\)/g, '$.get(`scripts/extensions/${EXTENSION_TEMPLATE_PATH}/comfyWorkflowEditor.html`)'],
];

/** DOM names owned by the core app (or shared with core CSS); never renamed. */
export const CORE_DOM_NAMES = ['sd_container', 'sd_wand_container', 'sd_message_gen'];

/** Extra DOM names created only in JS (not found in the HTML/CSS scan). */
export const EXTRA_DOM_NAMES = [
    'sd_comfy_workflow_editor_custom_final',
    'sd_comfy_workflow_editor_custom_find',
    'sd_comfy_workflow_editor_custom_remove',
    'sd_comfy_workflow_editor_custom_replace',
];

/**
 * JS occurrences of a DOM name that are really storage or wire values, kept
 * as they are. Property accesses (`obj.sd_x`) and unquoted object keys
 * (`{ sd_x: … }`) are always kept; these cover quoted literals.
 */
export const PROTECTED_JS_LITERALS = [
    "'sd_character_prompt'", // character card field shared with the built-in (writeExtensionField)
];

/** Prefix swap for this extension's own element ids and classes. */
export const DOM_PREFIX = { from: 'sd_', to: 'igm_' };
