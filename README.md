# 🎨 Image Generation — Modular Fork

A modular fork of SillyTavern's built-in Image Generation extension with **isolated LLM connection support** for prompt generation.

**The core problem this solves:** When generating image prompts, the built-in extension uses your main RP connection — meaning your preset's system prompt, temperature, sampler settings, and formatting instructions all get injected into what should be a simple "describe this scene as comma-separated tags" request. This fork lets you define a separate, clean connection exclusively for image prompt generation.

---

## ✨ Features

### 🔗 Isolated Prompt LLM Connection

The headline feature — configure a dedicated LLM endpoint for generating image prompts, completely independent of your main RP connection:

| Connection Mode | Description |
|---|---|
| **Default** | Original behavior — uses your active main API (preset contamination included) |
| **Connection Profile** | Uses a saved ST Connection Profile (still carries preset formatting — use with caution) |
| **Ollama (Local)** | Direct connection to a local Ollama instance — fast, clean, no preset noise |
| **OpenAI Compatible** | Any OpenAI-compatible API (LM Studio, KoboldCPP, vLLM, OpenRouter, text-generation-webui, etc.) |

### 📝 Custom System Prompt

Define exactly what system prompt the prompt-generating LLM receives. The built-in default is a focused tag-generator instruction, but you can customize it for your specific image generation backend (e.g., natural language for DALL-E vs. comma-separated tags for Stable Diffusion).

### 📦 Modular Architecture

The monolithic 5,000+ line `index.js` has been split into focused modules:

```
├── index.js                  → Thin orchestrator (entry point)
├── constants.js              → Enums, sources, defaults, prompt templates
├── connectionutil.js         → Isolated LLM connection routing
├── connection-settings.js    → Connection panel UI wiring
├── prompt-builder.js         → LLM prompt generation with isolation
├── core.js                   → generatePicture, sendGenerationRequest
├── settings.js               → All settings event handlers
├── validation.js             → URL validators, isValidState
├── utils.js                  → Shared helpers
├── sources/                  → One file per image generation backend
│   ├── auto.js               (A1111 / SD.Next / DrawThings / sd.cpp)
│   ├── comfy.js              (ComfyUI standard + RunPod)
│   ├── novel.js              (NovelAI)
│   ├── openai.js             (OpenAI / DALL-E / GPT-Image / Sora)
│   ├── google.js             (Imagen / Veo)
│   └── ... (20+ backends)
└── ui/
    ├── ui.js                 → Buttons, workflow editor, styles
    ├── gallery.js            → Swipes, media attachments
    └── slash-commands.js     → /imagine, /imagine-source, etc.
```

### 🖼️ Full Feature Parity

All 23 image generation backends from the original extension are supported:

- Automatic1111 / SD WebUI
- SD.Next (Vladmandic)
- stable-diffusion.cpp
- DrawThings
- ComfyUI (Standard + RunPod Serverless)
- NovelAI
- OpenAI (DALL-E 2/3, GPT-Image 1/1.5/2, Sora 2)
- AIMLAPI
- Stability AI
- Hugging Face Inference
- TogetherAI
- Pollinations
- Chutes
- Electron Hub
- NanoGPT
- Black Forest Labs (BFL / Flux)
- fal.ai
- xAI (Grok Imagine)
- Google (Imagen 3/4, Veo 2/3)
- Z.AI (CogView, GLM-Image, CogVideoX, Viduq1)
- OpenRouter
- Cloudflare Workers AI
- Stable Horde
- SillyTavern Extras (legacy)

---

## 📦 Installation

### Prerequisites

- **SillyTavern** version **1.17.0** or later
- **Git** installed on your system

### Method 1: Install from URL (Recommended)

1. Open SillyTavern
2. Go to **Extensions** → **Install Extension**
3. Paste the repository URL:
   ```
   https://github.com/Lodactio/Extension-ImageGenModular
   ```
4. Click **Save**
5. **Disable the built-in Image Generation extension** (Extensions → Manage Extensions → uncheck "Image Generation")
6. Reload SillyTavern

