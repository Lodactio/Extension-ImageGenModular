# FLUX Family (Black Forest Labs) and Derivatives: Prompting and Generation Settings (as of December 2026)

Scope: FLUX.1 [dev]/[schnell]/[pro]/1.1 [pro]/Ultra, FLUX.1 Kontext, FLUX.1 Krea [dev], FLUX.2 ([pro], [flex], [max], [dev], [klein] 4B/9B + Base), and Chroma. Status flag: **BFL shipped FLUX 3 Image (Oct 2026) and FLUX 3.1 Image (Dec 3, 2026)**, so FLUX.2 is no longer BFL's newest image model. Its prompting conventions differ (bounding-box layout, no seed/guidance fields). Brief notes on it are included so a writer can flag the change.

Doc-domain note: BFL docs are served at both `docs.bfl.ai` and `docs.bfl.ml` (the llms.txt index uses `.ml`). Several older `docs.bfl.ai/guides/...` URLs (e.g. the Kontext i2i prompting guide) now return 404 — [docs.bfl.ai/guides/prompting_guide_kontext_i2i](https://docs.bfl.ai/guides/prompting_guide_kontext_i2i) (404 on 2026-12-11). The general "prompting summary" page now covers FLUX 3 Image — [BFL prompting summary](https://docs.bfl.ai/guides/prompting_summary).

---

## 1. Prompt style: natural language vs. keywords, length, structure, quality tags, weighting

### Takeaway
Every FLUX model uses a large LLM-style text encoder (T5-XXL for FLUX.1/Chroma, a Mistral 24B VLM for FLUX.2 [dev], Qwen3 8B for klein 9B), so write descriptive prose, putting the most important things first: subject → action → style → context/setting → lighting/camera. 30–80 words suits most FLUX.2 prompts. Keyword soups and "masterpiece/8k" tags are not needed, and weighting syntax like `(word:1.3)` is not a FLUX feature.

### Cited Findings
- FLUX.2 official framework: "Subject + Action + Style + Context." Priority order: main subject, key action, critical style, essential context, then secondary details. FLUX.2 "pays more attention to what comes first." — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- FLUX.2 length tiers: short (10–30 words) for exploration; medium (30–80 words) "usually ideal for most projects"; long (80+) for complex scenes. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- Generic quality phrases are weak. Specific camera details work better than "professional photo". For photorealism, name the camera, lens and film stock (e.g. "Shot on Fujifilm X-T5, 35mm f/1.4", "shot on Kodak Portra 400", "80s vintage", "2000s digicam"). — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- FLUX.2 [klein]: "Write in prose, not keyword lists… describe scenes like a novelist". The model "receives the text exactly as written" (no upsampling on klein). Describe the light source, its direction and softness. For consistency, end with `Style: [style]. Mood: [mood].` — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md); [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview) (klein has no prompt upsampling)
- FLUX.2 prompts work in many languages, but English tends to be most precise. Prompting in the content's native language can give "more culturally authentic results". — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md); [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- Text encoders: FLUX.2 pairs a "Mistral-3 24B parameter vision-language model" (linked to Mistral Small 3.2) with a rectified-flow transformer — [BFL FLUX.2 blog](https://bfl.ai/blog/flux-2). klein 9B uses an 8B Qwen3 text embedder — [BFL klein blog](https://bfl.ai/blog/flux2-klein-towards-interactive-visual-intelligence). Chroma uses T5-XXL — [Chroma1-HD model card](https://huggingface.co/lodestones/Chroma1-HD).
- FLUX.1 Krea [dev] model card: "Prompt following is heavily influenced by the prompting-style". Its own example is short and tag-like ("Astronaut in a jungle, cold color palette, muted colors, detailed, 8k"), so short comma-style prompts are tolerated. — [FLUX.1-Krea-dev HF card](https://huggingface.co/black-forest-labs/FLUX.1-Krea-dev)
- FLUX.1 [schnell] diffusers example uses `max_sequence_length=256` (T5 token budget). Prompts longer than about 256 T5 tokens are truncated on schnell. — [FLUX.1-schnell HF card](https://huggingface.co/black-forest-labs/FLUX.1-schnell)

### Inferences
- A good FLUX prompt template: `[Subject with concrete attributes] [doing action] in/at [setting]. [Style/medium]. [Lighting: source, direction, quality]. [Camera/lens/film or composition]. [Mood].` Put text-in-image and critical colors early.
- Quality tags ("masterpiece, best quality, 8k") come from SD/Danbooru-tagged models. On FLUX they mostly waste tokens and can push toward a glossy "AI look". Prefer concrete photographic or medium descriptors. (Inference: BFL guidance favors specificity over generic quality terms. No BFL page explicitly says tags "hurt".)
- `(word:1.3)` weighting is an A1111/Comfy CLIP-conditioning convention. With T5/LLM encoders it is either ignored or parsed as literal text unless a UI implements it. Express emphasis through word order and repetition or detail instead.

### Gaps
- I found no official BFL FLUX.1 prompting guide still live. The current summary page has been repurposed for FLUX 3. FLUX.1 [dev] T5 limit of 512 tokens (vs 256 for schnell) comes from the diffusers defaults I remember and was not re-verified this session.
- I found no primary source measuring whether quality tags actively degrade FLUX output. Treat that as community opinion.

---

## 2. Official BFL guidance: FLUX.2 JSON/structured prompts, hex colors, text rendering, multi-reference; Kontext edit phrasing

### Takeaway
FLUX.2 supports JSON structured prompts (scene/subjects/style/color_palette/lighting/mood/background/composition/camera), hex colors tied to specific objects, and quoted text. It accepts up to 8 API references for pro/flex/max (10 in Playground), 4 for klein, and about 6 for dev, with each image's role stated explicitly. Kontext edits should state only what changes, use specific verbs, and say explicitly what to preserve ("while maintaining the same facial features…").

### Cited Findings
**FLUX.2 JSON prompting**
- Base schema keys: `scene`, `subjects` (each with `description`, `position`, `action`), `style`, `color_palette`, `lighting`, `mood`, `background`, `composition`, `camera` (`angle`, `lens`, `depth_of_field`). For product color control, split products into parts with exact hex colors and set `"color_match": "exact"` per subject. Infographic template keys: `type`, `title`, `subtitle`, `sections`, `color_scheme`, `style`. FLUX.2 "understands both formats equally well". JSON suits production and automation, prose suits quick iteration. Iterate by changing one element at a time. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- JSON structured prompts are explicitly listed for FLUX.2 [pro] and [max]. — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)

**Hex colors**
- Introduce a color with the word "color" or "hex" before the code, and tie each code to a specific object. For gradients, give start and end colors ("starting with color #02eb3c and finishing with color #edfa3c"). Vague usage like "use #FF0000 somewhere" "may produce inconsistent results." In JSON, colors can be arrays. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)

