# Image Generation — Modular Fork

A modular fork of SillyTavern's built-in **Image Generation** extension. It has
the same backends and commands as the built-in, split into small files so it is
easier to maintain and extend.

**Planned:** a separate LLM connection just for writing image prompts (an ST
Connection Profile, Ollama or any OpenAI-compatible API), so your roleplay
preset's system prompt and samplers stop leaking into image prompts. This is
not implemented yet; see [Status](#status).

## Status

| | |
|---|---|
| Based on | SillyTavern `release` 1.19.1, commit `82b64a4` |
| Image backends | All 24 of upstream's, including Cloudflare Workers AI |
| Own namespace | Done: separate settings, element ids and interceptor (see below) |
| Separate prompt LLM connection | Not started |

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

## Usage

Same as the built-in. See SillyTavern's
[Image Generation docs](https://docs.sillytavern.app/extensions/stable-diffusion/)
for backends, `/imagine` and its options, styles and ComfyUI workflows.

## Layout

```
index.js                  Entry point: built-in check, settings import, then src/init.js
manifest.json             Extension manifest (interceptor: IGM_ProcessTriggers)
settings.html …           Templates and style.css (element ids use the igm_ prefix)
src/
  fork/namespace.js       Hand-written: settings key, template path, interceptor name
  init.js                 Upstream init: slash commands, event wiring, UI bindings
  constants.js            Sources, modes, prompt templates, resolutions
  settings/               Defaults, loading, generic input handlers
  loaders.js              Dispatchers for samplers, models, schedulers, VAEs
  prompt.js               Turns chat context into an image prompt (where the prompt LLM connection will go)
  generation.js           generatePicture, sending to the backend, saving media
  sources/<backend>.js    Everything for one backend: loaders, handlers, generate call
  ui.js, styles.js, character-prompts.js, commands.js, utils.js
tools/
  split-upstream/         Splitter that produced src/ from upstream (see docs/UPSTREAM-SYNC.md)
  check-imports.mjs       Checks every import resolves against a SillyTavern checkout
docs/
  UPSTREAM-SYNC.md        How to pull in upstream changes
  agent-skills/           KASE skill set docs and evaluation rubric (skills live in .claude/skills/)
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
- [Summaryception](https://github.com/Lodactio/Extension-Summaryception): the connection routing that the planned prompt LLM connection builds on.

## License

[AGPL-3.0](LICENSE), the same as SillyTavern. This is a derivative work of
SillyTavern's built-in Image Generation extension; the original code is
copyright its authors.
