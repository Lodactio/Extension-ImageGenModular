import { ToolManager } from '../../../tool-calling.js';
import { initiators } from './constants.js';
import { generatePicture } from './generation.js';

export function processTriggers(chat, _, abort, type) {
    if (type === 'quiet') return;
    if (extension_settings.sd.function_tool && ToolManager.isToolCallingSupported()) return;
    if (!extension_settings.sd.interactive_mode) return;
    const lastMessage = chat[chat.length - 1];
    if (!lastMessage) return;
    const message = lastMessage.mes;
    const isUser = lastMessage.is_user;
    if (!message || !isUser) return;
    const messageLower = message.toLowerCase();
    try {
        const messageTrigger = (await import('./constants.js')).messageTrigger;
        const activationRegex = new RegExp(messageTrigger.activationRegex, 'i');
        const activationMatch = messageLower.match(activationRegex);
        if (!activationMatch) return;
        let subject = activationMatch[3].trim();
        if (!subject) return;
        console.log(`SD: Triggered by "${message}", detected subject: "${subject}"`);
        const triggerWords = (await import('./constants.js')).triggerWords;
        outer: for (const [specialMode, triggers] of Object.entries(messageTrigger.specialCases)) {
            for (const trigger of triggers) {
                if (subject === trigger) {
                    subject = triggerWords[specialMode][0];
                    break outer;
                }
            }
        }
        abort(true);
        setTimeout(() => generatePicture(initiators.interactive, {}, subject, message), 1);
    } catch { console.log('SD: Failed to process triggers.'); }
}