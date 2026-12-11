# Prompting and Settings for Design-Focused Closed Image Services: Midjourney, Ideogram, Recraft, Leonardo (as of December 2026)

Research date: 2026-12-11. Method note: docs.midjourney.com returned HTTP 403 to every fetch, so the Midjourney facts below come from third-party guides that cite the official docs, and some of those guides disagree. Ideogram (developer.ideogram.ai, docs.ideogram.ai), Recraft (recraft.ai/docs) and Leonardo (docs.leonardo.ai) official docs were readable and are the main sources for their sections.

**Headline: the brief's version list is out of date.** As of December 2026:
- **Midjourney:** the default is **V8.2** (since 2026-07-24). It is not V7.
- **Ideogram:** the current models are **4.0, 4.5 and 4.6**. Ideogram 4.0 came out with open weights on 2026-06-03. The 3.0 endpoint is now listed as legacy.
- **Recraft:** the default API model is **`recraftv4_1`** (Recraft V4.1). V3 is the legacy model with the curated style library.
- **Leonardo:** Phoenix 1.0 and Lucid Origin are still documented.

The rest of these notes are organized around that.

## Midjourney: versions, prompt style, parameters, multi-prompts, draft mode, official API

### Takeaway
V8.2 is the default as of December 2026. V8 follows prompts much more literally than V7. It rewards long, specific, technically worded prompts written in subject > details > context > style > technical > parameters order, with double-quoted text for lettering. Several V7 features are missing on V8: `--q` tiers, `::` multi-prompts, `--cref`, and a native `--oref`. Use `--hd` for 2048px output, and switch to `--v 7` for Omni Reference or quality-tier workflows. There is still no official public Midjourney API. All API access goes through unofficial third-party wrappers.

