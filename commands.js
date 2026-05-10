import { t } from '../../../i18n.js';
import { saveSettingsDebounced } from '../../../../script.js';
import { SlashCommandParser } from '../../../slash-commands/SlashCommandParser.js';
import { SlashCommand } from '../../../slash-commands/SlashCommand.js';
import {
    ARGUMENT_TYPE,
    SlashCommandArgument,
    SlashCommandNamedArgument,
    SlashCommandEnumValue,
} from '../../../slash-commands/SlashCommandArgument.js';
import { commonEnumProviders } from '../../../slash-commands/SlashCommandCommonEnumsProvider.js';
import { ToolManager } from '../../../tool-calling.js';
import {
    sources,
    initiators,
    triggerWords,
    promptTemplates,
    generationMode,
} from './constants.js';
import { defaultSettings } from './default-settings.js';
import { generatePicture, isValidState } from './generation.js';
import { isTrueBoolean, isFalseBoolean } from '../../../utils.js';
import { onSourceChange } from './settings.js';
import { onStyleSelect } from './styles.js';

export function applyCommandArguments(args) {
    const overrideSettings = {};
    const currentSettings = {};
    const settingMap = {
        'edit': 'refine_mode', 'extend': 'free_extend', 'multimodal': 'multimodal_captioning',
        'seed': 'seed', 'width': 'width', 'height': 'height', 'steps': 'steps',
        'cfg': 'scale', 'skip': 'clip_skip', 'model': 'model', 'sampler': 'sampler',
        'scheduler': 'scheduler', 'vae': 'vae', 'upscaler': 'hr_upscaler',
        'scale': 'hr_scale', 'hires': 'enable_hr', 'denoise': 'denoising_strength',
        '2ndpass': 'hr_second_pass_steps', 'faces': 'restore_faces', 'processing': 'minimal_prompt_processing',
    };
    const enumHandlers = {
        'processing': (value) => {
            if (/standard/gi.test(String(value))) return false;
            if (/minimal/gi.test(String(value))) return true;
        },
    };
    for (const [param, setting] of Object.entries(settingMap)) {
        if (args[param] === undefined || defaultSettings[setting] === undefined) continue;
        currentSettings[setting] = extension_settings.sd[setting];
        const value = String(args[param]);
        const enumHandler = enumHandlers[param];
        if (typeof enumHandler === 'function') {
            const enumValue = enumHandler(value);
            if (enumValue !== undefined) overrideSettings[setting] = enumValue;
            continue;
        }
        const type = typeof defaultSettings[setting];
        switch (type) {
            case 'boolean': overrideSettings[setting] = isTrueBoolean(value) || !isFalseBoolean(value); break;
            case 'number': overrideSettings[setting] = Number(value); break;
            default: overrideSettings[setting] = value; break;
        }
    }
    Object.assign(extension_settings.sd, overrideSettings);
    return currentSettings;
}

export function registerFunctionTool() {
    if (!extension_settings.sd.function_tool) return ToolManager.unregisterFunctionTool('GenerateImage');
    ToolManager.registerFunctionTool({
        name: 'GenerateImage',
        displayName: 'Generate Image',
        description: [
            'Generate an image from a given text prompt.',
            'Use when a user asks to generate an image, imagine a concept or an item, send a picture of a scene, a selfie, etc.',
        ].join(' '),
                                     parameters: Object.freeze({
                                         $schema: 'http://json-schema.org/draft-04/schema#',
                                         type: 'object',
                                         properties: {
                                             prompt: {
                                                 type: 'string',
                                                 description: extension_settings.sd.prompts[generationMode.TOOL] || promptTemplates[generationMode.TOOL],
                                             },
                                         },
                                         required: ['prompt'],
                                     }),
                                     action: async (args) => {
                                         if (!isValidState()) throw new Error('Image generation is not configured.');
                                         if (!args || !args.prompt) throw new Error('Missing prompt');
                                         const url = await generatePicture(initiators.tool, {}, args.prompt);
                                         return encodeURI(url);
                                     },
    });
}