**Text rendering**
- Put the exact text in quotation marks and specify placement, style, size and color, e.g. "The logo text 'ACME' in color #FF5733". — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- For [pro]/[max]: front-load text descriptions and keep strings short. — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- [flex] is "specialized for typography and small details". More steps improve text accuracy (BFL shows 6/20/50-step comparisons). — [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview); [BFL FLUX.2 blog](https://bfl.ai/blog/flux-2)

**Multi-reference (FLUX.2)**
- Limits: [max]/[pro]/[flex] up to 8 via API (`input_image` … `input_image_8`), 10 in Playground. [klein] 4B/9B up to 4 (`input_image` … `input_image_4`). [dev] recommended max 6, set by inference code. [pro] has a 9 MP input+output budget: 8 refs at 1 MP output, 7 at 2 MP. — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md); [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview)
- The FLUX.2 prompting guide also lists [flex] at 10. This conflicts with the API reference (8 slots, `input_image_2`…`_8`). Treat 8 as the API limit. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2); contradicted by [FLUX.2 [flex] API reference](https://docs.bfl.ml/api-reference/models/generate-or-edit-an-image-with-flux2-[flex].md)
- Assign each reference a role in the prompt (e.g. subject from image 1, style from image 2). — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)

**Kontext (FLUX.1 Kontext [pro]/[max]/[dev]) edit phrasing**
- Specify only what should change, since the input image supplies the rest. Preserve explicitly ("while maintaining the same facial features and hairstyle"). Prefer specific verbs ("change the clothes" over "transform the person"). For multiple changes, add as many explicit details as possible. Text edits use the form `Replace 'joy' with 'BFL'`. — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- Text edits use the pattern Replace '[original text]' with '[new text]', and capitalization is kept as typed. Bright colored boxes drawn on the input can target a local edit, e.g. "Replace text with 'COOL!!'", and the boxes are removed in the output. Edits can be chained iteratively ("It's now snowing, everything is covered in snow."). Output matches input dimensions rounded to multiples of 32. `aspect_ratio` ranges 3:7 to 7:3 on the edit page (the API schema says 21:9–9:21). BFL now says "For new projects, we recommend FLUX.2." — [BFL Kontext image editing](https://docs.bfl.ml/kontext/kontext_image_editing.md); [Kontext [pro] API reference](https://docs.bfl.ml/api-reference/models/edit-or-create-an-image-with-flux1-kontext-[pro].md)
- Kontext [pro] API exposes `input_image_2`..`_4` as "experimental multiref". — [Kontext [pro] API reference](https://docs.bfl.ml/api-reference/models/edit-or-create-an-image-with-flux1-kontext-[pro].md)

**Character consistency**
- For comics and sequences, repeat the detailed character description in every panel prompt. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)

### Inferences
- Kontext edit template: `[Specific verb] [specific target] to [new state], while maintaining [identity features / composition / pose / lighting / background] exactly as in the original.` Name the subject ("the woman with short black hair") rather than "her/it" when there are several subjects.
- FLUX.2 multi-ref template: `The person from image 1 wearing the jacket from image 2, standing in the location from image 3, rendered in the style of image 4. [rest of scene].`
- A writer LLM can emit FLUX.2 JSON when the user needs exact brand colors or multi-subject placement, and plain prose otherwise.

### Gaps
- The original standalone Kontext i2i prompting guide (which, from memory, advised a 512-token prompt max, avoiding the vague verb "transform", naming subjects instead of pronouns, and quoting text for edits) now 404s. Only the "transform" and quoting advice is re-confirmed above. **The 512-token limit is unverified.** The Kontext [pro] API reference states no token limit.
- No official schema validation exists for FLUX.2 JSON. The keys are guidance, not a strict schema.

---

## 3. Negative prompts

### Takeaway
No official BFL FLUX endpoint (FLUX.1 dev/schnell/pro/Ultra, Kontext, FLUX.2 all variants, FLUX 3) has a negative prompt field. Rewrite every negation as a positive description. Chroma (de-distilled, real CFG) does support negative prompts. Local hacks for FLUX dev exist (true-CFG/"dynamic thresholding" nodes) but cost about 2x compute and are community workarounds.

### Cited Findings
- "FLUX.2 does not support negative prompts." Describe what you want instead, e.g. "sharp focus throughout" rather than "no blur." — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- FLUX.2 [pro]/[max]: negative prompts not supported. — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)
- FLUX 3 Image: no `negative_prompt` field. Replace negatives with positives ("no people" becomes "empty", "deserted", "solitary"; "not running" becomes "standing still"). If an element persists, name the replacement more specifically, put it earlier, add detail and scene context. In edits, removal instructions like "Remove the cat from the sofa" work. — [BFL technical parameters (FLUX 3)](https://docs.bfl.ml/guides/prompting_unified_technical.md)
- fal.ai FLUX.1 [dev] input schema has no `negative_prompt`. — [fal.ai flux/dev API](https://fal.ai/models/fal-ai/flux/dev/api)
- FLUX.1 [schnell] runs at `guidance_scale=0.0`, so there is no CFG and therefore no negative conditioning. — [FLUX.1-schnell HF card](https://huggingface.co/black-forest-labs/FLUX.1-schnell)
- FLUX.1 [dev], Krea [dev] and FLUX.2 [dev] are guidance-distilled, so `guidance_scale` is an embedded distilled-guidance input, not true CFG. — [FLUX.1-Krea-dev HF card](https://huggingface.co/black-forest-labs/FLUX.1-Krea-dev); [FLUX.2-dev HF card](https://huggingface.co/black-forest-labs/FLUX.2-dev)
- Chroma1-HD's diffusers examples pass a `negative_prompt` (comma-separated descriptive terms) with `guidance_scale=3.0`. — [Chroma1-HD HF card](https://huggingface.co/lodestones/Chroma1-HD)

### Inferences
- For an LLM prompt writer: never output a "Negative prompt:" block for BFL-hosted FLUX. Fold the intent into positive wording ("clean empty background", "natural skin texture with visible pores", "deep depth of field, everything in focus").
- Avoid writing "no X" in the positive prompt. Mentioning X can introduce it. (Consistent with BFL's "describe what you want" guidance. The mechanism is the community explanation.)
- FLUX.2 [klein] Base (undistilled) likely runs with real CFG locally and so could accept negatives in ComfyUI, but BFL does not document this.

### Gaps
- No BFL statement on negative prompts for klein Base. No primary source found for true-CFG-with-negatives quality on FLUX.1 dev (community only, not verified this session).

---

## 4. Settings: guidance, steps, samplers, resolution, API parameters

### Takeaway
FLUX.1 [dev]: distilled guidance about 3.5, 20–50 steps (28 is the fal default). [schnell]: 4 steps, guidance 0. Krea [dev]: guidance about 4.5. FLUX.2 [dev]: guidance 4, 28–50 steps. FLUX.2 [flex] API: steps ≤50 (default 50), guidance 1.5–10 (default 5). klein distilled: 4 steps. Chroma1-HD: real CFG about 3, about 40 steps, with negatives. Dimensions are multiples of 16 (32 for Kontext output). About 1–2 MP is the sweet spot, and FLUX.2 goes up to 4 MP.

### Cited Findings
**Local / open-weight**
- FLUX.1 [schnell]: `guidance_scale=0.0`, `num_inference_steps=4`, `max_sequence_length=256`. 12B. Apache-2.0. — [FLUX.1-schnell HF card](https://huggingface.co/black-forest-labs/FLUX.1-schnell)
- FLUX.1 [dev] on fal: `num_inference_steps` default 28, `guidance_scale` default 3.5, `image_size` presets `square_hd`, `square`, `portrait_4_3`, `portrait_16_9`, `landscape_4_3` (default), `landscape_16_9` or `{width,height}`. Also `acceleration` (`none`/`regular`/`high`), `enable_safety_checker`, `output_format` jpeg/png. — [fal.ai flux/dev API](https://fal.ai/models/fal-ai/flux/dev/api)
- FLUX.1 Krea [dev]: `guidance_scale=4.5` at 1024×1024 in the official example. It is a drop-in replacement for FLUX.1 [dev] and is guidance-distilled. FLUX.1 [dev] Non-Commercial License. — [FLUX.1-Krea-dev HF card](https://huggingface.co/black-forest-labs/FLUX.1-Krea-dev)
- FLUX.2 [dev]: 32B rectified flow transformer, guidance-distilled. The example uses `num_inference_steps=50` ("28 steps can be a good trade-off") and `guidance_scale=4`. FLUX Non-Commercial License. — [FLUX.2-dev HF card](https://huggingface.co/black-forest-labs/FLUX.2-dev)
- FLUX.2 [klein] (released 2026-01-15): 9B and 4B are step-distilled to 4 steps and sub-second. Base 4B/9B are undistilled, for fine-tuning and LoRA, with higher diversity. FP8/NVFP4 quantized versions exist. 4B is about 13 GB VRAM. Licenses: 4B and 4B Base Apache-2.0; 9B and 9B Base FLUX NCL. — [BFL klein blog](https://bfl.ai/blog/flux2-klein-towards-interactive-visual-intelligence); [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview)
- Chroma1-HD: 8.9B, based on FLUX.1-schnell, T5-XXL, Apache-2.0. Example settings are `num_inference_steps=40`, `guidance_scale=3.0`, with negative prompt. Chroma1-Flash is the "fast CFG 'baked'" variant. — [Chroma1-HD HF card](https://huggingface.co/lodestones/Chroma1-HD)

**Resolution**
- FLUX.2: min 64×64, max 4 MP, multiples of 16, up to 2 MP recommended for most uses. Common ratios 1:1, 16:9, 9:16, 4:3, 21:9. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- Kontext output: matches input rounded to multiples of 32. — [BFL Kontext image editing](https://docs.bfl.ml/kontext/kontext_image_editing.md)

**BFL API parameter names**
- FLUX1.1 [pro] Ultra: `prompt`, `aspect_ratio` (default "16:9", 21:9–9:21), `raw` (bool, default false: "less processed, more natural-looking images"), `image_prompt` (base64), `image_prompt_strength` (0–1, default 0.1), `seed`, `safety_tolerance` (0–6, default 2, 0 is strictest), `output_format` (jpeg default/png/webp), `prompt_upsampling` (default false), `webhook_url`, `webhook_secret`. — [Ultra API reference](https://docs.bfl.ml/api-reference/models/generate-an-image-with-flux11-[pro]-ultra-mode.md)
- FLUX.1 Kontext [pro]: `prompt`, `input_image` (+ experimental `input_image_2..4`), `seed`, `aspect_ratio`, `output_format` (default **png**), `safety_tolerance` (0–6, default 2), `prompt_upsampling` (default false), `user`, webhooks. — [Kontext [pro] API reference](https://docs.bfl.ml/api-reference/models/edit-or-create-an-image-with-flux1-kontext-[pro].md)
- FLUX.2 [flex] (`POST /v1/flux-2-flex`): `prompt`, `prompt_upsampling` (default **true**), `input_image`..`input_image_8`, `width`/`height` (min 64), `steps` (1–50, default 50), `guidance` (1.5–10, default 5: "higher values improve prompt adherence at the cost of realism"), `seed`, `safety_tolerance` (0–6, default 2, but max 5 without an approved moderation policy), `output_format`, `user`, webhooks. — [FLUX.2 [flex] API reference](https://docs.bfl.ml/api-reference/models/generate-or-edit-an-image-with-flux2-[flex].md)
- The FLUX.2 prompting guide suggests [flex] `guidance: 4.5`, `steps: 50`. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- FLUX.2 endpoints: `flux-2-pro` (fixed snapshot) vs `flux-2-pro-preview` (latest weights), `flux-2-klein-9b` vs `flux-2-klein-9b-preview` (KV caching). Same API contract. [klein] has no prompt upsampling. [max] adds grounding search. — [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview)
- `prompt_upsampling` "expands short prompts while preserving original intent". — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)

### Inferences
- If the LLM writes a detailed prompt, set `prompt_upsampling=false`, which matters most on FLUX.2 [flex] where it defaults to true. Otherwise BFL's upsampler may rewrite carefully chosen details. This follows from the documented behavior and is not a BFL recommendation.
- Use Ultra `raw=true` for candid or documentary photorealism (less polished look, which helps "AI sheen"). Keep `raw=false` for stylized or commercial gloss.
- Local FLUX.1 dev in ComfyUI: the widely used default is Euler sampler + "simple" (or "beta") scheduler, FluxGuidance 3.5, CFG 1.0, 20–30 steps. **Not re-verified this session; community convention from memory.**

### Gaps
- I did not fetch the FLUX1.1 [pro] (non-Ultra) or FLUX.1 [dev] BFL API references. From memory they take `width`/`height` (multiples of 32, 256–1440) and, for dev, `steps`/`guidance`. Unverified.
- I did not fetch FLUX.2 [pro]/[max]/[klein] API refs individually. [pro]/[max] reportedly do not expose `steps`/`guidance` (only [flex] is described as having adjustable steps/guidance — [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview)).
- `safety_tolerance` max differs by page (6 on Ultra/Kontext, 5 without approved policy on FLUX.2 flex).
- No primary source found for Chroma sampler/scheduler recommendations.

---

## 5. Known weaknesses and prompt-side mitigations

### Takeaway
FLUX.1 [dev] is known for "plastic"/waxy skin, a cleft "Flux chin", heavy shallow-DOF bokeh and same-face. Prompting alone helps only partly. The levers are: lower distilled guidance (about 2–2.5 for faces), explicit texture and camera/film descriptors, Ultra `raw` mode, Krea [dev] (aesthetic-photography finetune), or LoRAs. FLUX.2/klein still show plastic skin in some reports.

### Cited Findings
- Plastic skin and the "flux chin" are the main complaints about Flux Dev, and upscaling makes them worse. — [weirdwonderfulai: Flux plastic skin](https://weirdwonderfulai.art/general/flux-plastic-skin-finally-fixed/)
- Users report prompt changes alone often fail to fix plastic skin. — [stable-diffusion-art forum](https://stable-diffusion-art.com/forums/topic/fix-flux-plastic-skin)
- A community "defluxify skin" technique blends conditioning at different FluxGuidance values (about 2.3 on the face up to 3.5 on hair/eyes). — [r/StableDiffusion mirror](https://redlib.ssps.io/r/StableDiffusion/comments/1i7ip4e/defluxify_skin_simple_method) (snippet only; not fully verified)
- Cleft-chin discussions on the official FLUX.1-dev repo. — [HF discussion #45 "cleft chin"](https://huggingface.co/black-forest-labs/FLUX.1-dev/discussions/45)
- Plastic skin is reported on FLUX.2 klein 9B as well (third-party tutorial). — [aistudynow](https://aistudynow.com/how-to-fix-the-plastic-skin-bug-in-flux-2-klein-9b-enhance-realism/)
- Ultra `raw` produces "less processed, more natural-looking images". — [Ultra API reference](https://docs.bfl.ml/api-reference/models/generate-an-image-with-flux11-[pro]-ultra-mode.md)
- Krea [dev] focuses on aesthetic photography and is a drop-in for dev. — [FLUX.1-Krea-dev HF card](https://huggingface.co/black-forest-labs/FLUX.1-Krea-dev)
- [flex] `guidance`: higher improves prompt adherence "at the cost of realism", so lower guidance is more realistic. — [FLUX.2 [flex] API reference](https://docs.bfl.ml/api-reference/models/generate-or-edit-an-image-with-flux2-[flex].md)
- Replace "no blur" with "sharp focus throughout" (anti-bokeh phrasing). — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)

### Inferences
- Prompt mitigations to include for realistic people: concrete camera and film ("shot on Kodak Portra 400, 35mm, candid snapshot"), "natural skin texture with visible pores and minor imperfections", explicit age/ethnicity/face-shape/jaw descriptors (e.g. "soft rounded chin", "narrow jaw"), which also fight same-face, and "deep depth of field, background in sharp focus" or "f/8" against bokeh. Avoid "beautiful, flawless, perfect skin, studio portrait", which pull toward the glossy default.
- For same-face, give each person a name plus distinctive attributes (age, build, hairstyle, freckles, glasses).

### Gaps
- No BFL-acknowledged documentation of the chin/plastic-skin issue. All evidence is community. Effectiveness of specific anti-chin wording is unverified.

---

## 6. Recurring characters, multi-subject prompts, spatial layout

### Takeaway
FLUX has no persistent character memory. Repeat a fixed, detailed "character sheet" description verbatim in every prompt, or use reference images (Kontext / FLUX.2 multi-ref, up to 4–8). For multiple subjects, give each its own description and position (FLUX.2 JSON `subjects[].position`). FLUX 3 adds bounding boxes.

### Cited Findings
- Repeat detailed character descriptions in every panel prompt. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- JSON `subjects` entries carry `description`, `position`, `action`. — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- Kontext "excels at character consistency, even after multiple edits", via iterative editing. — [BFL Kontext image editing](https://docs.bfl.ml/kontext/kontext_image_editing.md)
- Multi-reference: describe each image's role (subject from image 1, style from image 2). — [BFL FLUX.2 prompting guide](https://docs.bfl.ai/guides/prompting_guide_flux2)
- FLUX 3 Image layout: an element table of `{"id","bbox","desc"}` with `[top, left, bottom, right]` on a 0–1000 grid, cited in the caption as `<id>`, with aspect ratio matched to the boxes. Edits are phrased "Modify <ref_image_0> by replacing … with … Keep the rest of the image exactly unchanged, preserving …". — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md)

### Inferences
- For multi-subject prose prompts, anchor each subject to an explicit position ("On the left, a tall elderly man in a grey coat…; on the right, a young girl in a yellow raincoat…") and keep attributes adjacent to their noun to reduce attribute bleed.

### Gaps
- No official numbers on how many distinct subjects FLUX.1/FLUX.2 handle reliably.

---

## 7. Hosts and parameter differences

### Takeaway
BFL API uses `prompt`, `aspect_ratio` or `width`/`height`, `steps`, `guidance`, `seed`, `safety_tolerance`, `output_format`, `raw`, `prompt_upsampling`, and `input_image[_N]`. fal.ai renames these (`image_size`, `num_inference_steps`, `guidance_scale`, `enable_safety_checker`). Local tools (ComfyUI/Forge) expose FluxGuidance separately from CFG.

### Cited Findings
- BFL parameters: see Section 4. — [Ultra API reference](https://docs.bfl.ml/api-reference/models/generate-an-image-with-flux11-[pro]-ultra-mode.md); [FLUX.2 [flex] API reference](https://docs.bfl.ml/api-reference/models/generate-or-edit-an-image-with-flux2-[flex].md)
- fal.ai FLUX.1 [dev]: `prompt`, `image_size` (presets or `{width,height}`), `num_inference_steps` (28), `guidance_scale` (3.5), `seed`, `num_images`, `enable_safety_checker`, `output_format`, `acceleration`. No negative prompt. — [fal.ai flux/dev API](https://fal.ai/models/fal-ai/flux/dev/api)
- FLUX.2 launched via the BFL Playground, API and launch partners. — [BFL FLUX.2 blog](https://bfl.ai/blog/flux-2)
- FLUX.2 [klein] 4B/9B weights run locally in ComfyUI. Pro/Flex/Max are API-only. — [BFL FLUX.2 overview](https://docs.bfl.ai/flux_2/flux2_overview); [prodia klein docs](https://docs.prodia.com/models/flux-2-klein/)

### Inferences
- An integration should map one internal schema to host-specific names: steps→`steps`|`num_inference_steps`, guidance→`guidance`|`guidance_scale`, size→`aspect_ratio`/`width,height`|`image_size`.

### Gaps
- Not verified this session: Together AI, Replicate, OpenRouter and Pollinations parameter schemas for FLUX. From memory, Together uses `steps` (schnell about 1–4), `width`/`height`. Replicate uses `aspect_ratio`, `num_inference_steps`, `guidance`, `go_fast`, `megapixels`. Pollinations exposes `model=flux` with `width`, `height`, `seed`, `nologo`, `enhance` URL params. Confirm before relying on these.

---

## 8. Model timeline and what is outdated (December 2026)

### Takeaway
FLUX.1 (2024) and Kontext (2025) are legacy. BFL recommends FLUX.2 (Nov 2025) for new projects on those pages. FLUX.2 [max] followed in Dec 2025 and [klein] in Jan 2026. FLUX 3 Image (Oct 2026) and FLUX 3.1 Image (Dec 3, 2026) are now BFL's newest models.

### Cited Findings
- FLUX.2 launched Nov 25, 2025 ([pro], [flex], [dev] 32B open weights, Apache-2.0 VAE; [klein] "coming soon"). — [BFL FLUX.2 blog](https://bfl.ai/blog/flux-2)
- [max] followed Dec 16, 2025 with grounding search and up to 10 references. — [invideo guide, Aug 2026 (third-party)](https://invideo.io/blog/flux-ai-image-generator/)
- klein released Jan 15, 2026. — [BFL klein blog](https://bfl.ai/blog/flux2-klein-towards-interactive-visual-intelligence)
- Kontext and FLUX.2 pages: "For new projects, we recommend FLUX.2". No formal deprecation notice for FLUX.1 found. — [BFL llms.txt / Kontext page](https://docs.bfl.ml/kontext/kontext_image_editing.md)
- FLUX 3 Image launched Oct 2026 (up to 10 refs, 4K, bounding-box layout, web grounding by default). FLUX 3.1 Image was released Dec 3, 2026 with mask-based editing, $0.015 fast / $0.030 quality per 1 MP. — [The Decoder](https://the-decoder.com/black-forest-labs-launches-flux-3-image-with-multi-step-editing-that-leaves-the-rest-of-your-picture-alone/); [letsdatascience](https://letsdatascience.com/news/black-forest-labs-releases-flux-31-image-with-3-second-gener-d24f9b7c); [BFL FLUX 3 Image overview](https://docs.bfl.ml/flux_3/flux3_image_overview.md)
- FLUX 3 Image request has no `seed`, `prompt_upsampling`, `guidance` or `negative_prompt` (unknown fields give a 422). Resolution presets are `768sq`, `1k`, `1.5k`, `2k`, `4k`, `match_input`. It has 15 aspect ratios plus `auto`. "Start short — the model expands the prompt." — [BFL unified prompt reference](https://docs.bfl.ml/guides/prompting_unified_reference.md); [BFL technical parameters](https://docs.bfl.ml/guides/prompting_unified_technical.md)

### Inferences
- Treat FLUX.1 advice (T5 prose, guidance 3.5, chin/plastic-skin workarounds) as legacy but still relevant for local open-weight use (dev/schnell/Krea/Chroma are widely deployed).
- The FLUX 3 prompting style (start short, let the model expand) reverses the FLUX.2 advice of a 30–80 word detailed prompt. Do not carry FLUX.2 parameters (seed/guidance/prompt_upsampling) to FLUX 3 endpoints.

### Gaps
- FLUX 3 open-weight ("klein"/dev) release status is unclear. An API page for "flux-3-klein" exists in llms.txt, but I did not verify licensing or weights. Whether Chroma has newer releases (e.g. Radiance) beyond Chroma1-HD/Flash was not verified.
