# Prompting and settings for closed big-lab image APIs (OpenAI, Google, xAI), as of 11 December 2026

**Main finding: the model lineup named in the assignment is mostly out of date.** As of 11 Dec 2026:
- DALL-E 2 and DALL-E 3 are shut down (12 May 2026).
- gpt-image-1 is shut down (23 Oct 2026).
- gpt-image-1.5, gpt-image-1-mini and chatgpt-image-latest are shut down (1 Dec 2026).
- gpt-image-2 is deprecated and shuts down on 10 Feb 2027.
- All Imagen models (3 and 4, including Fast and Ultra) are shut down.
- The current models are:
  - **OpenAI:** `gpt-image-2.6-sunburst` / `gpt-image-2.6-flare`, and `gpt-image-2.5-sunburst` / `-flare`.
  - **Google:** Nano Banana 3 (`gemini-nano-banana-3`), Nano Banana 2.1, Nano Banana 2 (`gemini-3.1-flash-image`), Nano Banana 2 Lite (`gemini-3.1-flash-lite-image`), Nano Banana Pro (`gemini-3-pro-image`), and the legacy `gemini-2.5-flash-image`.
  - **xAI:** `grok-imagine-image-2.0`.

The doc sites have moved. platform.openai.com now redirects to developers.openai.com. ai.google.dev's image page redirects to aistudio.google.com/docs. docs.x.ai redirects to docs.grok.com. Every page was fetched on 2026-12-11. Several pages were long and were read in chunks, so some sections were missed (see Gaps).

## 1. Which models are current, and which are deprecated (December 2026)

### Takeaway
Anything built on DALL-E 3, gpt-image-1/1.5/mini, Imagen 3/4 or grok-2-image needs to move to a current model.
- **OpenAI:** gpt-image-2.6 (Sunburst for detail and edits, Flare for speed). gpt-image-2 is still live until 10 Feb 2027.
- **Google:** Nano Banana 3 for new projects. Nano Banana Pro for premium text rendering and complex instructions. Nano Banana 2 Lite for cheap and fast work.
- **xAI:** grok-imagine-image-2.0.

