# FLUX 3 Image and FLUX 3.1 Image: prompting and API reference (as of 2026-12-11)

Scope: BFL FLUX 3 Image (Oct 2026), FLUX 3 Image Klein (open weights), and FLUX 3.1 Image (Dec 3, 2026). FLUX.1, Kontext and FLUX.2 are covered in `flux_family.md` and not repeated here. FLUX 3 / 3.1 Video and FLUX 3 Action are out of scope.

Doc-domain note: BFL docs are mirrored at `docs.bfl.ai` and `docs.bfl.ml`. The `.md` URLs below (from https://docs.bfl.ml/llms.txt) were fetched on 2026-12-11. Prices on BFL's own pricing pages are rendered client-side and came back blank in the fetched markdown, so BFL list prices below come from third parties and are marked as such.

**Most important finding for an integrator: FLUX 3 and FLUX 3.1 are separate endpoints with different schemas.** The bounding-box format, grounding type and default, resolution values, and supported fields all differ (see the table under Q3). A single "FLUX 3" adapter would be wrong for one of them.

## Q1. Official prompting guidance (start short, expansion, length/structure, text, colors, style)

### Takeaway
BFL says to write a short, plain-language description of the visible image and add detail only for what you want to control (positions, light, text). FLUX 3 Image expands every prompt into a detailed caption before generating, there is no field to turn this off on BFL's API, and `result.prompt` returns the expanded text. Use positive descriptions only, put exact text in quotes with its position and type style, and tie each hex color to one named object.

### Cited Findings
**Expansion ("start short")**
- "A short prompt works. FLUX 3 Image expands it into a detailed description before it generates the image. Write more only for the details you want to control, such as positions, light, or text." — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md)
- Quick reference: "Start with a short description. FLUX 3 Image expands it before generating, so add detail only for what you want to control: positions, appearance, light, or text." — [Prompt Reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- For edits, FLUX 3 Image "expands your instruction into a detailed prompt, and for many edits it also finds the element you named and adds a box for it. The expanded prompt, including any boxes it added, comes back in `result.prompt`." — [FLUX 3 Image Editing](https://docs.bfl.ml/flux_3/flux3_image_layout.md)
- A `Ready` poll result includes `result.prompt` (the expanded prompt) and `result.duration` (seconds). In-progress statuses are `Pending`, `Reasoning`, `Generating`. — [FLUX 3 Text to Image](https://docs.bfl.ml/flux_3/flux3_image_generate.md)
- No opt-out on BFL: "FLUX 3 Image has no `negative_prompt` or `prompt_upsampling` field." Unknown fields return 422. — [Technical Parameters](https://docs.bfl.ml/guides/prompting_unified_technical.md); [Prompt Reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- Worked example: a 16-word idea ("Three ballerinas dancing Swan Lake, seen from the wings past the dark silhouettes of people watching.") was expanded into a 186-word caption plus a bounding box per element. The caption names visible details instead of relying on the name "Swan Lake". — [Building a Good Prompt](https://docs.bfl.ml/guides/prompting_unified_building.md)
- Klein (open weights) uses an explicit upsampler model, `black-forest-labs/flux-3-image-klein-pup` (9B). "Always run a prompt upsampler. The model is trained on the captions it writes; a prompt sent as typed gives noticeably weaker results." The Klein API runs it automatically. In the CLI you can skip it with `--no-pup`, but only if you write full captions yourself. — [FLUX 3 Image Klein](https://docs.bfl.ml/flux_3/flux3_image_klein.md)
- Host difference: fal's `fal-ai/flux-3-image` and `blackforestlabs/flux-3.1/text-to-image` expose `enable_prompt_expansion` (boolean, **default false**), described as expanding the prompt "while preserving its intent and reference roles." — [fal flux-3-image llms.txt](https://fal.ai/models/fal-ai/flux-3-image/llms.txt); [fal flux-3.1 text-to-image llms.txt](https://fal.ai/models/blackforestlabs/flux-3.1/text-to-image/llms.txt)

**Length and structure**
- "Start with a sentence and add detail as you review results. A longer prompt is useful for several subjects, a specific layout, or text in the image." Leave out quality tags such as "masterpiece". "A clear structure matters more than length." — [Building a Good Prompt](https://docs.bfl.ml/guides/prompting_unified_building.md)
- Recommended order: (1) image type and medium, as one opening sentence that sets the look; (2) subject and action; (3) setting; (4) light (source, direction, quality, color); (5) framing and detail (shot size, angle, lens, depth of field). "The order is a habit, not a rule: put first whatever matters most." — [Building a Good Prompt](https://docs.bfl.ml/guides/prompting_unified_building.md)
- Template: `[Subject], [location], [style], [camera settings], [lighting], [colors], [effect], [additional elements]`. Launch captions run in this order: medium/style first, then subjects and where they sit, then light, color and background. Write "only what's visible". No "beautiful", "iconic", "masterpiece": "Every phrase names something you could point to in the frame." — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md)
- Use natural-language sentences for relationships (who holds what, what is behind what, where the light comes from), and short phrases for style, color and lighting. — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md)
- Framing tip: if results pull back too wide, state the subject and framing first and move environment details later ("Person with a strong determined expression, forest fire in the background, close-up shot"). — [Building a Good Prompt](https://docs.bfl.ml/guides/prompting_unified_building.md)
- Aspect ratio and prompt should agree. With an ultra-wide frame, say so and give the model content to fill the width ("cliffs on one side, turquoise sea on the other"). — [Technical Parameters](https://docs.bfl.ml/guides/prompting_unified_technical.md)
- Iteration: draft at `768sq` (fastest). Because there is no seed, "two runs of the same prompt can differ: look at more than one result before you decide a change didn't help." Changing resolution regenerates, so the composition can change. Chained edits (send the result back with one change) isolate the effect of each instruction. — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md); [Technical Parameters](https://docs.bfl.ml/guides/prompting_unified_technical.md)

**Negatives**
- There is no negative prompt. Describe what fills the space instead: "an empty promenade", not "no crowds". BFL's replacement table: no people → "empty/deserted/solitary"; no text → "clean surfaces/unmarked/blank"; no clutter → "plain studio backdrop in one color"; not dark → "brightly lit". If an element keeps appearing: be more specific, describe the replacement early, add detail to it, and give it context. In edits, removal is an instruction ("Remove the cat from the sofa"), not a negation. — [Technical Parameters](https://docs.bfl.ml/guides/prompting_unified_technical.md)
- Note: a FLUX 3.1 mask example prompt itself includes "No text." as an instruction inside an edit. — [FLUX 3.1 Edit](https://docs.bfl.ml/flux_3_1/flux31_image_edit.md)

**Text rendering**
- For each block of text: (1) quote the exact words with the capitalization and punctuation you want; (2) say where the text goes; (3) describe the type (weight, case, color, character). Use `\n` inside the quotes for line breaks, and say "arranged vertically" for vertical script. Non-Latin text works when quoted inside an English prompt (`The text reads "東京".`). — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md); [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md)
- For posters, packaging and signage, give each text block its own bounding box and quote the words in that box's `desc`. Without boxes, state the position in words ("Below the scene, bold serif typography reads '…'"). — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md); [Layout prompts](https://docs.bfl.ml/guides/prompting_layout.md)
- Independent test (third party): all 16 words of a poster rendered correctly. A 31-word small back label had one error ("magnesium solfate"). Large text was reliable and small technical text was not. — [AI Mojo FLUX 3 Image review](https://aimojo.io/flux-3-image-review/)

**Colors**
- Hex codes set exact colors. "Tie each hex code to one named object", e.g. `change the color of only one bird in the middle to #e01075`. — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md)
- Name a dominant palette as a component ("muted earth tones", "deep green and cream"). — [Building a Good Prompt](https://docs.bfl.ml/guides/prompting_unified_building.md)

**Style terms**
- Be concrete rather than using labels like "aesthetic" or "professional". Name the camera, lens or film stock and what it does to the image ("Shot on Fujifilm X-T5, 35mm f/1.4 … visible grain, a warm color cast"). Example presets: "shot on Sony A7IV, clean sharp, high dynamic range"; "early digital camera, slight noise, flash photography, candid, 2000s digicam style"; "film grain, warm color cast, soft focus, 80s vintage photo"; "shot on Kodak Portra 400, natural grain, organic colors". — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md)
- Illustration captions open with the medium, e.g. "A stylized digital illustration in a flat, graphic anime style, resembling a modern pop-art poster with non-directional, uniform lighting." — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md)
- For lighting, name the source, quality, direction, temperature and interaction (e.g. "lit by harsh, direct camera flash that casts sharp shadows against the background"). Cheat sheets cover lens/aperture (f/1.4–2.8 shallow, 85mm portrait), lighting (Rembrandt, chiaroscuro, rim), composition (rule of thirds, leading lines, negative space). — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md); [Prompt Reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- The "Style: … Mood: …" suffix is documented for FLUX.2 [klein], not FLUX 3, and the style-fusion example was made "with an earlier FLUX model". — [Style, Aesthetics & Text](https://docs.bfl.ml/guides/prompting_unified_style.md)

### Inferences
- Because BFL always expands the prompt, an LLM prompt-writer should not pad prompts. It should spend words on constraints the expander might change (exact text, counts, positions, hex colors, which reference does what), then read `result.prompt` to debug.
- On fal, expansion defaults to off. A short prompt sent through fal without `enable_prompt_expansion: true` may therefore underperform the same prompt on BFL. Either enable expansion or send a full caption written in BFL's launch-caption style.
- The FLUX 3 guidance reverses the FLUX.2 [klein] advice in `flux_family.md` ("What you write is exactly what the model receives").

### Gaps
- BFL's FLUX 3.1 pages do not say whether 3.1 also expands prompts or returns `result.prompt`. The 3.1 polling statuses include `Reasoning`, which suggests a similar stage (unverified).
- fal does not document how much difference `enable_prompt_expansion` makes on quality.
- No official BFL word or token limit was found for FLUX 3 / 3.1 prompts. The 3.1 box `desc` max is 1000 chars (see Q2).

## Q2. Bounding-box placement

### Takeaway
On **FLUX 3 Image** the boxes go inside the prompt string. Write a caption that cites `<id>` tokens, then a space, then a JSON array of rows `{"id","bbox","desc"}` with `[top, left, bottom, right]` integers on a 0–1000 grid. On **FLUX 3.1 Image** the boxes go in a separate `bounding_boxes` field (1–32 boxes) with `[y_min, x_min, y_max, x_max]` as 0–1 floats. fal uses a third format.

### Cited Findings
**FLUX 3 Image (in-prompt JSON, 0–1000)**
- "Boxes need no extra parameter. They are written into `prompt` as a JSON array, next to a description of the image." "Every box is **`[top, left, bottom, right]`** in integers from **0 to 1000**, measured from the top-left corner. `[0, 0, 500, 500]` is the top-left quarter." — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md)
- Syntax: the caption cites ids in angle brackets (lowercase name plus number, e.g. `<silhouette_1>`), then "a space, then the JSON array". Example: `prompt = caption + " " + json.dumps([{"id":"background_1","bbox":[0,0,1000,1000],"desc":"..."},{"id":"silhouette_1","bbox":[150,150,850,850],"desc":"..."}])`, sent with `"aspect_ratio": "1:1"`. — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md)
- Edit rows use `from`, `src_bbox` and `tgt_bbox`:
  - Keep: `from:"ref_image_0"`, src = tgt.
  - Move: `from:"ref_image_0"`, new tgt.
  - New/replace/recolor: `from:null, src_bbox:null`, tgt = box.
  - Remove: `from:"ref_image_0"`, `tgt_bbox:null`.

  `ref_image_0` is `images[0]`. The instruction refers to `<ref_image_0>`, e.g. "In <ref_image_0>, move … <knight_1> … Keep the rest of the image completely unchanged, preserving … <backdrop_1> …". — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md)
- Edit phrasing template: `Modify <ref_image_0> by replacing … with … Keep the rest of the image exactly unchanged, preserving …`. — [Prompt Reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- Tips and limits:
  - Boxes guide and do not clip. An element can extend slightly past its box.
  - The grid stretches with the frame, so send the aspect ratio the boxes were designed for. On a 2:3 image, a square needs 150 width units per 100 height units.
  - Give each line of text its own row.
  - In BFL's tests, a new element in a box of about 40×25 px often did not appear.
  - "Say it twice for edits": the instruction and the rows should agree.
  - Add Keep anchors for anything that must not move.

  — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md); [Layout prompts](https://docs.bfl.ml/guides/prompting_layout.md)
- Writing guidance:
  - Caption: start with medium, setting and light, and put each `<id>` next to the element it names. Describe positions in words too ("in the left foreground").
  - `desc`: material, color, pose, expression.
  - Overlap boxes when objects overlap (a dog's box inside its owner's). Use one box for a distant crowd.
  - A background can be `[0,0,1000,1000]` or only its region.
  - Debugging: check that the token matches the `id`, that y comes before x, and that box size suits the frame.

  — [Layout prompts](https://docs.bfl.ml/guides/prompting_layout.md)
- BFL recommends letting an LLM draft the caption and element table from a short idea plus the aspect ratio. For edits of images not made with boxes, "ask a vision model to list the main elements with their boxes". — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md)
- Pixel→grid helper: `[round(top/h*1000), round(left/w*1000), round(bottom/h*1000), round(right/w*1000)]`. — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md)
- A launch example used 32 boxes (a 4×4 grid of posters, two boxes each). — [Layout prompts](https://docs.bfl.ml/guides/prompting_layout.md)

**FLUX 3.1 Image (structured field, 0–1)**
- `bounding_boxes`: 1 to 32 entries.
  - `id`: max 64 chars, letters/digits/`_`, starting with a letter; defaults to `obj_N`.
  - `desc`: max 1000 chars.
  - `bbox`: `[y_min, x_min, y_max, x_max]`, 0–1 from the top-left.
  - For edits, use `from` (`ref_image_N` or `"target"`) with `src_bbox`/`tgt_bbox`.
  - Cite each box in `prompt` as `<id>`.

  — [FLUX 3.1 API reference](https://docs.bfl.ml/api-reference/utility/generate-an-image-with-flux-3-1.md); [Bounding boxes with FLUX 3.1](https://docs.bfl.ml/flux_3_1/flux31_image_bounding_boxes.md)
- 3.1 differs from 3: a new object uses `from: "target"` (not `null`), and you must omit `src_bbox`, because sending both returns HTTP 422. Remove still uses `tgt_bbox: null`. — [Bounding boxes with FLUX 3.1](https://docs.bfl.ml/flux_3_1/flux31_image_bounding_boxes.md)
- Example: `{"prompt": "Exhibition poster with headline \"MONOLITH\" <title_1> above a fluted terracotta arch <arch_1> on warm bone paper.", "bounding_boxes": [{"id":"title_1","bbox":[0.06,0.08,0.22,0.92],"desc":"Bold charcoal sans-serif headline reading \"MONOLITH\"."}, …], "aspect_ratio":"4:5"}`. — [Bounding boxes with FLUX 3.1](https://docs.bfl.ml/flux_3_1/flux31_image_bounding_boxes.md)
- Boxes guide placement and do not lock pixels. For a strict pixel lock, use a painted `mask` (3.1 only). — [Bounding boxes with FLUX 3.1](https://docs.bfl.ml/flux_3_1/flux31_image_bounding_boxes.md)

**fal format (third variant)**
- fal's FLUX 3 and 3.1 endpoints take `bounding_boxes` as `{label, description, box:{x_min, y_min, x_max, y_max}}` fractions, with the label cited in the prompt as `<fox>`. — [fal flux-3-image](https://fal.ai/models/fal-ai/flux-3-image/llms.txt); [fal flux-3.1](https://fal.ai/models/blackforestlabs/flux-3.1/text-to-image/llms.txt)

### Inferences
- An adapter needs three serializers: BFL v3 (integers 0–1000, y first, in the prompt string), BFL v3.1 (floats 0–1, y first, separate field), and fal (floats, named x/y keys). Swapping x and y is the most likely bug.
- The 32-box cap is explicit for 3.1. For FLUX 3 (in-prompt), no hard cap was stated, but launch examples reached 32.

### Gaps
- No stated maximum box count or JSON length for FLUX 3's in-prompt table.
- Not verified whether FLUX 3.1 also accepts the legacy in-prompt JSON table.

## Q3. API request schema (FLUX 3 vs 3.1), removed fields, pricing

### Takeaway
Both endpoints are async (`POST` with header `x-key`, then poll `polling_url`) and reject unknown fields with 422 (`additionalProperties: false`). FLUX 3 has a minimal schema: no `output_format`, no webhook, boolean `grounding` defaulting to on. FLUX 3.1 adds `mode`, `mask`, `bounding_boxes`, `output_format`, webhooks, and tri-state `grounding` defaulting to off. Neither has `seed`, `guidance`, `steps`, `prompt_upsampling` or `negative_prompt` (Klein adds `seed` and `steps`).

### Cited Findings
**FLUX 3 Image: `POST https://api.bfl.ai/v1/flux-3-image`** — [FLUX 3 API reference](https://docs.bfl.ml/api-reference/utility/generate-an-image-with-flux-3.md)
- `prompt` (string, required)
- `images` (string or array; URL or base64; 1–10)
- `aspect_ratio`: `21:9, 2:1, 16:9, 3:2, 7:5, 4:3, 5:4, 1:1, 4:5, 3:4, 5:7, 2:3, 9:16, 1:2, 9:21` or `auto` (default). Under `auto`, a ratio the prompt asks for wins; otherwise the first reference's framing is kept; with no references, the prompt decides, else 1:1.
- `resolution`: `768sq, 1k` (default), `1.5k, 2k, 4k, match_input` (edits only; keeps the first reference's size, shrunk to 4 MP if larger).
- `width`/`height`: integers 256–6256, set together; at most 16,822,272 px, or 4,194,304 with references; override resolution and aspect ratio.
- `safety_tolerance`: 0–6, default 2. The max is 4 without an approved organization moderation policy.
- `grounding`: boolean, **default true**. Web and image search; false disables both.
- `version`: `"latest"`.
- `user`: opaque end-user id, max 256 chars.
- `additionalProperties: false`.
- Response: `id`, `polling_url`, `cost` (credits), `input_mp`, `output_mp`.
- Errors: 400 if a reference is larger than 16 MP; 422 for an unknown field, blank prompt, invalid value, or an image smaller than 256×256. A failed task can return HTTP 503 with a JSON body (read `status`). Always use the returned `polling_url` (it is regional). — [FLUX 3 Text to Image](https://docs.bfl.ml/flux_3/flux3_image_generate.md)
- Reference images must be at least 256×256 and at most 16 MP. There is no separate `mode` field: the prompt says whether to edit, restyle or combine. — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md)
- `4k` "can take several minutes". `768sq` is for drafts. Exact and `match_input` sizes are billed at the smallest tier with at least as many pixels. — [Technical Parameters](https://docs.bfl.ml/guides/prompting_unified_technical.md)

**FLUX 3.1 Image: `POST https://api.bfl.ai/v1/flux-3.1-image`** — [FLUX 3.1 API reference](https://docs.bfl.ml/api-reference/utility/generate-an-image-with-flux-3-1.md); [FLUX 3.1 overview](https://docs.bfl.ml/flux_3_1/flux31_image_overview.md)
- `prompt` (required)
- `images`: up to 10, or 9 with `mask`; 20 MB each; URL or base64.
- `mask`: white = may change, black = kept pixel-identical to `images[0]`, gray = linear blend. Must match image 1's aspect ratio. Counts as image 10.
- `aspect_ratio`: the same 15 ratios plus `match_first_image` and `auto` (default; chosen from the prompt).
- `resolution`: `1MP, 2MP, 4MP, 8MP, 12MP, 16MP, 1k, 2k, 4k` (area of a 1024/2048/4096 square; 4k = 16.8 MP), `hd` 1280×720, `fhd` 1920×1080, `qhd` 2560×1440, `uhd` 3840×2160 (these set 16:9; add `aspect_ratio:"9:16"` for vertical), `match_first_image`, `auto` (default).
- `width`/`height`: 250,000–16,822,272 px, min side 177 px, within 8:1, no divisible-by-16 rule.
- `safety_tolerance`: 0–6, default 2 (max 4 without an approved policy).
- `grounding`: `"off"` (default), `"auto"`, `"force"` (falls back gracefully if lookup fails).
- `bounding_boxes`: see Q2.
- `mode`: `"quality"` (default; typography, fine detail, multi-reference consistency, 4K) or `"fast"` (volume, previews, latency).
- `output_format`: `jpeg` (default) or `png`.
- `webhook_url`, `webhook_secret`, `version`, `user`.
- `additionalProperties: false`.
- With a webhook, the submit response returns `status:"processing"` and no `polling_url`.
- `result.sample` signed URLs expire after 1 hour. Statuses: `Pending/Reasoning/Generating`, `Ready`, `Request Moderated`, `Content Moderated`, `Task not found`, `Error`.

**FLUX 3 Image Klein: `POST https://api.bfl.ai/v1/flux-3-image-klein`**
- Takes the same fields as FLUX 3 Image "plus `seed`, `steps`, and `output_format`".
- `seed`: 0–4294967295.
- `steps`: 1–16.
- No `match_input` (an edit defaults to the first reference's size).
- `width`/`height` start at 64 px.

— [FLUX 3 Image Klein](https://docs.bfl.ml/flux_3/flux3_image_klein.md); [Klein API reference](https://docs.bfl.ml/api-reference/utility/generate-an-image-with-flux-3-klein.md)

**Removed vs FLUX.2**
- "There is no `negative_prompt`, `guidance`, or `seed` field, and bounding boxes, when you use them, go at the end of the prompt string." "There are no `negative_prompt`, `seed`, `prompt_upsampling`, or `guidance` fields. Unknown fields return `422`." — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md); [Prompt Reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- References moved from FLUX.2's `input_image` … `input_image_8` fields to a single `images` array, and from 8 to 10 references. — [Prompt Reference](https://docs.bfl.ml/guides/prompting_unified_reference.md); [FLUX 3 API reference](https://docs.bfl.ml/api-reference/utility/generate-an-image-with-flux-3.md)
- FLUX 3 Image (not 3.1) also has no `output_format` or `webhook_url` in its schema, so sending them would 422 under `additionalProperties: false`. This is inferred from the schema and was not live-tested. — [FLUX 3 API reference](https://docs.bfl.ml/api-reference/utility/generate-an-image-with-flux-3.md)

**Pricing**
- BFL: 1 credit = $0.01. FLUX 3 Image is "priced per image by `resolution`" (tiers 768sq / 1k ≈1 MP / 1.5k ≈2 MP / 2k ≈4 MP / 4k ≈16 MP). Anything above about 4 MP is billed at the 4k price. The submit response includes `cost`. The dollar values did not render in the fetched page. — [BFL Pricing](https://docs.bfl.ml/quick_start/pricing.md)
- FLUX 3.1 Image (third party, from BFL's release): $0.015 (fast) / $0.030 (quality) per 1 MP image, input images included; 1 MP in about 3 s and 16 MP in under 15 s (company claim). — [LetsDataScience, Dec 4 2026](https://letsdatascience.com/news/black-forest-labs-releases-flux-31-image-with-3-second-gener-d24f9b7c)
- FLUX 3 Image measured costs (third party, BFL-compatible API via APIMart): 768sq $0.0295, 1k $0.0346, 2k $0.0720, 4k $0.4370. References added no cost. Median 1k latency was 26 s, with one outlier at 167 s. — [AI Mojo review](https://aimojo.io/flux-3-image-review/)
- fal list prices: `fal-ai/flux-3-image` is $0.041 (768sq), $0.048 (1K), $0.07 (1.5K), $0.10 (2K), $0.607 (4K). `blackforestlabs/flux-3.1/text-to-image` is $0.03 (1K), $0.06 (2K), $0.28 (4K). — [fal flux-3-image](https://fal.ai/models/fal-ai/flux-3-image/llms.txt); [fal flux-3.1](https://fal.ai/models/blackforestlabs/flux-3.1/text-to-image/llms.txt)
- At launch, FLUX 3 Image API access was 50% off through Oct 8, 2026. — [The Decoder, Oct 2 2026](https://the-decoder.com/black-forest-labs-launches-flux-3-image-with-multi-step-editing-that-leaves-the-rest-of-your-picture-alone/)

### Inferences
- Do not send FLUX.2 fields (`seed`, `guidance`, `steps`, `prompt_upsampling`, `negative_prompt`, `input_image_N`) to either endpoint.
- Do not send 3.1-only fields (`mode`, `mask`, `bounding_boxes`, `output_format`, `webhook_*`, string `grounding`) to the FLUX 3 endpoint, and vice versa (`768sq`, `1.5k`, `match_input`, boolean `grounding` fail on 3.1).
- Grounding defaults are opposite: on for FLUX 3, off for 3.1.
- With no seed, reproducibility depends on editing the result rather than re-rolling.

### Gaps
- BFL's own dollar figures for FLUX 3 / 3.1 / Klein could not be extracted, because the price cells render client-side. Third-party numbers conflict (e.g. 3.1 at $0.015 vs fal $0.03 vs OpenRouter "from $0.0075"). Confirm on https://bfl.ai/pricing.
- The FLUX 3 migration page linked from the guide (`/flux_3/flux3_image_migrate.md`) returned an empty body.

## Q4. Variants and third-party availability

### Takeaway
The BFL image line is now FLUX 3 Image (API plus commercially licensed weights), FLUX 3 Image Klein (5.6B open weights, distilled and Base variants), and FLUX 3.1 Image (API, `fast`/`quality` modes). There are no pro/flex/max tiers as in FLUX.2. Hosted on fal and OpenRouter; I found no Replicate or Together AI listing.

### Cited Findings
- FLUX 3 Image launched around Oct 1–2, 2026: text-to-image, multi-step editing, bounding boxes, 10 references, up to 4K. Available via the BFL API and playground, with commercial weights licensable for self-hosting. An open-weight version was "expected in the coming weeks". — [The Decoder](https://the-decoder.com/black-forest-labs-launches-flux-3-image-with-multi-step-editing-that-leaves-the-rest-of-your-picture-alone/)
- OpenRouter has a dated slug `flux-3-image-20261001`. — [OpenRouter](https://openrouter.ai/black-forest-labs/flux-3-image-20261001)
- Klein: 5.6B parameters, up to 4K, bounding boxes, FLUX Kommunity License.
  - Distilled: 16 steps, CFG 1.
  - Base: 50 steps, CFG 3.5, for LoRA and fine-tuning.
  - Runs down to an RTX 3090.
  - Available on the API and Hugging Face (`black-forest-labs/flux-3-image-klein`, `-base`) and in ComfyUI/Diffusers.
  - LoRA training on Base: rank 32, about 20 images, lr 1e-4, 4000 steps (AI Toolkit `arch: flux3`). LoRAs also run on Distilled.

  — [FLUX 3 Image Klein](https://docs.bfl.ml/flux_3/flux3_image_klein.md)
- FLUX 3.1 Image released Dec 3, 2026. New relative to FLUX 3: painted masks, `fast`/`quality` modes, exact sizes and MP/video-frame presets up to 16.8 MP, structured `bounding_boxes`, tri-state grounding. BFL claims a 14-place rise in Artificial Analysis Elo over FLUX 3 Image (company claim). — [LetsDataScience](https://letsdatascience.com/news/black-forest-labs-releases-flux-31-image-with-3-second-gener-d24f9b7c); [FLUX 3.1 overview](https://docs.bfl.ml/flux_3_1/flux31_image_overview.md)
- OpenRouter: `black-forest-labs/flux-3-1-image` (dated `…-20261203`).
  - BFL is the only provider.
  - Image API `POST /api/v1/images` with `resolution` (1K, 1.5K, 2K, 2.5K, 3.5K, 4K), the same aspect ratios plus `auto`, `output_format`, `quality` (low/high, presumably mapping to fast/quality, unverified), `n` = 1, and `input_references` (up to 10).
  - Price "from $0.0075/image"; localized pages show $0.015.

  — [OpenRouter FLUX 3.1 Image](https://openrouter.ai/black-forest-labs/flux-3-1-image)
- fal:
  - `fal-ai/flux-3-image` (plus `/edit` variants) and `blackforestlabs/flux-3.1/text-to-image`.
  - The fal 3.1 text-to-image page lists only `1k/2k/4k`, with no `mode`, `grounding`, `seed` or reference input.
  - BFL also runs FLUX 3 Max video on fal.

  — [fal flux-3-image](https://fal.ai/models/fal-ai/flux-3-image/llms.txt); [fal flux-3.1](https://fal.ai/models/blackforestlabs/flux-3.1/text-to-image/llms.txt); [BFL Pricing](https://docs.bfl.ml/quick_start/pricing.md)
- Replicate and Together AI: a search found only FLUX.1/FLUX.2 listings (Together's newest is FLUX.2). — [Together BFL models](https://www.together.ai/models-providers/black-forest-labs); [Replicate FLUX collection](https://replicate.com/collections/flux)
- Krea lists FLUX 3 in its model selector. — [Krea FLUX 3](https://www.krea.ai/models/flux-3)

### Inferences
- Host schemas are not passthroughs of BFL's. fal renames box fields and adds `enable_prompt_expansion`/`sync_mode`. OpenRouter uses its own `input_references`/`quality`. Each host needs its own adapter.

### Gaps
- Not found: a Replicate or Together listing for FLUX 3 / 3.1 (it may exist but was not indexed); whether open weights of the full FLUX 3 Image (beyond Klein) were released; and whether a Klein variant exists for 3.1.

## Q5. Character consistency via references; known weaknesses

### Takeaway
To keep a character consistent, use reference images rather than text alone. Refer to them as "image 1", "image 2" by position and say what each supplies. Put the main scene first, because it sets `auto` framing. Known weaknesses: no seed, occasional dropped or duplicated references at 10 inputs, reference background leakage, drift outside edited regions ("usually" identical), grounding altering the intended style, and small-text errors.

### Cited Findings
- Refer to references by position ("image 1" is the first entry in `images`) and say what each supplies, e.g. "the person from image 1 wears the jacket from image 2 and stands in the kitchen from image 3". Under `auto`, the first image sets the aspect ratio, so put the main scene first. — [FLUX 3 Image Editing](https://docs.bfl.ml/flux_3/flux3_image_layout.md); [FLUX 3.1 Edit](https://docs.bfl.ml/flux_3_1/flux31_image_edit.md)
- Style transfer: "Turn Image 1 in the Style of Image 2". — [Prompting Basics](https://docs.bfl.ml/guides/prompting_unified_basics.md)
- Name the edit target precisely enough "that only one thing in the image matches". — [FLUX 3 Image Editing](https://docs.bfl.ml/flux_3/flux3_image_layout.md)
- 3.1 has three edit controls:
  - Instruction edit: at `match_first_image`, it "automatically preserve[s] untouched areas".
  - Boxes: placement, with lighting adapting.
  - Mask: pixel-identical lock. Leave white padding for shadows and reflections and keep gray feathering narrow, or overhangs ghost.

  — [FLUX 3.1 Edit](https://docs.bfl.ml/flux_3_1/flux31_image_edit.md)
- Independent test (third party):
  - One reference kept all five tracked mascot features, while three text-only prompts gave three slightly different characters (sprout count and body color drifted).
  - With 10 references, one input was dropped and two were duplicated (tested at 768sq).
  - Props from reference backgrounds leaked into outputs.
  - Grounding on (the default) turned a requested vintage-postcard style into a tinted photo.
  - No seed means drafts cannot be reproduced at higher resolution.

  — [AI Mojo review](https://aimojo.io/flux-3-image-review/)
- BFL: "Pixels outside the edited boxes usually stay identical". Small new-element boxes (about 40×25 px) often fail. — [Bounding boxes with FLUX 3 Image](https://docs.bfl.ml/flux_3/flux3_image_bounding_boxes.md)
- Third-party reviewers note that BFL's quality and win-rate claims are self-reported, and that some early reviews could not test the model before access widened. — [Krea](https://www.krea.ai/models/flux-3); [IBTimes SG](https://www.ibtimes.sg/A000NZD); [eesel review](https://www.eesel.ai/blog/flux-3-review)

### Inferences
- For a recurring character: send a clean character reference as a fixed `images` entry, name it in every prompt ("the character from image 2"), and keep the scene image first. For FLUX 3 specifically, set `grounding:false` for fictional or stylized work to avoid web references overriding the style.
- To limit leakage, use references with plain backgrounds, or state in the prompt what each image contributes ("only the character's appearance from image 2").

### Gaps
- No systematic tests found on hands or anatomy, multi-character identity retention, or 3.1-specific weaknesses. No official BFL guidance on character sheets for FLUX 3 beyond multi-reference.