### Cited Findings
**Version timeline**
- V7 was released 2025-04-03. It is still selectable but is no longer the default. V8 was released 2026-03-17 on the alpha site. V8.1 (2026-04-14, alpha) added HD images, Image Prompts, a Prompt Shortener and an updated Describe. V8.2 was released 2026-07-24 and is the current default. — [TechJack Solutions](https://techjacksolutions.com/ai-tools/midjourney/midjourney-v8/)
- Default-model timeline: V7 through 2026-06-09, V8.1 from 2026-06-10 to 2026-07-23, V8.2 from 2026-07-24. Draft Mode reached V8.1 on 2026-06-16, and the Draft & Conversational Modes docs were revised on 2026-07-27. The page cites Midjourney's version documentation and update posts. — [blakecrosley.com, V8 vs V7 prompt anatomy](https://blakecrosley.com/blog/midjourney-v8-vs-v7-prompt-anatomy)
- Wikipedia also lists V8.2 / 2026-07-24 as the stable release. — [Wikipedia](https://en.wikipedia.org/wiki/Midjourney)
- Midjourney called V8 a "fundamentally new model with its own strengths and weaknesses" that may need "entirely new prompting strategies". It is ~5x faster, and some features cost 4x more. — [The Decoder, 2026-03-18](https://the-decoder.com/midjourney-v8-rolls-out-with-5x-faster-generation-but-charges-4x-more-for-its-best-features/)
- The updates feed runs through 2026-10-08, with posts on V8.2, an Edit Model and a "Thinking Mode" test. I found no V9. — search summary of [updates.midjourney.com](https://updates.midjourney.com/v8-1-alpha/) and related coverage (not verified at the primary source)

**Prompt style (V8 vs V7)**
- V7 treated prompts as suggestions and added its own aesthetic. V8 follows prompts more literally. V8.2's default styling is bolder than V8.1's. — [blakecrosley.com](https://blakecrosley.com/blog/midjourney-v8-vs-v7-prompt-anatomy)
- Replace mood words with technical specifications. For example, write "single overhead key light, no fill, hard shadows" instead of "dramatic lighting". — [blakecrosley.com](https://blakecrosley.com/blog/midjourney-v8-vs-v7-prompt-anatomy)
- Keep the order subject → details → context → style/mood → technical → parameters. V8 penalizes disordered prompts more than V7 did. — [blakecrosley.com](https://blakecrosley.com/blog/midjourney-v8-vs-v7-prompt-anatomy)
- Midjourney's own V8 advice, as quoted: "trend towards longer, more specific prompting". The same guide says V8 shifts creative control toward the personalization profile. — search summary citing [blakecrosley.com guide](https://blakecrosley.com/en/guides/midjourney) (secondary)
- Text rendering: put the words in double quotes, e.g. `a neon sign that says "OPEN" --ar 3:2`. — [EvoLink V8.2 prompt guide](https://evolink.ai/docs/en/api-manual/image-series/midjourney/midjourney-v8-2-prompt-guide.md)
- Put image URLs at the start of the prompt and parameters at the end. Put a space before each `--`, use no punctuation inside parameters, and add no text after them. Use `--no` for exclusions, not negations in the prose ("naming an element in the description does not exclude it"). — [EvoLink V8.2](https://evolink.ai/docs/en/api-manual/image-series/midjourney/midjourney-v8-2-prompt-guide.md)
- Prompts tuned for an earlier version may behave differently, so re-test them. V8.1 sits in the V7 aesthetic lineage. — [TechJack](https://techjacksolutions.com/ai-tools/midjourney/midjourney-v8/)

**Parameters on V8.2.** The ranges below are from a third-party API wrapper's docs and match long-standing Midjourney ranges.

| Param | Range / default | Notes |
|---|---|---|
| `--ar W:H` | integers only, default 1:1 | — |
| `--chaos`/`--c` | 0–100, default 0 | variety across the 4-image grid |
| `--stylize`/`--s` | 0–1000, default 100 | strength of the house aesthetic |
| `--weird`/`--w` | 0–3000, default 0 | cannot be combined with `--p` (wrapper constraint) |
| `--no a, b` | comma list | acts as a negative weight |
| `--raw` | switch | less beautification. In V8 this is `--raw`; older versions used `--style raw` |
| `--sref` | URL(s) or `random`, max 20 | needs a text prompt |
| `--sw` | 0–1000, default 100 | style-reference weight |
| `--sv` | style-reference version | wrapper accepts only `6`; another source cites a `--sv 7` baseline from the V8 alpha |
| `--p` | profile/moodboard ID | personalization |
| `--exp` | 0–100, default 0 | recommended 5/10/25/50/100. Above ~25–50 it can override `--s` and `--p` |
| `--hd` / `--sd` | 2048px vs 1024px | V8.1+ |
| `--seed` | 0–4294967295 | reproduces output only approximately |
| `--iw` | 0–3, default 1 | image-prompt weight |
| `--tile` | switch | not compatible with draft speed |

— [EvoLink V8.2](https://evolink.ai/docs/en/api-manual/image-series/midjourney/midjourney-v8-2-prompt-guide.md). `--hd`/`--sd` (2048 vs 1024px) is quoted from Midjourney's parameter list via search snippet: [docs.midjourney.com parameter list](https://docs.midjourney.com/docs/parameter-list) (page returned 403 to direct fetch).
- Editing an HD render (Pan, Zoom Out, Vary Region) silently downscales it to SD, so upscale or go HD last. — search summary of [blakecrosley.com guide](https://blakecrosley.com/en/guides/midjourney)
- **Not supported on V8:**
  - `--q` quality tiers (use V7 for them)
  - `::` multi-prompts (not listed as V8-compatible)
  - `--cref`
  - `--oref`/`--ow`: accepted but annotated "(Uses V7)", so V7 renders the job without warning. Another source says the wrapper rejects them outright.
  - Niji 7 and Turbo are not V8-family paths.
  - Still working on V8: `--no`, `--raw`, sref, image prompts and weights, moodboards, chaos, stylize, weird, `--exp`, personalization.
  — [blakecrosley.com](https://blakecrosley.com/blog/midjourney-v8-vs-v7-prompt-anatomy); [EvoLink V8.2](https://evolink.ai/docs/en/api-manual/image-series/midjourney/midjourney-v8-2-prompt-guide.md). The two sources disagree on how `--oref` fails.
- The EvoLink wrapper rejects `::` multi-prompts and `--stop`. Weighted multi-sref (`--sref URL1::2 URL2::1`) is documented upstream. — [EvoLink V8.2](https://evolink.ai/docs/en/api-manual/image-series/midjourney/midjourney-v8-2-prompt-guide.md)

**Personalization**
- V7 profiles work in V8.2 unchanged. There is no global V8 profile, so the global slot stays your V7 profile. New profiles are created against your current default version. — [blakecrosley.com](https://blakecrosley.com/blog/midjourney-v8-vs-v7-prompt-anatomy)
- The Global V7/V8 Personalization Profile must be on before V8.1 applies personalized output. — [TechJack](https://techjacksolutions.com/ai-tools/midjourney/midjourney-v8/)

**Official API**
- No official public Midjourney API exists as of late 2026. An "Enterprise API" interest form opened in July 2025 but was framed as research. Guides dated August and October 2026 say no public API exists and that developers use unofficial wrappers. Some pages claim an official API exists, but none cites a primary source, so discount them. — search summary including [apiframe.ai](https://apiframe.ai/blog/best-midjourney-apis) and [myarchitectai.com](https://www.myarchitectai.com/blog/midjourney-apis)

### Inferences
- For an LLM writing Midjourney prompts in December 2026, default to V8.2:
  - one or more full descriptive sentences in the order subject, details, setting, style/medium, then concrete lighting and camera terms
  - quoted text for any lettering
  - `--ar`, `--s` (start at 100; lower toward 0–50 plus `--raw` for literal or photographic results, raise to 250–750 for painterly ones; the bands are community convention, not from an official source)
  - optional `--c 5–20` for exploration
  - `--no` for exclusions
  - `--hd` only for finals
- Do not emit `::` weights, `--q`, `--cref` or `--oref` for V8. If the user needs a recurring character from a reference image, emit `--v 7 --oref <url> --ow <n>`. Omni Reference is a V7 feature. On V7, `--ow` is commonly cited as 1–1000 with default 100, but I could not verify this against official docs this session.
- Recurring characters without references: repeat a fixed, detailed identity block (age, build, hair, face features, signature clothing) verbatim in every prompt, and add a style anchor via `--sref` and/or a fixed `--p` profile. This follows from V8's literalism and the loss of `--cref`.
- Multi-subject composition: V8's better adherence means explicit spatial wording ("on the left…, in the foreground…, behind them…") is now the main tool, since `::` multi-prompts no longer work on V8.
- V6.1 and V7 advice is now dated. The `--cref`/`--cw` character reference (V6), the `--style raw` spelling, `--q 2/4` tiers and "short keyword phrases" prompting are all V6/V7-era practices.

### Gaps
- docs.midjourney.com returned 403. I could not read official pages for parameter lists, Omni Reference, Style Reference, Draft Mode or Niji, and all V8 parameter facts are second-hand.
- **Niji:** I found no reliable detail on Niji 7 parameters or prompting, nor on whether a V8-based Niji exists. The only source note says "Niji 7… not V8-family paths".
- **Draft mode:** I could not confirm the exact V8 draft syntax. One wrapper maps `--draft` to a speed setting, and one guide notes the compatibility chart still shows Draft unchecked for V8.
- I could not verify official recommended `--stylize` values for V8.
- The `--sv` values available on V8 are inconsistent across sources (6 vs 7).
- V8.2 changes beyond "bolder default styling" and "better profiles" were not documented in the sources I could read.
- I found no official guidance on permutations (`{a, b}` syntax) for V8.

## Ideogram: models, magic prompt, style types and codes, text rendering, negative prompt, resolutions, API parameters

### Takeaway
Ideogram's API is now v2 (`POST /v2/image/generate/{model}`), with models `ideogram-4`, `ideogram-4-5` and `ideogram-4-6`, plus `auto`. The 4.x models drop 3.0's `style_type`, `style_codes`, `negative_prompt` and style or character references. In their place they take natural-language or structured JSON prompts with per-element bounding boxes and hex palettes, a `magic_prompt` of auto/on/off, and speed or quality and size settings. Text rendering works best with short quoted strings named early, plus a description of letter style and placement.

### Cited Findings
**Models and endpoints**
- The generate endpoint pattern is `POST /v2/image/generate/{model}`, with models `auto`, Ideogram 4.6, 4.5, 4.0, P-Image Ideogram, GPT Image and Nano Banana. `prompt` takes up to 10,000 characters, and 4.6/4.5/4.0 also accept structured JSON. `num_images` is 1–8. `async` and `webhook_url` are supported. — [Ideogram API: generate overview](https://developer.ideogram.ai/v2/api-reference/images/generate.md)
- Ideogram 4.0 was released 2026-06-03 as an open-weight model: a 9.3B diffusion transformer with native 2K output, multilingual text and bounding-box layout. Its licensing is contested between "commercial license" (press release) and independent caveats. — search summary of [Ideogram press release](https://ideogram.ai/news/ideogram-4.0/) and [The Decoder](https://the-decoder.com/ideogram-4-0-drops-as-an-open-weight-model-with-native-2k-resolution-and-improved-text-rendering/)
- The v1 Ideogram 3.0 endpoint is legacy. — [Ideogram v1 Generate 3.0](https://developer.ideogram.ai/api-reference/api-reference/generate-v3)

**Model comparison** — [Ideogram models page](https://developer.ideogram.ai/v2/ideogram-api/models)

| Model | Inputs and controls | Price / max size |
|---|---|---|
| 4.6 | text or JSON prompt; ≤5 source images plus mask; `quality`; `background` (auto/transparent/opaque) | $0.008–0.10 up to 2K, $0.06–0.20 at 4K; up to 4096² |
| 4.5 | text or JSON prompt; ≤5 source images plus mask; `quality` | $0.03/0.06/0.10 |
| 4.0 | text or JSON prompt; `rendering_speed` | $0.03 turbo / $0.06 default / $0.10 quality; 1K or 2K |
| 3.0 | style types, presets and codes; ≤10 style-reference images; color palette; **negative prompt** | $0.03/0.06/0.09 |
| 3.0 Character | one character reference plus optional mask | $0.10/0.15/0.20 |

**Ideogram 4.0 parameters** — [Ideogram 4.0 endpoint](https://developer.ideogram.ai/v2/api-reference/images/generate/ideogram-4.md)
- `magic_prompt`: `auto` (default), `on` or `off`. auto/on rewrite and expand the prompt. off keeps your wording and only converts it to a structured prompt. A valid JSON prompt skips magic prompt unless it is `on`.
- `rendering_speed`: `turbo`, `default` (default) or `quality`.
- `resolution`: an enum from 512x1536 up to 2048x2048 and 3328x1248. Aspect ratio is implied by the resolution, and is auto-chosen from the prompt if omitted.
- Also: `seed`, `num_images`, `enable_copyright_detection`, `async`, `webhook_url`, and a `dry_run` query parameter for price quotes.

**Ideogram 4.6 parameters** — [Ideogram 4.6 endpoint](https://developer.ideogram.ai/v2/api-reference/images/generate/ideogram-4-6.md)
- Multipart request.
- `magic_prompt`: auto (default), on or off.
- `size`: `auto`, `auto_2k`, `auto_4k`, `source` or `WxH`. Sides must be multiples of 32, at least 256px, at most 4096x4096 total pixels, and at most 6:1 aspect.
- `quality`: from `very_low` to higher levels, default `medium`.
- `background`: transparent, opaque or auto.
- `images` (≤5) and `mask` (black = edit area), plus `seed` and `num_images`.

**Ideogram 3.0 parameters (legacy v1)** — [Ideogram v1 Generate 3.0](https://developer.ideogram.ai/api-reference/api-reference/generate-v3)
- `rendering_speed` (examples use `TURBO`), `magic_prompt`, `style_type` (`AUTO`/`GENERAL`/`REALISTIC`/`DESIGN`/`FICTION`; response default `GENERAL`).
- `negative_prompt`: "descriptions in the prompt take precedence over the negative prompt".
- `aspect_ratio` (e.g. `1x1`, `3x1`) and `resolution` (512x1536 … 1536x512).
- `seed`, `style_codes` (8-character hex), `style_reference_images`, `color_palette`, `num_images`.
- `character_reference_images` (1 image) plus mask.

**JSON prompt schema (4.x)** — [Ideogram JSON prompting](https://docs.ideogram.ai/prompting/json-prompting)
- Top-level fields: `high_level_description` (required, 1–2 sentences), `style_description` (optional), and `compositional_deconstruction` (required).
- `style_description` takes `aesthetics`, `lighting`, `medium`, `color_palette` (≤16 hex), and either `photo` or `art_style` but not both.
- `compositional_deconstruction` takes `background` and `elements[]`.
- Each element has `type` `"obj"` or `"text"` (text elements also carry `text`), a required `desc`, an optional `bbox` as `[y_min, x_min, y_max, x_max]` on a 0–1000 scale from the top-left, and an optional `color_palette` (≤5 hex).
- Put the most important elements first, because long prompts can lose their last elements. Leave space for text and avoid overlapping boxes. Bounding boxes guide placement but are not exact. Invalid JSON is read as plain text.

**Text rendering** — [Ideogram: Text in images](https://docs.ideogram.ai/prompting/text-in-images.md)
- "Put the exact words in quotation marks and describe where they sit."
- Name the text early. Keep it short, because "each extra word raises the odds of a typo".
- Keep the scene simple.
- Describe letter weight, shape and mood (e.g. bold sans-serif, thin script). Font names are less dependable.
- With multiple text blocks, give each its words, style and position in top-to-bottom reading order, or use JSON text elements.
- English is most accurate. Non-Latin scripts and accented letters may fail.
- Magic Prompt may add typography you did not ask for.
- Add long body copy later in a design tool.

**Prompt structure** — [Ideogram: Prompt structure](https://docs.ideogram.ai/prompting/prompt-structure.md)
- Template: "[Image summary]. [Main subject details]. [Pose or action]. [Secondary elements]. [Setting and background]. [Lighting and atmosphere]. [Framing and composition]. [Finish]."
- Keep the main idea near the start.
- For 3.0, keep prompts under about 150 words (~200 tokens). The 4.5 limit is 10,000 characters, but focused prompts are easier to control.
- Concrete, visually grounded anchors reduce variance between runs.

### Inferences
- Default for an LLM generating Ideogram prompts in December 2026:
  - Target 4.x (4.6 for quality, transparency or editing; 4.0 for the cheapest open-weight path).
  - Write a one-sentence summary, then details in the documented order. Put exact text in double quotes near the start, with a typography description and placement.
  - Set `magic_prompt: off` when the prompt is already detailed or carries exact text, and `auto` for short ideas.
  - For layout-critical designs (posters, logos with text), emit the JSON schema with `bbox`es and hex palettes.
- Negative prompts exist only on 3.0. For 4.x, phrase exclusions positively, for example "plain white background", "clean flat colors".
- Recurring characters: on 3.0, use the Character endpoint with one reference image. On 4.x the docs I read show no character parameter, but 4.5/4.6 accept up to 5 reference source images. The use of those as identity references is my inference, so verify it. Otherwise repeat a fixed identity description and the same `color_palette`/style text.
- Multi-subject composition: use separate JSON `elements` with `bbox`es for each subject. This is the most explicit control available across these services.
- Dated: "style_type DESIGN + magic prompt OFF" advice and style codes apply only to 3.0.

### Gaps
- I could not find the full `quality` enum for 4.5/4.6, the per-model `magic_prompt` support, or 4.5/4.6 release dates.
- I found no documentation of a style or style-reference parameter for 4.x. Ideogram's style-reference and characters pages (docs.ideogram.ai/create/style-reference.md, /organize-and-share/characters.md) were not read.
- The exact v1 3.0 enum values for `magic_prompt` (AUTO/ON/OFF) and `rendering_speed` (TURBO/DEFAULT/QUALITY) were not listed on the page I read. They are consistent with 3.0-era usage but unverified this session.

## Recraft: models, styles and substyles, custom styles, text, prompt limits, API parameters

### Takeaway
The default API model is now `recraftv4_1`. V4 and V4.1 have **no curated style library**: styles are custom ones made from 1–10 reference images and applied via `style_id` or the `recraftv4_styles*` models. `negative_prompt`, `artistic_level`, `no_text` and `text_layout` are V2/V3-only. V4 prompts can be up to 10,000 characters, versus 1,000 on V3. Recraft's guide recommends 3–6 word prompts for exploration and structured, precise prompts for art direction, with quoted text and strict palette and geometry language for vector work.

### Cited Findings
**API parameters** — [Recraft API endpoints](https://www.recraft.ai/docs/api-reference/endpoints)
- `prompt`, `n` (1–6), `model` (default `recraftv4_1`; vector models end in `_vector`), `size` (`WxH` or `w:h`, auto-picked if omitted), `style`, `style_id`, `style_match` (`regular` for V2/V3, `precise`/`flexible` for V4/V4.1), `negative_prompt` (**V2/V3 only**), `random_seed`, `response_format` (`url`/`b64_json`/`multipart`), `image_format` (`webp`/`png`).
- `controls`:
  - `colors`: ≤10 RGB values with optional weights summing to ≤1.0. All models.
  - `background_color`: all models.
  - `artistic_level` (0–5): V3 only.
  - `no_text`: V3 only.
- `recraftv4_styles` requires a style. `recraftv4_1_flash_v2` rejects all style params. `text_layout` is V3-only.

**Limits and sizes** — [Recraft API appendix](https://www.recraft.ai/docs/api-reference/appendix)
- Prompt max is 10,000 characters for all V4/V4.1 models (including Pro and Vector) and 1,000 for V3 and V2. Enhance-prompt input is capped at 2,000.
- 1K models: `recraftv4_1`, `_utility`, `_flash_v2`, `recraftv4`, `recraftv4_styles`.
- 2K Pro models: `recraftv4_1_pro`, `recraftv4_1_utility_pro`, `recraftv4_pro`, `recraftv4_styles_pro`.
- There are 14 ratios: 1:1, 2:1, 1:2, 3:2, 2:3, 4:3, 3:4, 5:4, 4:5, 6:10, 14:10, 10:14, 16:9, 9:16. Examples: 1K 1:1 = 1024², Pro 1:1 = 2048², 16:9 = 1344x768 (1K) or 2688x1536 (Pro).
- Vector models take `w:h` only, and the SVG has no fixed pixel size.

**Styles** — [Recraft API styles](https://www.recraft.ai/docs/api-reference/styles.md)
- V4/V4.1 have no curated library, only custom styles from reference images.
- V3 curated styles:
  - Photorealistic, e.g. Natural light, Studio photo, Hard flash, Product photo, Retro Snapshot…
  - Illustration, e.g. Hand-drawn, Risograph, Pixel art, Child book, Pop art, Crosshatch…
  - Emblem: Prestige Emblem, Pop Graphic, Stamp, Punk Graphic, Vintage Emblem
- V3 Vector curated styles, e.g. Vector art, Line art, Linocut, Engraving, Bold stroke, Cutout, Editorial, Roundish flat, Segmented Colors, Thin, Seamless Vector…
- V2 Vector/Icon styles: Icon, Outline, Pictogram, Colored outline, Doodle, Colored shape, Gradient outline, Offset fill…
- A name shared across models defaults to V3.
- Custom style creation takes 1–10 images for V4. `match` is `flexible` (default) or `precise`. `source_styles` is V2/V3-only.
- `style_id` works on V2/V3/V4/V4.1 but not Flash V2. Use a model matching the style's model. A request cannot include both `style_id` and style references. Inline references auto-create a reusable private style.
- The older API used `realistic_image`, `digital_illustration`, `vector_illustration` and `icon` as top-level styles with substyles. That was V3-era; the current styles page lists curated style names per model instead. — same source (inferred from the current listing; the legacy enum names were not shown on the page)

**Prompting (V4 guide)** — [Recraft: Prompting with V4](https://www.recraft.ai/docs/prompt-engineering-guide/prompting-with-recraft-v4.md)
- Short prompts (~3–6 words) trigger interpretive behavior. Detailed prompts are for precise art direction.
- "Elements placed earlier in the prompt receive higher priority." Lead with composition for content-first results, or with style for aesthetic-first results.
- Photo order: concept → background → primary subject/pose → identity details → secondary subjects → lighting → camera/depth → mood.
- Text: "Place all required text in quotation marks". "Define the typographic system — not just the phrase" (size, placement, hierarchy). Avoid micro text.
- Vector and logo work:
  - Define graphic type, shape logic, strict palette, line discipline and layout.
  - "Avoid texture or material-focused language."
  - Explicitly exclude gradients, shadows and textures for flat output.
- Illustration: "You define drawing logic, not camera logic."
- Posters: define the layers first, then their interaction.
- Avoid stacking dramatic or evaluative adjectives.
- Multi-subject: define spatial relationships, depth order and grid (e.g. 3 × 2 with generous negative space).
- Character consistency is shown only implicitly: repeat shared traits explicitly for each figure.

### Inferences
- Default for an LLM writing Recraft prompts in December 2026:
  - Target `recraftv4_1` for raster and `recraftv4_1_vector` (naming follows the `_vector` suffix rule) for SVG, with `*_pro` for 2K.
  - Write precise, non-hyperbolic prose ordered by priority. Put text in quotes with a hierarchy.
  - For vectors, use geometric or structural language plus explicit "no gradients, no shadows, no texture" written into the prompt, since V4 has no negative prompt.
  - Pass the palette via `controls.colors` and `background_color`.
- Brand or character consistency on V4 comes from a custom style (`style_id`, `style_match: precise`) plus a repeated identity description. Recraft has no character-reference parameter in the docs I read.
- Advice built around `style: "vector_illustration", substyle: "..."` or `artistic_level` is V3-era. It is still usable with `model: recraftv3`, but it is outdated for the default model.

### Gaps
- I did not verify the exact vector model IDs (e.g. `recraftv4_1_vector`, `recraftv4_1_pro_vector`). The docs say only that vector models "end in `_vector`" and name `recraftv4_styles_pro_vector`.
- The legacy V3 `style`/`substyle` enum strings (realistic_image/b_and_w etc.) were not re-verified this session.
- V4/V4.1 release dates were not found.
- I did not read Recraft's text-rendering and custom-font pages (listed in [llms.txt](https://www.recraft.ai/docs/llms.txt)).

## Leonardo.ai (Phoenix, Lucid): settings (low priority)

### Takeaway
Phoenix uses `alchemy` (true = Quality, false = Fast), `contrast` (values 1.0–4.5; Low 3, Medium 3.5, High 4; at least 2.5 with alchemy), `styleUUID` presets, `enhancePrompt` and `ultra`. Lucid Origin uses `prompt_enhance` AUTO/ON/OFF and a 2,000-character prompt, and does not support `alchemy`. Leonardo publishes no official "best settings".

### Cited Findings
- Phoenix 1.0 model ID is `de7d3faf-762f-48e0-b3b7-9d0ac3a3fcf3` and 0.9 is `6b645e3a-…`. Contrast values are {1.0, 1.3, 1.8, 2.5, 3, 3.5, 4, 4.5}, with Low=3, Medium=3.5, High=4, and ≥2.5 required when alchemy is true. `alchemy` true = Quality, false = Fast. `styleUUID` options include Dynamic, None, Cinematic and ~30 others. `enhancePrompt` is true or false. `ultra` is true for Ultra mode. The sample request uses contrast 3.5, alchemy true, Dynamic, enhancePrompt false, 1472x832. — [Leonardo docs: Phoenix](https://docs.leonardo.ai/docs/generate-images-using-leonardo-phoenix-model)
- Lucid Origin: `prompt_enhance` AUTO/ON/OFF (default AUTO), prompt ≤2000 characters. `alchemy` is not supported on Lucid Origin or Lucid Realism. — search summary of [Leonardo docs: Lucid Origin](https://docs.leonardo.ai/docs/lucid-origin) and [Phoenix doc](https://docs.leonardo.ai/v1.0/docs/phoenix)
- The older Alchemy help articles (Alchemy V2, SDXL) describe legacy behavior. — search summary of [Leonardo help: Using Alchemy](https://intercom.help/leonardo-ai/en/articles/8122230-using-alchemy)

### Inferences
- Reasonable defaults: Phoenix 1.0 with alchemy true, contrast 3.5 and enhancePrompt false when the LLM already writes a detailed natural-language prompt. Style "None" for literal results, or "Dynamic" otherwise. Lucid Origin with prompt_enhance OFF for crafted prompts.
- Phoenix is marketed for prompt adherence and text, but I did not verify this here. Use quoted text as with the other services.

### Gaps
- I found no official Leonardo guidance on character consistency (Character Reference / Elements), multi-subject composition or prompt adherence specifics. Phoenix 1.0 vs 0.9 differences are undocumented.
- I did not check whether newer Leonardo in-house models exist as of December 2026.
