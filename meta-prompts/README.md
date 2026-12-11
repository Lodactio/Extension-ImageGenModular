# Image prompt meta prompts

System prompts for the **Image Prompt LLM Connection** (Image Generation →
Image Prompt LLM Connection → System prompt). Each one makes the prompt LLM
write prompts in the dialect one family of image models wants. The research
behind them is in [`reports/Image model prompting guide.md`](../reports/Image%20model%20prompting%20guide.md)
(sources current as of December 2026).

| File | Models | Prompt format |
|---|---|---|
| [sd-clip.md](sd-clip.md) | SD 1.5, SDXL and its photo/general fine-tunes, Lightning/Turbo/Hyper | ~75 tokens of comma phrases |
| [booru-tags.md](booru-tags.md) | Pony V6, Illustrious, NoobAI, Animagine 4 | Ordered Danbooru tags + the model's quality tags |
| [novelai.md](novelai.md) | NovelAI V4, V4.5, V5 | Danbooru tags with NovelAI emphasis and `Text:` |
| [prose-t5.md](prose-t5.md) | SD 3.5, FLUX.1 (dev, schnell, Krea, Kontext), FLUX.2, Chroma | 40–100 words of concrete prose |
| [chinese-prose.md](chinese-prose.md) | Qwen-Image, Z-Image, HunyuanImage, HiDream, Kolors, Seedream, Wan | 80–200 words of objective prose, text kept in its language |
| [flux-3.md](flux-3.md) | FLUX 3 Image, FLUX 3 Klein, FLUX 3.1 Image | 1–3 sentences the server expands |
| [assistant-apis.md](assistant-apis.md) | gpt-image-2.6/2.5, Nano Banana 3/Pro/2, Grok Imagine 2.0 | Purpose-first brief |
| [midjourney.md](midjourney.md) | Midjourney V8.2 (V7 for `--oref`) | Literal prose + `--` parameters |
| [design-tools.md](design-tools.md) | Ideogram 4.x, Recraft V4.1, Leonardo Phoenix/Lucid | Summary-first prose, typography first |

## How they fit the extension

- They only apply when **Connection** is a Connection Profile, Ollama or an
  OpenAI-compatible API. In Main connection mode the system prompt isn't used.
- The extension sends the LLM's whole reply as the positive prompt, so every
  meta prompt asks for exactly one prompt and never a `NEGATIVE:` line. Each
  file's setup card lists what to put in the extension's own **Negative
  prompt** field instead.
- Turn on **Minimal prompt processing** (Image Generation settings). The
  default cleanup deletes quotes, backslashes and non-Latin characters, which
  breaks quoted in-image text, escaped booru tags and Chinese prompts.
- The **Image Prompt Templates** still choose the subject (yourself, face, me,
  scene, last message, background, free). Every meta prompt tells the LLM to
  follow the template's subject but ignore its formatting instructions, since
  the built-in templates ask for tag lists. Small local models often don't: in
  the [native evaluation](../docs/agent-skills/META-PROMPTS-NATIVE-EVALUATION.md)
  two 3–4B models copied the templates' keyword-list format in two thirds of
  replies. Replace the templates with the subject-only ones listed there
  ([Recommended templates](../docs/agent-skills/META-PROMPTS-NATIVE-EVALUATION.md#recommended-templates)).
  They are shared with Main connection mode, so restore the defaults if you
  switch back to it.
- Some families have choices the LLM can't see (which model, which backend).
  Those files have a line at the top of the prompt to edit.

The same knowledge, packaged as agent skills that also recommend settings, is in
[`skills/`](../skills/README.md).
