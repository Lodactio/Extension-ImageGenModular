# Image Generation — Modular Fork

A modular fork of SillyTavern's built-in **Image Generation** extension. It has
the same backends and commands as the built-in, split into small files so it is
easier to maintain and extend.

It adds one thing the built-in doesn't have: a **separate LLM connection for
writing image prompts**. The built-in asks your main connection, so your
roleplay preset's prompts and samplers end up in a request that should only
produce a list of tags. Here you can send that request to a Connection Profile,
Ollama or any OpenAI-compatible API instead, with its own system prompt.

## Status

| | |
|---|---|
| Based on | SillyTavern `release` 1.19.1, commit `82b64a4` |
| Image backends | All 24 of upstream's, including Cloudflare Workers AI |
| Own namespace | Done: separate settings, element ids and interceptor (see below) |
| Separate prompt LLM connection | Done (see below) |

## Installation

Requires SillyTavern **1.19.1** or later (the version this fork was split from).

1. In SillyTavern open **Extensions → Install Extension** and paste
   `https://github.com/Lodactio/Extension-ImageGenModular`.
   You can install it for yourself or, as an admin, for all users. Both work.
2. Open **Extensions → Manage Extensions** and **disable the built-in "Image Generation"**.
3. Reload the page.

While the built-in is enabled, this fork stays inactive and shows a warning,
because both use the paintbrush button on messages, `/imagine`, the
`{{charPrefix}}` macros and the `GenerateImage` tool.

### Your settings

The fork keeps its own settings (`extension_settings.imagegen_modular`). On
first start it copies the built-in's settings, so your backend, prompts,
styles and character prompts carry over. After that the two are independent,
and you can switch back to the built-in without losing anything.

Character prompts shared on a character card (`sd_character_prompt`) are
stored the same way as in the built-in, so cards stay compatible.

## Image prompt LLM connection

Open **Image Generation → Image Prompt LLM Connection** and choose a **Connection**:

| Connection | What is sent | Key |
|---|---|---|
| Main connection | Upstream behaviour: your chat, preset and story string, as with the built-in | Main connection's |
| Connection Profile | The profile's API and model, **without its preset**. Text Completion profiles still use their instruct template. | The profile's |
| Ollama | Ollama's OpenAI-compatible API (`http://localhost:11434/v1`) | Never sent |
| OpenAI-compatible API | Any server with `/chat/completions` (LM Studio, KoboldCpp, vLLM, OpenRouter, …) | Optional, see below |

With the last three, the LLM receives exactly two messages:

- **System:** the system prompt from the panel (macros work; restore the default with ↺).
- **User:** the character card description (each member in a group), your
  persona description, the last *N* chat messages, and the task for the chosen
  mode, taken from **Image Prompt Templates**.

Lorebooks, author's notes and the main prompt are not included.
**Max reply tokens** and **Temperature** apply to these requests only.
Use **Test connection** to check the setup, and ↻ to load the model list.

While the prompt is being written, a toast with a **Stop** button is shown.
**Time limit** (default 120 s; 0 means no limit) ends the request if the LLM
doesn't answer in time, so a stuck server can't leave a generation pending forever.
Clearing a number field restores its default, and whole-number fields are rounded.

**Ready-made system prompts** for each image model family (SDXL, anime tag
models, NovelAI, FLUX, Qwen and others, GPT Image/Gemini/Grok, Midjourney,
Ideogram/Recraft) are in [`meta-prompts/`](meta-prompts/README.md), each with
the negative prompt and settings to use alongside it. Small local models follow
the built-in Image Prompt Templates' "keyword list" format over these prompts;
the [native evaluation](docs/agent-skills/META-PROMPTS-NATIVE-EVALUATION.md)
gives subject-only templates that fix this.

**API keys** stay in SillyTavern's key store. Add a key under API Connections →
Chat Completion → Custom (OpenAI-compatible), then choose it in this panel;
only the key's id is saved with these settings. **No key** really sends no key:
your active Custom key is never sent to a URL you set here.

All requests go through SillyTavern's server, so you don't need `enableCorsProxy`.

## Usage

Same as the built-in, with one difference: if the image backend is unreachable at
startup, its model and sampler lists load in the background, so SillyTavern doesn't
wait for them (the built-in holds up page load for 5 s and then stops initialising).
See SillyTavern's
[Image Generation docs](https://docs.sillytavern.app/extensions/stable-diffusion/)
for backends, `/imagine` and its options, styles and ComfyUI workflows.

## Layout

```
index.js                  Entry point: built-in check, settings import, src/init.js, prompt LLM panel
manifest.json             Extension manifest (interceptor: IGM_ProcessTriggers)
settings.html …           Templates and style.css (element ids use the igm_ prefix)
prompt-llm.html           Prompt LLM connection panel (kept apart so settings.html matches upstream)
src/
  fork/namespace.js       Hand-written: settings key, template path, interceptor name
  fork/prompt-llm/        Hand-written: prompt LLM connection (settings, messages, client, panel)
  init.js                 Upstream init: slash commands, event wiring, UI bindings
  constants.js            Sources, modes, prompt templates, resolutions
  settings/               Defaults, loading, generic input handlers
  loaders.js              Dispatchers for samplers, models, schedulers, VAEs
  prompt.js               Turns chat context into an image prompt; generatePrompt() calls fork/prompt-llm
  generation.js           generatePicture, sending to the backend, saving media
  sources/<backend>.js    Everything for one backend: loaders, handlers, generate call
  ui.js, styles.js, character-prompts.js, commands.js, utils.js
tools/
  split-upstream/         Splitter that produced src/ from upstream (see docs/UPSTREAM-SYNC.md)
  check-imports.mjs       Checks every import resolves against a SillyTavern checkout
  check_skills.py         Static checks for skills/ (frontmatter, names, links)
  eval-native/            Runs the meta prompts on captured extension requests with local models
docs/
  UPSTREAM-SYNC.md        How to pull in upstream changes
  PERFORMANCE.md          Page load, chat drawing and hang measurements
  reviews/                Dated KASE review reports
  agent-skills/           KASE skill set docs and evaluation rubric (skills live in .claude/skills/)
meta-prompts/             System prompts for the prompt LLM, one per image model family
skills/                   The same knowledge as installable agent skills (image-prompt-*)
reports/                  Research report: prompting and settings per image model family
research_notes/           Source notes behind that report
```

## Development

```bash
npm install
npm run lint                                         # ESLint, including no-undef
npm run check:imports -- /path/to/SillyTavern/public # every named import resolves
```

One missing export stops the whole extension from loading, so run both before
pushing. To pick up upstream changes, see [docs/UPSTREAM-SYNC.md](docs/UPSTREAM-SYNC.md).

## Credits

- [SillyTavern](https://github.com/SillyTavern/SillyTavern): the original Image Generation extension, by Cohee and contributors.
- [Summaryception](https://github.com/Lodactio/Extension-Summaryception): the original idea of a separate connection with these four modes.

## License

[AGPL-3.0](LICENSE), the same as SillyTavern. This is a derivative work of
SillyTavern's built-in Image Generation extension; the original code is
copyright its authors.