### Cited Findings
**OpenAI deprecations table** ([OpenAI Deprecations](https://developers.openai.com/api/docs/deprecations.md)):

| Model | Notice | Shutdown | Replacement |
|---|---|---|---|
| dall-e-2, dall-e-3 | 14 Nov 2025 | 12 May 2026 | — |
| gpt-image-1 | 22 Apr 2026 | 23 Oct 2026 | gpt-image-2.5-sunburst or -flare |
| gpt-image-1-mini; gpt-image-1.5 (incl. gpt-image-1.5-2025-12-16); chatgpt-image-latest | 2 Jun 2026 | 1 Dec 2026 | gpt-image-2.6-sunburst or -flare |
| gpt-image-2 (incl. gpt-image-2-2026-04-21) | 10 Nov 2026 | 10 Feb 2027 | gpt-image-2.6-sunburst or -flare |

**Other OpenAI facts**
- The image generation guide says: "GPT Image models prior to `gpt-image-2` have shut down." It keeps the earlier models only for historical comparison — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- gpt-image-2 was released on 21 Apr 2026 (snapshot gpt-image-2-2026-04-21) — [OpenAI community announcement](https://community.openai.com/t/introducing-gpt-image-2-available-today-in-the-api-and-codex/1379479/1); snapshot name also in [OpenAI Deprecations](https://developers.openai.com/api/docs/deprecations.md)
- Flare is the speed-focused model. Sunburst is the detail-focused model, intended for complex tasks and precise edits — [OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)
- GPT-Image-2.6 (Sunburst and Flare) adds complexity control, markup-guided edits, SVG output and animated GIF output in the Image API — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- The DALL-E 3 model page says the model was removed from the API. Calls that name the old models now fail; they do not fall back to a newer model — [OpenAI DALL-E 3 model page](https://developers.openai.com/api/docs/models/dall-e-3.md); [ModelsLab migration note](https://modelslab.com/blog/image-generation/dalle3-api-deprecated-migration-guide-developers-2026) (secondary)
- GPT Image models may require API Organization Verification — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)

**Google**
- The Nano Banana lineup, per the AI Studio image-generation docs ([Gemini API image generation](https://aistudio.google.com/docs/image-generation)):
  - Nano Banana 3 (`gemini-nano-banana-3`): "use for new projects". Supports 1K, 2K, 4K and 8K output.
  - Nano Banana 2.1 (`gemini-nano-banana-2.1`): 1K, 2K and 4K.
  - Nano Banana 2 Lite (`gemini-3.1-flash-lite-image`): fastest and cheapest. Not optimised for multiple references or multi-turn editing.
  - Nano Banana 2 (`gemini-3.1-flash-image`): previous generation. Adds 512px output.
  - Nano Banana Pro (`gemini-3-pro-image`): premium. Uses advanced reasoning for complex instructions and text rendering.
  - Nano Banana (`gemini-2.5-flash-image`): legacy. Google recommends migrating to 2 Lite.
- The page gives no formal deprecation dates for the Gemini image models.
- The docs say: "Imagen is shut down and no longer available through the Gemini API" — [Gemini API image generation](https://aistudio.google.com/docs/image-generation)
- Imagen shutdown date and replacement models ([Firebase AI Logic: Migrate from Imagen](https://firebase.google.com/docs/ai-logic/imagen-models-migration)):
  - All Imagen models shut down on **17 Aug 2026**, on both the Gemini Developer API and Vertex/Agent Platform.
  - imagen-4.0-fast-generate-001 → gemini-nano-banana-3 with thinking MINIMAL.
  - imagen-4.0-generate-001 → nano-banana-3 with thinking HIGH.
  - imagen-4.0-ultra-generate-001 → gemini-3-pro-image.
  - imagen-3.0-capability-001 → nano-banana-3.
- **Conflict on the Imagen date.** An earlier search snippet of the same Firebase page, and a DEV post, gave 24 Jun 2026. A Google forum post cited 30 Jun 2026 for Vertex Imagen 4. The fetched Firebase page now says 17 Aug 2026. Either way the date has passed — [DEV post](https://dev.to/akaranjkar08/imagen-3-4-shut-down-june-24-migrate-to-gemini-image-2026-1h87); [Google Dev forum](https://discuss.google.dev/t/imagen-4-0-deprecation-and-canada-hosted-alternatives/342923)

**xAI**
- The xAI image guide now lists `grok-imagine-image-2.0` for image generation and editing. It does not mention grok-2-image, grok-imagine-image or a pro variant — [xAI image generation guide](https://docs.grok.com/docs/guides/image-generations)
- grok-imagine-image-2.0 takes text and image input and outputs images. It supports the Batch API, is rate-limited to 6 requests per second, and runs in us-east-1 and us-west-2 — [xAI model page](https://docs.grok.com/developers/models/grok-imagine-image-2.0)

### Inferences
- When a user picks a model, map old names to new ones:
  - "DALL-E 3", "gpt-image-1", "gpt-image-1.5" → gpt-image-2.6 (Sunburst for quality and edits, Flare for speed).
  - "Imagen 4 Fast" → Nano Banana 3 at minimal thinking.
  - "Imagen 4" → Nano Banana 3 at high thinking.
  - "Imagen 4 Ultra" → Nano Banana Pro.
  - "Nano Banana" → Nano Banana 3 (or 2 Lite if cost matters most).
  - "Aurora" or "grok-2-image" → grok-imagine-image-2.0.
- Treat gpt-image-2 as legacy now, because it shuts down in February 2027.

### Gaps
- There is no official xAI deprecation notice for grok-2-image or for Aurora / grok-imagine-image 1.0. They are simply missing from the current docs.
- There are no formal deprecation dates for gemini-2.5-flash-image or gemini-3-pro-image.
- The fetched Vertex AI deprecations page did not list the image models at all.
- The model names "gpt-image-2.5/2.6 Sunburst/Flare" and "Nano Banana 3/2.1" appear only in the fetched docs. I did not cross-check them against launch blog posts.

## 2. Official prompting guidance by model

### Takeaway
Every provider now says the same thing: write natural-language descriptions of the scene, not keyword lists. State the purpose or intended use first. Give the composition, lighting, materials and camera in words, and use labelled sections for complex briefs. For text in the image, put the exact wording in quotes and say where it goes and what typography to use. Give exclusions as positive descriptions, or pair them with positive instructions.

### Cited Findings
**OpenAI (GPT-Image-2.5 and 2.6 prompting guide)** ([OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting))

*Structure and wording*
- Start by defining the result: the subject, the intended use (product photo, ad, diagram), the composition, the aspect ratio and any placement constraints.
- For complex requests, use labelled sections such as scene, subject, details, style and constraints. Any consistent format works.
- Describe visible properties: materials, lighting, colours, medium, framing and texture.
- For photorealism, say "photorealistic" or "real photograph" directly. Treat camera specs such as "50mm lens" as cues for how the image should look, not as an exact physical simulation.
- Mood words alone are weak. For wide, cinematic, low-light or neon scenes, spell out the scale, atmosphere and colour.
- For people, give the framing (e.g. "full body visible, feet included"), the gaze, and how they interact with objects.
- Use short prompts when the design is open. Use detailed prompts when the layout, text and style are already decided.

*Text rendering*
- Put required text in quotation marks, and say where it goes and what typography to use.
- Spell unusual words or brand names letter by letter.
- Say how many times the text should appear, and add "no extra text".
- Use quality `high` or above for dense or small text. Use landscape sizes for slides and charts.
- Include every number and label in the prompt.

*Exclusions, consistency and transparency*
- The guide's examples use explicit exclusions such as "no watermarks", "no logos", "no extra text" and "avoid cinematic lighting / dramatic color grading".
- Pair each exclusion with a positive instruction, e.g. "fully transparent background" rather than only "no backdrop".
- Character and series consistency:
  1. Build a reference image with a full description (outfit, proportions, palette, personality).
  2. In later prompts, repeat the defining details and add "do not redesign the character".
  3. Change only the environment and action.
- Transparent cutouts: ask for isolation in the prompt and set `background="transparent"`. A drawn checkerboard is not real transparency.

**OpenAI cookbook guide for gpt-image-1.5 (historical, model now shut down)**
- The cookbook has a gpt-image-1.5 prompting guide with patterns for infographics, photorealism, world knowledge, logos and editing. A later cookbook guide (April 2026) recommends gpt-image-2 for new work — [OpenAI Cookbook gpt-image-1.5 guide](https://developers.openai.com/cookbook/examples/multimodal/image-gen-1.5-prompting_guide)

**Google Nano Banana (Gemini image) prompting** ([Gemini API image generation](https://aistudio.google.com/docs/image-generation))

*Templates by image type*
- **Photorealistic:** "Describe a scene in rich detail. The more specific you are, the more control you have." The template covers shot type, subject, setting, lighting, camera angle and lens.
- **Stylised illustrations and stickers:** give the art style, subject and medium, plus outlines, shading and colour. For a transparent background on nano-banana-3, set `response_format.background="transparent"` (PNG only).
- **Text in images:** give the exact text, describe the font style and the overall design. Google recommends Gemini 3 Pro Image for professional assets.
- **Product mockups:** cover the product, background surface, lighting setup, camera angle and the feature to highlight.
- **Minimalist:** one subject, off-centre, on an empty background with room left for text overlays, in soft diffused light.
- **Sequential art:** ask for a multi-panel comic or storyboard in a named art style. Google recommends Gemini 3 Pro or 3.1 Flash Image for this.

*General best practices*
- Be hyper-specific about materials, textures and forms.
- State the context and intent (the purpose of the image).
- Iterate with follow-up prompts that change one thing at a time.
- Build complex scenes in steps: background, then foreground, then the focal object.
- Use **semantic negative prompts**: describe what should be there, e.g. "empty, deserted street" rather than "no cars".
- Control the camera with photographic terms: wide-angle, macro, low-angle.
- If you want text in the image, generate the text first, then ask for the image that contains it.
- Performance is best in English, Japanese, Korean and Chinese (zh-CN), among others.

**Imagen (shut down)**
- Negative prompts were a "legacy feature" that Imagen 3 and Imagen 4 no longer supported — [Firebase migration guide](https://firebase.google.com/docs/ai-logic/imagen-models-migration)

**xAI**
- The image guide has no prompting tips — [xAI image generation guide](https://docs.grok.com/docs/guides/image-generations)

### Inferences
- A prompt template that works for both OpenAI and Gemini:
  1. Intended use and format.
  2. Subject.
  3. Setting and environment.
  4. Composition, framing and camera.
  5. Lighting and colour.
  6. Style or medium.
  7. Exact text in quotes, with its placement and font.
  8. Constraints or exclusions, phrased positively.
- Use full sentences, not comma-separated tags, especially for Gemini.
- For Grok, no official guidance exists. The same natural-language template is a reasonable default, but it is unverified.

### Gaps
- I did not find official xAI or Grok prompting guidance.
- I did not re-fetch the Vertex Imagen prompt guide (cloud.google.com/vertex-ai/generative-ai/docs/image/img-gen-prompt-guide), because Imagen is shut down.
- I did not read the cookbook's gpt-image-1.5 guide in full.

## 3. Automatic prompt rewriting

### Takeaway
OpenAI rewrites prompts only when you use the Responses API image tool: the main chat model writes a `revised_prompt`. Calling the Image API directly avoids that LLM rewrite. Imagen's `enhancePrompt` went away with Imagen. Gemini image models have no documented rewrite switch, only a thinking level. xAI's revised-prompt behaviour is not documented in the current guide.

### Cited Findings
- In the Responses API, the mainline model (e.g. gpt-5.5) may rewrite your prompt. The rewritten text is returned as `revised_prompt` on the image_generation_call — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- GPT-Image-2.6's `complexity` parameter (`low`, `medium`, `high`; default `high`) controls how much the model plans before it renders. Lower complexity suits focused edits. Higher complexity helps dense text and complex layouts, but adds latency and can introduce unwanted changes — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation); [OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)
- Gemini's `thinking_level` (minimal, medium, high) trades quality against latency. Thinking produces interim "thought images" that are not charged — [Gemini API image generation](https://aistudio.google.com/docs/image-generation)
- The Imagen-to-Gemini migration guide does not map `enhancePrompt` — [Firebase migration guide](https://firebase.google.com/docs/ai-logic/imagen-models-migration)

### Inferences
- To stop OpenAI from rewriting your prompt, call `/v1/images/generations` or `/v1/images/edits` directly instead of the Responses tool.
- For focused edits, set `complexity="low"` on 2.6 to limit how much the model reinterprets the prompt.
- Background, not verified in this session: DALL-E 3 always rewrote prompts and returned `revised_prompt`. OpenAI's well-known workaround was to prefix the prompt with "I NEED to test how the tool works with extremely simple prompts. DO NOT add any detail, just use it AS-IS:". This is moot now that DALL-E 3 is shut down.

### Gaps
- No official source says whether grok-imagine-image-2.0 rewrites prompts or returns `revised_prompt`. The current guide and the model page are silent; grok-2-image used to return it.

## 4. Negative prompts

### Takeaway
None of the current models has a negative-prompt parameter. For Gemini, describe what should be there instead ("semantic negative prompts"). For OpenAI, explicit "no X" lines in the prompt do work, and they work better when paired with a positive description of what you want.

### Cited Findings
- Imagen 3 and 4 dropped `negativePrompt`, and Nano Banana does not support it — [Firebase migration guide](https://firebase.google.com/docs/ai-logic/imagen-models-migration)
- For Gemini, use semantic negative prompts: "empty, deserted street" instead of "no cars" — [Gemini API image generation](https://aistudio.google.com/docs/image-generation)
- For OpenAI, use "no extra text", "no watermarks", "do not change / do not redesign", always paired with positive instructions — [OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)

### Inferences
- If an app has a "negative prompt" field, fold its contents into the main prompt for these models:
  - For Gemini, rewrite each item as a positive description.
  - For OpenAI, add a short "Constraints: no …" line plus the positive alternative.

### Gaps
- xAI does not document whether negative prompts are supported. No `negative_prompt` parameter was seen.

## 5. API parameters and valid values

### Takeaway
- **OpenAI 2.5/2.6:** flexible sizes, quality up to `max`, transparent backgrounds, png/jpeg/webp output (plus SVG/GIF on 2.6), `moderation` auto or low, and `complexity` on 2.6.
- **Gemini:** set aspect ratio and size ("1K", "2K", "4K", "8K", uppercase K). One image per request. nano-banana-3 defaults to 16:9 and returns JPEG.
- **xAI:** up to 10 images per request, 1K or 2K resolution, $0.04 per image.

### Cited Findings
**OpenAI: generation parameters**

*Size*
- Recommended sizes: 1024x1024, 1536x1024 and 1024x1536, or `auto`.
- Custom sizes on 2.5/2.6 and gpt-image-2:
  - edges must be multiples of 16, with no edge over 3840 px;
  - aspect ratio between 1:3 and 3:1;
  - total pixels between 655,360 and 8,294,400.
- 2.5 output above 2560x1440 (about 3.69 MP) is experimental. gpt-image-2's popular sizes include 2048x2048 and 3840x2160.
- Sources: [Image generation guide](https://developers.openai.com/api/docs/guides/image-generation); [Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)

*Other generation parameters* ([Image generation guide](https://developers.openai.com/api/docs/guides/image-generation); [Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting))

| Parameter | Valid values and notes |
|---|---|
| `quality` | 2.5/2.6: `auto` (default), `low`, `medium`, `high`, `xhigh`, `max`. gpt-image-2: low, medium, high, auto. Use `xhigh`/`max` only if they fix an unmet requirement. |
| `complexity` | 2.6 only: low, medium, high (default high). |
| `background` | auto, opaque, transparent. Transparent needs png or webp. |
| `output_format` | png (default), jpeg, webp. 2.6 also offers svg (with n=1, no streaming) and gif (with `frame_count` and `frame_duration_ms`). JPEG is faster than PNG. |
| `output_compression` | 0–100, jpeg and webp only. |
| `input_fidelity` | Omit on gpt-image-2 and 2.6 (edits). gpt-image-2 always processes input images at high fidelity. |
| `moderation` | `auto` (default) or `low`. |
| `n` | Number of images; default 1. |
| `partial_images` | 0–3 for streaming; each costs +100 output tokens. |
| `safety_identifier` | Replaces the deprecated `user` parameter; at most 128 characters. |
| Responses tool `action` | auto, generate, edit. |

**OpenAI: pricing**
- GPT-Image-2.5: $8 per million image input tokens ($2 cached), $30 per million image output tokens, $5 per million text input tokens ($1.25 cached).
- GPT-Image-2.6: $30 per million output tokens.
- Cached pricing applies only to the Responses API tool.
- gpt-image-2 per-image output (low / medium / high):
  - square: $0.006 / $0.053 / $0.211
  - portrait or landscape: $0.005 / $0.041 / $0.165
- Complex prompts can take up to 2 minutes.
- Source: [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)

**Gemini parameters** ([Gemini API image generation](https://aistudio.google.com/docs/image-generation); [Firebase migration guide](https://firebase.google.com/docs/ai-logic/imagen-models-migration))

*Where the settings live*
- The current docs set image output through `response_format`, with fields `type`, `mime_type`, `aspect_ratio`, `image_size` and `background`.
- The Firebase migration guide still says `ImageConfig` inside `GenerationConfig`. The SDK surfaces appear to differ.
- Thinking is set with `thinking_level`.

*Aspect ratios*
- Nano Banana 3, 2.1 and 3.1 Flash: 1:1, 1:4, 1:8, 2:3, 3:2, 3:4, 4:1, 4:3, 4:5, 5:4, 8:1, 9:16, 16:9, 21:9.
- 2.5 Flash Image and 3 Pro Image do not list 1:4, 1:8, 4:1 or 8:1.

*Sizes and tokens per 1:1 image*

| Model | Sizes | Tokens |
|---|---|---|
| Nano Banana 3 | 1K / 2K / 4K / 8K | 1120 / 1680 / 3780 / 11340 |
| Nano Banana 2.1 | 1K / 2K / 4K | 1120 / 1680 / 2520 |
| 3.1 Flash Image | 512 / 1K / 2K / 4K | 747 / 1120 / 1680 / 2520 |
| 3 Pro Image | 1K / 2K / 4K | 1120 / 1120 / 2000 |
| 2.5 Flash Image | fixed, about 1 MP | 1290 |

- Default size is 1K. Lowercase "k" is rejected.
- 8K needs `v1beta` and a client timeout of at least 300 s. 16:9 at 8K is 10880x6120.

*Defaults and unsupported settings*
- One image per request; `numberOfImages` and candidate count do not substitute.
- `personGeneration` is not supported; people are allowed by default.
- Output is always SynthID-watermarked.
- nano-banana-3 returns JPEG (older models return PNG). Transparency requires PNG; transparency with JPEG gives a 400 error.
- nano-banana-3 defaults to 16:9, or infers the ratio from the prompt.
- On nano-banana-3, `temperature` and `top_p` are deprecated for images.
- Do not set `max_output_tokens`.
- The model "won't always follow the exact number of image outputs" requested.

**xAI parameters**
- Up to 10 images per request. Aspect ratio, resolution and response format are configurable, but the guide lists no values. Edits accept up to 5 source images, as URLs or base64 data URIs. Images are priced at a flat rate per image, whatever the prompt length; edits are billed for both input and output — [xAI image generation guide](https://docs.grok.com/docs/guides/image-generations)
- Price: $0.04 per output image; rate limit 6 requests per second — [xAI model page](https://docs.grok.com/developers/models/grok-imagine-image-2.0)
- Secondary sources:
  - Resolution is 1K or 2K.
  - Aspect ratios include 1:1 (default), 2:1, 1:2, 9:19.5, 19.5:9, 9:20 and 20:9.
  - Edit output dimensions follow the first reference image.
  - Some xAI pages show tiered pricing: $0.01 per input image; output $0.04 (1K low) to $0.08 (2K medium). This conflicts with the flat $0.04.
  - Sources: [WaveSpeed blog](https://wavespeed.ai/blog/ai-models/grok-imagine-image-2-0-api/); [tech-insider](https://tech-insider.org/grok-imagine-image-2-api-setup-2026/)

### Inferences
**Recommended OpenAI defaults**
- Model: gpt-image-2.6-flare for general use, -sunburst for text-heavy work or edits.
- quality: `medium`, or `high` for text and diagrams.
- size: 1024x1536 for portrait, 1536x1024 for landscape, 1536x864 for slides.
- output_format: jpeg for speed, png for transparency.
- Leave `moderation` at auto unless low is justified.

**Recommended Gemini defaults**
- Model: nano-banana-3.
- Always set the aspect ratio explicitly.
- image_size "2K" (uppercase K).
- thinking: minimal for speed, high for complex layouts.

### Gaps
- Per-image Gemini pricing was not in the sections I read.
- The official xAI list of `aspect_ratio` and `resolution` values was not found; the values above come from third parties.
- The exact `quality` values for xAI are not documented.

## 6. Editing, multi-turn, and character consistency

### Takeaway
- **OpenAI:** the edits endpoint takes multiple reference images. Masks work as guidance from the prompt, not as exact pixel boundaries, and apply to the first image. 2.5/2.6 add markup overlays. For multi-turn work, use `previous_response_id`.
- **Gemini:** multi-turn editing via `previous_interaction_id`. Up to 14 references (role limits vary by model). nano-banana-3 supports hard binary masks.
- **xAI:** up to 5 source images per edit.

### Cited Findings
**OpenAI editing**
- "Masking with GPT Image is entirely prompt-based." The mask guides the model but the result may not match its shape exactly. The mask applies to the first input image.
- Markup-guided edits (2.5 and 2.6):
  - The annotation is a transparent PNG with the same pixel dimensions as the first image.
  - Each image is at most 16,777,216 pixels; the annotation file is at most 50 MB.
  - Markup cannot be combined with `mask`.
- Multi-turn: use `previous_response_id`, or pass the image_generation_call ID.
- Sources: [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation); [OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)

**OpenAI editing prompts** ([OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting))
- Say "change only X", then list what must stay: identity, geometry, layout, lighting, labels and background.
- With several references, give each one a role by number ("image 1 is the scene, image 2 is the subject").
- Ask for one change per turn, and restate the constraints if the result drifts.
- For regions that must stay pixel-identical, composite the edit into the original yourself.
- To keep a person's identity, name the facial features, proportions and pose that must not change.

**Gemini editing**
- Up to 14 reference images. Per-model role limits:
  - nano-banana-3, 2.1 and 3.1 Flash: 10 objects and 4 characters.
  - 3 Pro Image: 6 objects, 5 characters and 3 style references; 5 with high fidelity, 14 in total.
  - 2.5 Flash Image: works best with up to 3 inputs.
- Multi-turn editing is the recommended way to iterate. `previous_interaction_id` avoids re-uploading images.
- Hard mask editing on nano-banana-3 (v1beta):
  - binary PNG the same size as the base image;
  - white pixels can be edited, black pixels are preserved;
  - at least one white pixel is required.
- Editing tips:
  - Keep the source aspect ratio.
  - Name the elements to change, and say everything else (including the camera angle) stays the same.
  - Describe faces or logos explicitly so they are protected.
  - Style transfer: name the target style and the composition to keep.
  - Composition: refer to inputs by position, and describe how they blend (lighting, shadows).
  - Character consistency: generate new angles iteratively, feeding earlier outputs back in. Add a pose reference for complex poses.
  - Sketch refinement is also supported.
- Sources: [Gemini API image generation](https://aistudio.google.com/docs/image-generation)

**xAI editing**
- Up to 5 source images per edit — [xAI image generation guide](https://docs.grok.com/docs/guides/image-generations)

### Inferences
- For a chat or roleplay app that needs a consistent character, three approaches work:
  1. Keep a fixed character reference image and pass it with every request (OpenAI edits, Gemini references, xAI edits).
  2. Repeat a fixed character description block in every prompt, ending with "do not redesign the character".
  3. Use multi-turn chaining (`previous_response_id` or `previous_interaction_id`) where it is available.

### Gaps
- xAI's mask support and multi-turn editing are undocumented.

## 7. Content policy and avoiding needless refusals

### Takeaway
- **OpenAI:** `moderation` can be `auto` (default) or `low`. Blocked requests return a structured `moderation_blocked` error saying whether the input or the output was blocked.
- **Gemini:** people are allowed by default. Safety is set through `SafetySetting`. Search grounding will not use real photos of people.
- **xAI:** no official moderation notes were found.

### Cited Findings
- OpenAI filters all prompts and images. A blocked request returns `error.code="moderation_blocked"`, optional `moderation_details`, and `moderation_stage` set to input, output or unknown. `moderation: "low"` is less restrictive — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- Gemini replaces Imagen's `ImagenSafetySettings` with `SafetySetting`. `personGeneration` is gone; people are allowed by default — [Firebase migration guide](https://firebase.google.com/docs/ai-logic/imagen-models-migration)
- Grounding with Google Search does not use real-world images of people from web search on the newer models — [Gemini API image generation](https://aistudio.google.com/docs/image-generation)
- All Gemini output carries a SynthID watermark — [Gemini API image generation](https://aistudio.google.com/docs/image-generation)

### Inferences
- When a request is blocked, use `moderation_stage` to decide what to do next:
  - **input:** rephrase the prompt.
  - **output:** retry, or soften the visual specifics.
- Use neutral, descriptive wording: describe a fictional person's appearance rather than naming a real person, and describe outcomes rather than graphic detail.
- These are reasonable practices, not documented guarantees.

### Gaps
- I did not fetch the official public-figure policies for any provider.
- I did not find xAI moderation behaviour; it is reputed to be more permissive, but that is unverified.
- Gemini safety categories and thresholds for images were not in the sections I read.

## 8. Known strengths and weaknesses

### Takeaway
- **OpenAI** officially admits weaknesses in text rendering, recurring-character and brand consistency, and precise layout placement.
- **Gemini** admits weaknesses in exact output counts, in complex interleaved text-and-image output, and in some languages. It recommends Pro for text.
- I found no xAI-specific findings.

### Cited Findings
- OpenAI's stated limitations: text rendering, consistency for recurring characters or brand elements, and precise placement can still be difficult; complex prompts can take up to 2 minutes — [OpenAI Image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- OpenAI tells you to check every output for text accuracy, diagram relationships, identity and product preservation, unintended edits and transparency — [OpenAI Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)
- Gemini's stated limitations ([Gemini API image generation](https://aistudio.google.com/docs/image-generation)):
  - It may not return the exact number of images requested.
  - Interleaved text-and-image output needs manual iteration.
  - Layer decomposition outputs raster PNGs, not editable vector text.
  - Upsampling does not support tools, thinking or text prompts.
  - 4K/8K output at high thinking can take minutes.
- Gemini recommends Pro or 3.1 Flash Image for text accuracy — [Gemini API image generation](https://aistudio.google.com/docs/image-generation)

### Inferences
- From memory, not re-verified here: the gpt-image-1 family had a widely reported warm or yellow colour cast. I did not find whether 2.x still has it. Its 3:1 aspect cap is documented (see section 5).

### Gaps
- I found no reputable side-by-side benchmark comparing gpt-image-2.6, Nano Banana 3 and Grok Imagine 2.0.
- I could not verify whether the yellow tint persists in current OpenAI models.
- xAI strengths and weaknesses are undocumented in official sources.