### Method 2: Manual Installation

```bash
cd SillyTavern/data/default-user/extensions/
git clone https://github.com/Lodactio/Extension-ImageGenModular.git
```

Then disable the built-in Image Generation extension and reload SillyTavern.

> **⚠️ IMPORTANT:** You must disable the built-in "Image Generation" extension before using this fork. Running both simultaneously will cause conflicts — duplicate slash commands, duplicate UI buttons, and unpredictable behavior.

---

## ⚙️ Configuration

### Setting Up the Prompt LLM Connection

1. Open the **Extensions** panel
2. Find **Image Generation (Modular Fork)**
3. Expand the **🔗 Prompt LLM Connection** section
4. Choose your connection source:

#### Option A: Ollama (Recommended for Local)

Best for: Fast, free, completely isolated local inference.

1. Set **Connection Source** to `Ollama (Local)`
2. Enter your Ollama URL (default: `http://localhost:11434`)
3. Click the **🔄 Refresh** button to load available models
4. Select a model (recommended: `llama3.1:8b`, `gemma2:9b`, or `phi3:mini`)

> **Note:** Requires either:
> - `enableCorsProxy: true` in your SillyTavern `config.yaml`, **OR**
> - The `OLLAMA_ORIGINS=*` environment variable set on your Ollama instance

#### Option B: OpenAI Compatible

Best for: LM Studio, KoboldCPP, vLLM, text-generation-webui, OpenRouter, or any OpenAI-compatible endpoint.

1. Set **Connection Source** to `OpenAI Compatible`
2. Enter the **Endpoint URL** (e.g., `http://localhost:1234/v1`)
3. Enter an **API Key** if required (cloud services)
4. Enter the **Model Name** (e.g., `llama-3.1-8b`, `gpt-4o-mini`)
5. Click **Test Connection** to verify

> **Tip:** Local endpoints (localhost) require `enableCorsProxy: true` in `config.yaml`. Cloud APIs (OpenRouter, etc.) work without the proxy.

#### Option C: Connection Profile

1. Set **Connection Source** to `Connection Profile`
2. Select a profile from the dropdown

> **⚠️ Warning:** Connection Profiles still inject their preset formatting into requests. For truly clean image prompts, prefer **Ollama** or **OpenAI Compatible** instead. If you must use a profile, choose one with a minimal/empty preset.

### Customizing the System Prompt

The **Image Prompt System Prompt** field lets you define what instruction the LLM receives when generating image prompts. Leave it empty to use the built-in default:

> *"You are an image prompt generator. Given a description or conversation context, output ONLY a detailed comma-separated list of visual descriptive tags. Do not write prose, sentences, or dialogue. Do not include non-visual qualities (personality, feelings, smells, sounds). Focus on: subject, appearance, clothing, pose, expression, setting, lighting, composition, art style."*

**Examples of custom system prompts:**

For **DALL-E / GPT-Image** (prefers natural language):

```
You are an image prompt writer. Given a scene description, write a single detailed paragraph
describing the image in natural language. Include subject, setting, lighting, mood, composition,
and artistic style. Write as if describing a photograph or painting to an artist.
```

For **Stable Diffusion / Flux** (prefers tags):

```
You are a Stable Diffusion prompt generator. Output ONLY comma-separated tags.
Include: subject description, appearance details, clothing, pose, expression,
background/setting, lighting, camera angle, art style (e.g., "digital art",
"photorealistic", "anime style"). Use booru-style tags where appropriate.
Never write full sentences.
```

For **NovelAI** (prefers weighted tags):

```
You are a NovelAI image prompt generator. Output comma-separated tags using
NAI formatting. Use {curly braces} for emphasis and [square brackets] to
de-emphasize. Include: subject, appearance, clothing, pose, setting, quality
tags (masterpiece, best quality). Use danbooru-style tags.
```

---

## 🔧 Slash Commands

All original slash commands are preserved with full compatibility:

### `/imagine` (aliases: `/sd`, `/img`, `/image`)

Generate an image from a trigger word or free-form prompt.

```
/imagine you            → Character portrait
/imagine me             → User portrait
/imagine face           → Character face close-up
/imagine scene          → Full scenario description
/imagine last           → Last message visualization
/imagine raw_last       → Raw last message (no LLM processing)
/imagine background     → Scene background
/imagine a cute cat     → Free-form prompt
```

**Named arguments:**

| Argument | Type | Description |
|---|---|---|
| `quiet` | boolean | Don't post image to chat |
| `gallery` | boolean | Save to character gallery (default: true) |
| `negative` | string | Additional negative prompt |
| `edit` | boolean | Review/edit prompt before generation |
| `extend` | boolean | Auto-extend free prompts with LLM |
| `multimodal` | boolean | Use multimodal captioning (portraits) |
| `seed` | number | Random seed (-1 for random) |
| `width` | number | Image width |
| `height` | number | Image height |
| `steps` | number | Sampling steps |
| `cfg` | number | CFG scale |
| `model` | string | Model override |
| `sampler` | string | Sampler override |
| `scheduler` | string | Scheduler override |

### `/imagine-source` (aliases: `/sd-source`, `/img-source`)

Get or set the image generation backend:

```
/imagine-source comfy
/imagine-source auto
```

### `/imagine-style` (aliases: `/sd-style`, `/img-style`)

Get or set the active style preset:

```
/imagine-style MyAnimeStyle
```

### `/imagine-comfy-workflow` (alias: `/icw`)

Change the active ComfyUI workflow:

```
/imagine-comfy-workflow MyWorkflow.json
```

---

## 🛠️ Development

### Building from the Original Source

If you want to regenerate the modular structure from a newer version of the built-in extension:

```bash
# Clone this repo
git clone https://github.com/Lodactio/Extension-ImageGenModular.git
cd Extension-ImageGenModular

# Place the source files
cp /path/to/SillyTavern/public/scripts/extensions/stable-diffusion/index.js ./scripts/original-index.js
cp /path/to/Summaryception/connectionutil.js ./scripts/original-connectionutil.js

# Run the splitter
node scripts/split-sd-extension.js \
  --input ./scripts/original-index.js \
  --connectionutil ./scripts/original-connectionutil.js \
  --output ./src
```

### Project Structure

```
Extension-ImageGenModular/
├── manifest.json               ← ST extension manifest
├── package.json                ← Dev tooling config
├── README.md                   ← You are here
├── LICENSE                     ← AGPL-3.0
├── index.js                    ← Entry point
├── style.css                   ← All styles
├── settings.html               ← Settings UI template
├── button.html                 ← Wand button template
├── dropdown.html               ← Wand dropdown template
├── constants.js                ← Enums, sources, defaults
├── connectionutil.js           ← Isolated LLM routing
├── connection-settings.js      ← Connection UI wiring
├── prompt-builder.js           ← Prompt generation
├── core.js                     ← Main pipeline
├── settings.js                 ← Event handlers
├── validation.js               ← Validators
├── utils.js                    ← Shared helpers
├── sources/                    ← Backend modules
│   ├── auto.js
│   ├── comfy.js
│   ├── novel.js
│   ├── openai.js
│   ├── horde.js
│   ├── stability.js
│   ├── huggingface.js
│   ├── togetherai.js
│   ├── pollinations.js
│   ├── chutes.js
│   ├── electronhub.js
│   ├── nanogpt.js
│   ├── bfl.js
│   ├── falai.js
│   ├── xai.js
│   ├── google.js
│   ├── zai.js
│   ├── openrouter.js
│   ├── workersai.js
│   ├── aimlapi.js
│   └── extras.js
├── ui/
│   ├── ui.js
│   ├── gallery.js
│   └── slash-commands.js
└── scripts/
    └── split-sd-extension.js   ← Dev tool: source splitter
```

### Adding a New Image Generation Backend

