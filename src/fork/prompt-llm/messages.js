// Builds the messages sent to a separate prompt LLM. The main connection's
// prompt (preset, story string, lorebooks, author's note) is deliberately not
// used, so the context is rebuilt here from the card, persona and recent chat.

/**
 * @typedef {import('./settings.js').PromptLlmSettings} PromptLlmSettings
 * @typedef {{ role: 'system' | 'user', content: string }} PromptMessage
 */

/**
 * Card description of each character in the current chat (one, or a group's members).
 * @param {ReturnType<SillyTavern['getContext']>} context
 * @returns {{ name: string, description: string }[]}
 */
function getChatCharacters(context) {
    if (context.groupId) {
        const group = context.groups.find(g => g.id === context.groupId);
        const disabled = new Set(group?.disabled_members ?? []);
        return (group?.members ?? [])
            .filter(avatar => !disabled.has(avatar))
            .map(avatar => context.characters.find(c => c.avatar === avatar))
            .filter(Boolean)
            .map(c => ({ name: c.name, description: context.substituteParams(c.description?.trim() ?? '', { name2Override: c.name }) }));
    }

    if (context.characterId === undefined) {
        return [];
    }

    const fields = context.getCharacterCardFields();
    return [{ name: context.name2, description: fields.description ?? '' }];
}

/**
 * Last messages of the chat, oldest first, as "Name: text" lines.
 * @param {ReturnType<SillyTavern['getContext']>} context
 * @param {number} depth
 */
function getRecentChat(context, depth) {
    if (depth <= 0) {
        return '';
    }
    return context.chat
        .filter(m => !m.is_system && typeof m.mes === 'string' && m.mes.trim())
        .slice(-depth)
        .map(m => `${m.name}: ${m.mes.trim()}`)
        .join('\n\n');
}

/**
 * @param {string} quietPrompt The image prompt task for the chosen generation mode (upstream's prompt template).
 * @param {PromptLlmSettings} settings
 * @returns {PromptMessage[]}
 */
export function buildPromptMessages(quietPrompt, settings) {
    const context = SillyTavern.getContext();
    const sections = [];

    if (settings.include_character) {
        for (const { name, description } of getChatCharacters(context)) {
            if (description) {
                sections.push(`## Character: ${name}\n${description}`);
            }
        }
    }

    if (settings.include_persona) {
        const persona = context.getCharacterCardFields().persona;
        if (persona) {
            sections.push(`## Persona: ${context.name1}\n${persona}`);
        }
    }

    const chat = getRecentChat(context, settings.history_depth);
    if (chat) {
        sections.push(`## Recent chat\n${chat}`);
    }

    sections.push(`## Task\n${context.substituteParams(quietPrompt)}`);

    return [
        { role: 'system', content: context.substituteParams(settings.system_prompt) },
        { role: 'user', content: sections.join('\n\n') },
    ];
}