export function registerCommands() {
    const getSelectEnumProvider = (id, text) => () =>
    Array.from(document.querySelectorAll(`#${id} > [value]`))
    .map(x => new SlashCommandEnumValue(x.getAttribute('value'), text ? x.textContent : null));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine',
        returns: 'URL of the generated image, or an empty string if the generation failed',
        callback: async (args, trigger) => {
            const currentSettings = applyCommandArguments(args);
            try {
                const url = await generatePicture(initiators.command, args, String(trigger));
                if (!isTrueBoolean(args?.quiet?.toString()) && Object.hasOwn(args, 'width') && Object.hasOwn(args, 'height')) {
                    const context = getContext();
                    const message = context.chat.at(-1);
                    if (Array.isArray(message?.extra?.media) && message.extra.media.length > 0) {
                        const mediaAttachment = message.extra.media.findLast(m => m.url === url);
                        if (mediaAttachment) {
                            mediaAttachment.width = extension_settings.sd.width;
                            mediaAttachment.height = extension_settings.sd.height;
                            await context.saveChat();
                        }
                    }
                }
                return url;
            } catch (error) {
                console.error('Failed to generate image:', error);
                return '';
            } finally {
                if (Object.keys(currentSettings).length) {
                    Object.assign(extension_settings.sd, currentSettings);
                    saveSettingsDebounced();
                }
            }
        },
        aliases: ['sd', 'img', 'image'],
        namedArgumentList: [
            new SlashCommandNamedArgument('quiet', 'whether to post the generated image to chat', [ARGUMENT_TYPE.BOOLEAN], false, false, 'false'),
                                                               new SlashCommandNamedArgument('gallery', 'whether to save the generated image to the character gallery', [ARGUMENT_TYPE.BOOLEAN], false, false, 'true'),
                                                               SlashCommandNamedArgument.fromProps({ name: 'negative', description: 'negative prompt prefix', typeList: [ARGUMENT_TYPE.STRING], isRequired: false, acceptsMultiple: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'extend', description: 'auto-extend free mode prompts with the LLM', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'edit', description: 'edit the prompt before generation', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'multimodal', description: 'use multimodal captioning (for portraits only)', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'snap', description: 'snap auto-adjusted dimensions to nearest known resolution', typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse'), isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'processing', description: 'level of response prompt processing', typeList: [ARGUMENT_TYPE.STRING], enumList: [new SlashCommandEnumValue('standard', 'Standard'), new SlashCommandEnumValue('minimal', 'Minimal')], isRequired: false }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'seed', description: 'random seed', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'width', description: 'image width', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'height', description: 'image height', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'steps', description: 'number of steps', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'cfg', description: 'CFG scale', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'skip', description: 'CLIP skip layers', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'model', description: 'model override', isRequired: false, typeList: [ARGUMENT_TYPE.STRING], acceptsMultiple: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_model', true) }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'sampler', description: 'sampler override', isRequired: false, typeList: [ARGUMENT_TYPE.STRING], acceptsMultiple: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_sampler', false) }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'scheduler', description: 'scheduler override', isRequired: false, typeList: [ARGUMENT_TYPE.STRING], acceptsMultiple: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_scheduler', false) }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'vae', description: 'VAE name override', isRequired: false, typeList: [ARGUMENT_TYPE.STRING], acceptsMultiple: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_vae', false) }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'upscaler', description: 'upscaler override', isRequired: false, typeList: [ARGUMENT_TYPE.STRING], acceptsMultiple: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_hr_upscaler', false) }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'hires', description: 'enable high-res fix', isRequired: false, typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse') }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'scale', description: 'upscale amount', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'denoise', description: 'denoising strength', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: '2ndpass', description: 'second pass steps', isRequired: false, typeList: [ARGUMENT_TYPE.NUMBER] }),
                                                               SlashCommandNamedArgument.fromProps({ name: 'faces', description: 'restore faces', isRequired: false, typeList: [ARGUMENT_TYPE.BOOLEAN], enumProvider: commonEnumProviders.boolean('trueFalse') }),
        ],
        unnamedArgumentList: [
            new SlashCommandArgument('argument', [ARGUMENT_TYPE.STRING], false, false, null, Object.values(triggerWords).flat()),
        ],
        helpString: `
        <div>Requests to generate an image and posts it to chat (unless <code>quiet=true</code>).</div>
        <div>Supported arguments: <code>${Object.values(triggerWords).flat().join(', ')}</code>.</div>
        <div>Anything else triggers "free mode". Example: <code>/imagine apple tree</code>.</div>
        `,
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-source',
        aliases: ['sd-source', 'img-source'],
        returns: 'a name of the current generation source',
        unnamedArgumentList: [SlashCommandArgument.fromProps({ description: 'source name', typeList: [ARGUMENT_TYPE.STRING], isRequired: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_source', true) })],
                                                               helpString: 'If an argument is provided, change the source. Returns the current source.',
                                                               callback: async (_args, name) => {
                                                                   if (!name) return extension_settings.sd.source;
                                                                   if (!Object.keys(sources).includes(String(name))) throw new Error('Not a valid source.');
                                                                   const option = document.querySelector(`#sd_source [value="${name}"]`);
                                                                   if (!(option instanceof HTMLOptionElement)) throw new Error('Source option not found.');
                                                                   option.selected = true;
                                                                   await onSourceChange();
                                                                   return extension_settings.sd.source;
                                                               },
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-style',
        aliases: ['sd-style', 'img-style'],
        returns: 'a name of the current style',
        unnamedArgumentList: [SlashCommandArgument.fromProps({ description: 'style name', typeList: [ARGUMENT_TYPE.STRING], isRequired: false, forceEnum: true, enumProvider: getSelectEnumProvider('sd_style', false) })],
                                                               helpString: 'Change or get the current style.',
                                                               callback: async (_args, name) => {
                                                                   if (!name) return extension_settings.sd.style;
                                                                   const option = document.querySelector(`#sd_style [value="${name}"]`);
                                                                   if (!(option instanceof HTMLOptionElement)) throw new Error('Style option not found.');
                                                                   option.selected = true;
                                                                   onStyleSelect();
                                                                   return extension_settings.sd.style;
                                                               },
    }));

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'imagine-comfy-workflow',
        aliases: ['icw'],
        callback: async (_args, name) => {
            name = name.replace(/(\.json)?$/i, '.json');
            if ($(`#sd_comfy_workflow > [value="${name}"]`).length > 0) {
                extension_settings.sd.comfy_workflow = name;
                $('#sd_comfy_workflow').val(extension_settings.sd.comfy_workflow);
                saveSettingsDebounced();
            } else {
                toastr.error(`ComfyUI Workflow "${name}" does not exist.`);
            }
            return '';
        },
        unnamedArgumentList: [SlashCommandArgument.fromProps({ description: 'workflow name', typeList: [ARGUMENT_TYPE.STRING], isRequired: true, enumProvider: getSelectEnumProvider('sd_comfy_workflow', false) })],
                                                               helpString: '(workflowName) - change the ComfyUI workflow.',
    }));
}