One of the key benefits of the modular architecture — adding a new backend is just a new file:

```javascript
// sources/my-new-source.js

import { sources } from '../constants.js';

/**
 * Generate an image using MyNewSource API.
 * @param {string} prompt - The positive prompt
 * @param {string} negativePrompt - The negative prompt
 * @param {AbortSignal} signal - Cancellation signal
 * @returns {Promise<{format: string, data: string}>}
 */
export async function generateMyNewSourceImage(prompt, negativePrompt, signal) {
    const result = await fetch('/api/sd/mynewsource/generate', {
        method: 'POST',
        headers: getRequestHeaders(),
        signal: signal,
        body: JSON.stringify({
            prompt,
            negative_prompt: negativePrompt,
            // ... your parameters
        }),
    });

    if (result.ok) {
        const data = await result.json();
        return { format: 'png', data: data.image };
    }

    throw new Error(await result.text());
}

export async function loadMyNewSourceModels() {
    // Return array of { value: string, text: string }
    return [
        { value: 'model-v1', text: 'My Model v1' },
    ];
}
```

Then register it in `constants.js` (add to `sources` object) and `core.js` (add cases to the dispatch switch).

---

## 🤔 FAQ

### Q: Can I use this alongside the built-in Image Generation extension?

**No.** You must disable the built-in extension first. They register the same slash commands (`/imagine`, `/sd`) and the same global trigger processor (`SD_ProcessTriggers`), so running both will cause conflicts.

### Q: Will my existing image generation settings be preserved?

**Yes.** This extension reads from and writes to the same `extension_settings.sd` object as the built-in extension. Your saved sources, models, styles, character prompts, and all other settings carry over seamlessly.

### Q: Do I need a separate LLM just for image prompts?

**No.** If you set the Connection Source to "Default," this extension behaves identically to the original — it uses your main API connection for prompt generation. The isolated connection is opt-in.

That said, even a tiny model (3B–8B parameters) works great for image prompt generation. It's a simple task — the LLM just needs to extract visual details from context and output tags.

### Q: Why not just use a Connection Profile with an empty preset?

You can! But there are downsides:

- You still need to create and maintain a separate profile
- Profiles still inject some formatting (instruct template, etc.)
- You can't customize the system prompt independently

The **Ollama** and **OpenAI Compatible** modes give you complete control — you define exactly what system prompt, temperature, and max tokens the prompt-generating LLM uses, with zero interference from your RP setup.

### Q: What model should I use for image prompt generation?

Something small and fast. Image prompt generation is a simple task — you don't need a 70B model. Recommendations:

| Model | Speed | Quality | Notes |
|---|---|---|---|
| `llama3.1:8b` | ⚡⚡⚡ | ★★★★ | Best balance of speed and quality |
| `gemma2:9b` | ⚡⚡⚡ | ★★★★ | Excellent at following formatting instructions |
| `phi3:mini` | ⚡⚡⚡⚡ | ★★★ | Fastest, good enough for tags |
| `qwen2.5:7b` | ⚡⚡⚡ | ★★★★ | Strong instruction following |
| `gpt-4o-mini` | ⚡⚡ | ★★★★★ | Best quality, but costs money |

### Q: I'm getting CORS errors with Ollama/local endpoints.

Add `enableCorsProxy: true` to your SillyTavern `config.yaml` and restart the server. Alternatively, set the `OLLAMA_ORIGINS=*` environment variable on your Ollama instance.

---

## 🙏 Credits

- **[SillyTavern](https://github.com/SillyTavern/SillyTavern)** — The original Image Generation extension by Cohee and contributors
- **[Summaryception](https://github.com/Lodactio/Extension-Summaryception)** — The `connectionutil.js` isolated connection routing system
- All image generation backend developers and API providers

---

## 📄 License

[AGPL-3.0](LICENSE) — Same as SillyTavern itself.

This is a derivative work of SillyTavern's built-in Image Generation extension. All original code is copyright its respective authors under the AGPL-3.0 license.# Extension-ImageGenModular
