# Prompting and Settings for Anime / Danbooru-Tag Models: Pony V6/V7, Illustrious XL, NoobAI-XL, Animagine XL 4.0, NovelAI V3 to V5

Researched 2026-12-11. Civitai pages returned HTTP 403 to the fetcher, so Pony and NoobAI guidance comes from Hugging Face mirrors and model cards. The NoobAI and Illustrious card text was read from the raw README files on huggingface.co. NovelAI guidance comes from docs.novelai.net. Release status as of December 2026: **NovelAI Diffusion V5 (Full and Curated) is NovelAI's current model, released around 20–21 August 2026. V4.5 and V4 are "previous" models.** Pony V7 (AuraFlow) is released, but its tag control is weaker than V6's. Illustrious lists v3.0/v3.5 vpred in its series, but I found no official open-weight settings sheet for them.

## 1. Tag conventions and tag ORDER per model

### Takeaway
Every SDXL-anime model here was trained on Danbooru-style captions. The safe default order is: count tag (1girl/2boys), then character, then series/copyright, then artist, then rating, then general tags, with quality tags at the start or end as each model specifies. Pony V6 is the exception: it puts the score chain first and also accepts natural language.

### Cited Findings
- On Danbooru itself, tags use underscores in place of spaces (`black_rock_shooter`). Ambiguous names get a parenthesized qualifier, e.g. `black_rock_shooter_(character)`. Tag categories are artist, character, copyright, meta and general — [Danbooru howto:tag](https://danbooru.donmai.us/wiki_pages/howto:tag)
- The NoobAI card's own example prompts use spaces and escaped parentheses: `arlecchino \(genshin impact\)`, `horror \(theme\)`. They write artists as `artist:john_kafka`. So in A1111/Forge/ComfyUI, escape the parentheses of a qualifier, or they are read as weight syntax — [NoobAI-XL V-Pred 1.0 card](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)
- NoobAI caption order: `<1girl/1boy/1other/...>, <character>, <series>, <artists>, <special tags>, <general tags>, <other tags>` — [NoobAI-XL V-Pred 1.0](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0); [NoobAI-XL 1.1](https://huggingface.co/Laxhar/noobai-XL-1.1)
- Animagine XL 4.0 order: start with the count tag (`1girl`/`1boy`/`1other`), then character name, then series, then rating tag; the remaining tags can go in any order; quality tags go last. The card says natural-language prompts "may work poorly" because the model was trained on tag captions — [Animagine XL 4.0 card](https://huggingface.co/cagliostrolab/animagine-xl-4.0)
- NovelAI's recommended order: "1boy, 1girl, characters, series, everything else in any order". On Anime V3 and lower, a tag's effect is stronger the earlier it appears — [NovelAI docs: Tags](https://docs.novelai.net/en/image/tags/); [NovelAI docs: Models](https://docs.novelai.net/en/image/models)
- NovelAI renamed some tags because `|` is its prompt-mixing separator: `v` becomes `peace sign`, `eyepatch bikini` becomes `square bikini`, `tachi-e` becomes `character image` — [NovelAI docs: Tags](https://docs.novelai.net/en/image/tags/)
- Pony V6 template: `score_9, score_8_up, score_7_up, score_6_up, score_5_up, score_4_up, just describe what you want, tag1, tag2`. Natural language works in most cases, and tags after it boost elements. Artist names were removed from the training data, so artist tags do not work on Pony V6 — [Pony Diffusion V6 XL mirror of author card](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL)
- Illustrious v0.1 card: do not overuse critical composition tags (`close-up`, `upside-down`, `cowboy shot`) because they can conflict. Use one fitting framing tag (`upper body`, `cowboy shot`, `portrait`, `full body`) — [Illustrious-xl-early-release-v0 card](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)
- Illustrious v1.0 supports "plain English descriptions, precise tags, or both". Its knowledge cutoff is June 2024 — [Illustrious-XL-v1.0 card](https://huggingface.co/OnomaAIResearch/Illustrious-XL-v1.0)
- NoobAI was trained on full Danbooru plus e621 datasets, with native tags and natural-language captions. Its Danbooru data runs to about 2024-10-23 — [NoobAI-XL V-Pred 1.0](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)

### Inferences
- A tokenizer does not care about underscores, but the community uses spaces for most tags. Keep underscores only where a tag's identity depends on them, such as emoticon tags like `^_^`. This is community convention and not documented by the model cards. NovelAI's autocomplete shows tags with spaces.
- Universal order for a prompt-writing LLM: `[quality prefix if model wants it first], count, character_(series), series, artist(s), rating, subject appearance (hair → eyes → body → clothing → accessories), expression/pose/action, framing/camera, background/setting, lighting/style, [quality suffix if model wants it last]`.
- Use Danbooru character tags only when the model knows the character. For original characters, spell out the appearance with general tags.

### Gaps
- No primary source on whether underscores vs spaces measurably changes output on these SDXL models. The guidance above is convention only.

## 2. Model-specific quality, score, year, aesthetic and rating tags

### Takeaway
Each family has its own quality vocabulary, and mixing vocabularies wastes tokens. Pony V6 uses the score_ chain plus source_/rating_ tags. Illustrious and NoobAI use `masterpiece, best quality` plus NoobAI's `very awa` aesthetic tag and `newest`/`year XXXX` date tags. Animagine 4 uses `masterpiece, high score, great score, absurdres`. NovelAI applies its own "Add Quality Tags" string, which differs by model version.

### Cited Findings
**Pony Diffusion V6 XL**
- Use the full chain `score_9, score_8_up, score_7_up, score_6_up, score_5_up, score_4_up`. `score_9` alone "has a much weaker effect". Source tags: `source_pony`, `source_furry`, `source_cartoon`, `source_anime`. Rating tags: `rating_safe`, `rating_questionable`, `rating_explicit`. Pony needs no extra modifiers like "hd" or "masterpiece" — [Pony V6 author card mirror](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL)
- Community explanation: a training error mislabeled the score tags, which is why the full `_up` chain is the practical default — [stable-diffusion-art Pony guide](https://stable-diffusion-art.com/pony-diffusion-v6-xl) (community, secondary)

**Pony Diffusion V7 (AuraFlow-based)**
- Special tags are `score_X`, `style_cluster_x` and `source_X`. The card warns they are weaker than in V6, so `score_9` will not necessarily help. Template: special tags, then a factual description (start with one core-subject phrase; for characters use `<species> <gender> <name> from <source>`), then a stylistic description (medium, shot type, lighting), then extra content tags. The card mentions no rating tag. Text generation is not supported. Small faces and details can degrade. V7.1 is in progress — [Pony V7 base README](https://huggingface.co/Runware/pony-v7-base/blob/main/README.md)
- Community guides say V7 relies on long descriptive prompts — [Apatero Pony V7 guide](https://apatero.com/blog/pony-v7-complete-guide-auraflow-character-generation-2025) (community, secondary)

**Illustrious XL**
- The v0.1 card lists quality tags `worst quality, bad quality, average quality, good quality, best quality, masterpiece (quality)` — [Illustrious v0.1 card](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)
- The 3.0/3.5 article describes control tokens (`low contrast`, `bright`, `vibrant colors`, saturation and sharpness terms). They reportedly work in v3.0-epsilon and v3.5-vpred, but v3.0-vpred may not respond well. v3.5-vpred prompt following "can be limited" and depends on prompt format — [Angelbottomless article reprint, 2025-03-22](https://neverbiasu.github.io/posts/reprints/illustrious-xl-3.0-3.5-vpred-2048-resolution-and-natural-language.html) (reprint)

**NoobAI-XL (eps 1.x and V-Pred 1.0)**
- Official prompt prefix: `masterpiece, best quality, newest, absurdres, highres, safe,` — [NoobAI V-Pred 1.0](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0); [NoobAI 1.1](https://huggingface.co/Laxhar/noobai-XL-1.1)
- Quality tags are assigned by popularity percentile: `masterpiece` >95th, `best quality` 85–95th, `good quality` 60–85th, `normal quality` 30–60th, `worst quality` ≤30th — same cards
- Aesthetic tags: `very awa` (top 5% by waifu-scorer) and `worst aesthetic` (bottom 5%) — same cards
- Date tags: `year 2021` format, or period tags `old` (2005–2010), `early` (2011–2014), `mid` (2014–2017), `recent` (2018–2020), `newest` (2021–2024) — same cards
- `safe` in the prefix is a rating tag. Its counterpart `nsfw` leads the official negative — same cards

**Animagine XL 4.0 / 4.0 Opt**
- End the prompt with `masterpiece, high score, great score, absurdres`. Quality tags: `masterpiece, best quality, low quality, worst quality`. Score tags (`high score`, `great score`, `good score`, `average score`, `bad score`, `low score`) have a stronger effect than quality tags. Year tags: `year 2005` through `year 2025`. Ratings: `safe`, `sensitive`, `nsfw`, `explicit` — [Animagine XL 4.0 card](https://huggingface.co/cagliostrolab/animagine-xl-4.0)
- 4.0 was released 2025-01-24. 4.0 Opt (2025-02-13) improves stability, anatomy, noise and color, with no listed change to prompting — same card

**NovelAI**
- Quality tags: `best quality`, `amazing quality`, `great quality`, `normal quality`, `bad quality`, `worst quality`. Aesthetic tags: `masterpiece` (V4.5+), `top aesthetic` (V4+), `very aesthetic`, `aesthetic`, `displeasing`, `very displeasing`. Year tags: `year XXXX` — [NovelAI docs: Tags](https://docs.novelai.net/en/image/tags/)
- Dataset tags: `fur dataset` (V4+, very start of the prompt) and `background dataset` (V4.5+, scenes without people) — same page
- V5-only tags: complexity (`low/medium/high/ultra complexity`; docs suggest `high complexity` for typical images), transparency (`transparent background`, `has alpha`, `alpha transparency`), `depthness`, `attractive male`, `meta:novel era`, `meta:golden era`, and `visual novel art/bg/cg/chibi/sprite` — same page
- Strings the "Add Quality Tags" toggle appends to the prompt — [NovelAI docs: Quality Tags](https://docs.novelai.net/en/image/qualitytags/):
  - V3 Anime: `, best quality, amazing quality, very aesthetic, absurdres`
  - V4 Full: `, no text, best quality, very aesthetic, absurdres`
  - V4 Curated: `, rating:general, amazing quality, very aesthetic, absurdres`
  - V4.5 Full: `, location, very aesthetic, masterpiece, no text`
  - V4.5 Curated: `, location, masterpiece, no text, -0.8::feet::, rating:general`
  - V5 Full/Curated (Standard): `, very aesthetic, masterpiece, no text`. Light variant: `, very aesthetic, amazing quality, no text`

### Inferences
- If the integration sends NovelAI requests with `qualityToggle: false` (as SillyTavern does), the LLM or the extension should append the matching per-model quality string itself.
- NovelAI rating syntax is `rating:general` (from the V4 Curated string). This mirrors Danbooru's rating names (general/sensitive/questionable/explicit). Animagine uses bare `safe/sensitive/nsfw/explicit`. NoobAI uses `safe`/`nsfw`. Pony V6 uses `rating_safe` etc.

### Gaps
- The Illustrious-official quality-tag set for v1.0/v1.1/v2.0 is not on their HF cards. Community practice on Illustrious (`masterpiece, best quality, very aesthetic, absurdres`, `newest`) mostly derives from NoobAI's vocabulary. `very aesthetic` and `newest` are not confirmed in an Illustrious primary source.
- The complete Pony V7 `style_cluster_x` list was not retrieved.

## 3. Recommended negative prompts

### Takeaway
Use the official negatives where they exist (NoobAI, Animagine, Illustrious v0.1). Pony V6 is designed to need little or none. On NovelAI, rely on the Undesired Content preset (Heavy/Light/Human Focus) and add only targeted items.

### Cited Findings
- NoobAI official negative: `nsfw, worst quality, old, early, low quality, lowres, signature, username, logo, bad hands, mutated hands, mammal, anthro, furry, ambiguous form, feral, semi-anthro`. The furry terms suppress e621 leakage — [NoobAI V-Pred 1.0](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)
- Illustrious v0.1 example negative: `worst quality, comic, multiple views, bad quality, low quality, lowres, displeasing, very displeasing, bad anatomy, bad hands, scan artifacts, monochrome, greyscale, signature, twitter username, jpeg artifacts, 2koma, 4koma, guro, extra digits, fewer digits` — [Illustrious v0.1 card](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)
- Animagine 4.0 negative covers lowres, bad anatomy, bad hands, text, missing/extra fingers (digits), cropped, worst/low quality, low/bad/average score, signature, watermark, username, blurry — [Animagine XL 4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0)
- Pony V6 "is designed to not need negative prompts in most cases". It can produce pseudo-signatures that are hard to remove even with negatives; the author suggests inpainting for those — [Pony V6 mirror](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL)
- NovelAI UC presets by model: V5 and V4.5 Full have Heavy, Light, Furry Focus, Human Focus and No Default UC. V4.5 Curated has no Furry Focus. V4 has Heavy, Light and None. V3 has Heavy V3, Light, Human Focus V3 and None. Custom UC is added on top of the preset. Use negative numeric emphasis for targeted removal — [NovelAI docs: Undesired Content](https://docs.novelai.net/en/image/undesiredcontent/)
- NovelAI UC accepts `{}`/`[]`: `{}` avoids a term more, `[]` avoids it less — [NovelAI docs: Strengthening & Weakening](https://docs.novelai.net/en/image/strengthening-weakening/)
- NovelAI API UC preset integers: 0=strong/heavy, 1=light, 2=furry_focus, 3=human_focus, 4=none (default light in that client) — [novelai-bridge types.rs](https://docs.rs/novelai-bridge/0.1.1/src/novelai_bridge/types.rs.html) (unofficial client)

### Inferences
- Community practice on Pony is to put `score_6, score_5, score_4` and unwanted `source_*` tags in the negative. I found no primary source for this, so treat it as optional.
- For SFW control, put `nsfw` (NoobAI/Illustrious/Animagine) or `rating_explicit, rating_questionable` (Pony) in the negative, alongside the positive safe rating tag. The NoobAI official negative already leads with `nsfw`.

### Gaps
- I could not reproduce the exact text of the NovelAI UC presets; the docs page lists them, but they were not quoted in my fetch.

## 4. NovelAI V4 / V4.5 / V5 specifics: natural language, multi-character, syntax, text, API

### Takeaway
NovelAI V4+ uses a T5-style encoder, so tags and natural language can be mixed. Multiple characters go into separate character prompts, each with its own UC and an optional position. Weighting uses `{}`/`[]` (×1.05 per bracket) and `N::text ::` numeric emphasis (V4+), including negative weights (V4.5+). Text rendering uses `Text:` at the end of the base prompt. V5 Full/Curated is current and adds Japanese/Chinese text, up to 22 characters, complexity tags and transparency.

### Cited Findings
- Models (all on docs): V5 Full has about 1471 effective prompt tokens (about 750 for text rendering). V5 Curated has about 703 (about 374 for text). V4.5 and V4 Full/Curated have a 512 T5-token limit. Anime V3 is SDXL-based, weights early tags more, and has a base resolution of 832×1216. Anime V2 and older models are retired. V5 is the first generation that limits free generations for Opus users — [NovelAI docs: Models](https://docs.novelai.net/en/image/models)
- V5 launched in August 2026 (sources give 20 or 21 August). Coverage reports Japanese natural-language prompting, transparent backgrounds, stronger text rendering and commercial-use support. Precise Reference may fall back to V4.5 — [weavai.app (JA)](https://weavai.app/blog/ja/2026/08/29/novelai-v5%E7%99%BB%E5%A0%B4%EF%BC%9A22%E4%BA%BA%E5%90%8C%E7%94%BB%E9%9D%A2%E3%82%84%E8%83%8C%E6%99%AF%E9%80%8F%E9%81%8E%E3%82%92%E8%A7%A3%E8%AA%AC/); [airmore V5 review](https://airmore.ai/ai-review/novelai-v5-review) (secondary)
- Multi-character (V4+): V4/V4.5 allow up to 6 character prompts and V5 allows up to 22. The base prompt holds the scene, style and count tags (`2girls, 1boy`). Each character prompt uses only `girl`/`boy`/`other` with no number. Characters are placed top-to-bottom, left-to-right in prompt order unless positions are set to Custom (V4/V4.5 use a 5×5 grid). Each character has its own Undesired Content field for blocking feature leakage — [NovelAI docs: Multiple Characters](https://docs.novelai.net/en/image/multiplecharacters/)
- Interaction tags: `source#hug` goes on the actor, `target#hug` on the receiver, `mutual#hug` on both. Docs note this "is not always reliable" — same page
- `|` separates the base prompt from character prompts in a single box. It is disabled if any character box exists — same page
- Emphasis: `{}` multiplies by 1.05 per bracket and `[]` divides by 1.05. Numeric syntax `1.5::rain, night ::` (V4+) applies until a bare `::`. Negative weights like `-1::hat ::` remove a concept, and `-1::monochrome ::` inverts one (V4.5+) — [NovelAI docs: Strengthening & Weakening](https://docs.novelai.net/en/image/strengthening-weakening/)
- Text rendering: include `text, english text`, then end the base prompt with `Text: <your text>`. Separate multiple texts with a blank line. Repeating the text in natural language improves reliability. If short text doesn't appear, disable Quality Tags (they include `no text`). V4/V4.5 support English only, up to 118 characters. V5 supports English, Japanese, Chinese and other languages (374 characters on Curated, 750 on Full) — [NovelAI docs: Text Rendering](https://docs.novelai.net/en/image/textrendering/)
- Artist tags: the Danbooru search prefix is `artist:`, and NoobAI uses `artist:name` in prompts. NovelAI users conventionally write `artist:name` too — [Danbooru howto:tag](https://danbooru.donmai.us/wiki_pages/howto:tag); [NoobAI card](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)
- API (from SillyTavern's maintained client): `POST https://image.novelai.net/ai/generate-image` with body `{action:"generate", input:<prompt>, model:<id>, parameters:{...}}`. Parameters include `params_version`, `width`, `height`, `scale`, `seed`, `sampler`, `noise_schedule`, `steps`, `n_samples`, `ucPreset`, `qualityToggle`, `sm`, `sm_dyn`, `dynamic_thresholding` (Decrisper), `cfg_rescale`, `skip_cfg_above_sigma` (Variety+), `negative_prompt`, `use_coords`, `characterPrompts: []`, `v4_prompt: {caption:{base_caption, char_captions:[]}, use_coords, use_order}` and `v4_negative_prompt: {caption:{base_caption, char_captions:[]}}`. The response is a ZIP containing a PNG — [SillyTavern src/endpoints/novelai.js](https://raw.githubusercontent.com/SillyTavern/SillyTavern/release/src/endpoints/novelai.js)
- Variety+ in that client is computed as `skip_cfg_above_sigma = sqrt(pixels/reference_pixels) × 19` for V3/V4, or ×58 for V4.5 — same source
- One ComfyUI node sends `params_version: 4` for V5 and 3 for V4.x/V3 — [comfy.icu NAI node](https://comfy.icu/node/NovelAIGenerator) (third-party)
- Model IDs: `nai-diffusion-3`, `nai-diffusion-3-furry`, `nai-diffusion-4-curated`, `nai-diffusion-4-full`, `nai-diffusion-4-5-curated`, `nai-diffusion-4-5-full`. Samplers: `k_euler`, `k_euler_ancestral`, `k_dpm_2`, `k_dpm_2_ancestral`, `k_dpmpp_2m`, `k_dpmpp_2s_ancestral`, `k_dpmpp_sde`, `ddim`. Noise schedules: `karras`, `exponential`, `polyexponential` — [novelai-bridge types.rs](https://docs.rs/novelai-bridge/0.1.1/src/novelai_bridge/types.rs.html) (unofficial)

### Inferences
- Character entries, from training knowledge and not verified this session: in `v4_prompt.caption.char_captions`, each entry is `{char_caption: "...", centers:[{x,y}]}` with x/y in 0–1. In `characterPrompts`, each entry is `{prompt, uc, center:{x,y}, enabled}`. Set `use_coords: true` when positions are custom. **Verify this against a live client before relying on it.**
- `sm`/`sm_dyn` (SMEA) applied only to V3. In the V4+ UI they were removed; the SillyTavern client still sends them as false. This is my inference.

### Gaps
- I found no official NovelAI API reference documenting these fields. Everything comes from client source code.
- The V5 model ID string was not confirmed. It is likely `nai-diffusion-5-full`/`-curated`, but this is unverified.
- The defaults for SMEA, `cfg_rescale` and noise schedule on V4.5/V5 are not documented on docs.novelai.net pages I could read.

## 5. Generation settings per model

### Takeaway
SDXL-family models run at about 1 MP buckets (832×1216 portrait is the canonical one). Pony V6: Euler a, 25 steps, CFG about 7, **clip skip 2**. Illustrious: Euler a, 20–28 steps, CFG 5–7.5; it handles up to 1536² natively from v1.0. NoobAI eps: Euler a, CFG 5–6, 25–30 steps. **NoobAI V-Pred: plain Euler only, CFG 4–5, 28–35 steps, with v_prediction and zero-terminal-SNR scheduler flags.** Animagine 4: Euler a, CFG 5, 28 steps. NovelAI: guidance 5–6, about 28 steps (free on Opus), `k_euler_ancestral`.

### Cited Findings
- **Pony V6:** clip skip 2 is required, otherwise "low quality blobs". Euler a, 25 steps, 1024px, most SDXL resolutions OK — [Pony V6 mirror](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL). CFG is not given by the author; community suggests about 7 (range 6–9) — [community summary via search, stable-diffusion-art](https://stable-diffusion-art.com/pony-diffusion-v6-xl)
- **Pony V7:** 768–1536px (max 1536×1536), prefer higher resolution, at least 30 steps. CFG and sampler not specified — [Pony V7 README](https://huggingface.co/Runware/pony-v7-base/blob/main/README.md)
- **Illustrious v0.1:** Euler a, 20–28 steps, CFG 5–7.5 — [Illustrious v0.1 card](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)
- **Illustrious v1.0+:** native 1536×1536, handles 512² up to 1536² and non-standard sizes like 1248×1824 — [Illustrious v1.0 card](https://huggingface.co/OnomaAIResearch/Illustrious-XL-v1.0)
- **Illustrious v2.0:** "v2.0-STABLE" is the last-annealing checkpoint, "generally more stable" — [Illustrious v2.0 card](https://huggingface.co/OnomaAIResearch/Illustrious-XL-v2.0)
- **Illustrious v3.0/3.5:** 256–2048 resolution claimed. The only example setting shown (Euler, Normal, CFG 7.5) belongs to v3.0-epsilon — [Angelbottomless reprint](https://neverbiasu.github.io/posts/reprints/illustrious-xl-3.0-3.5-vpred-2048-resolution-and-natural-language.html). The official model series page lists v3.0 EPS, v3.0 VPred, v3.5 VPred and "Illustrious LU" — [illustrious-xl.ai updates/21](https://www.illustrious-xl.ai/updates/21)
- **NoobAI eps 1.1:** CFG 5–6, 25–30 steps, Euler a. Resolutions: 768×1344, **832×1216**, 896×1152, 1024×1024, 1152×896, 1216×832, 1344×768 — [NoobAI 1.1](https://huggingface.co/Laxhar/noobai-XL-1.1)
- **NoobAI V-Pred 1.0:** "THIS MODEL WORKS DIFFERENT FROM EPS MODELS". CFG 4–5, 28–35 steps, sampler **Euler** ("Other samplers will not work properly"), same resolutions. Diffusers needs `EulerDiscreteScheduler` with `prediction_type="v_prediction"` and `rescale_betas_zero_snr=True`. UIs: reForge, ComfyUI, or A1111 `dev` branch — [NoobAI V-Pred 1.0](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)
- **Animagine 4.0:** CFG 4–7 (5 recommended), 25–28 steps (28), Euler a. Resolutions: 1024², 1152×896, 1216×832, 1344×768, 1536×640 and the portrait equivalents. Very high resolution (1536²) may degrade — [Animagine XL 4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0)
- **NovelAI:** guidance 5–6 recommended for V3 and later. Lower guidance is more painterly, higher is sharper. Rescale fights V3 oversaturation at high guidance. Decrisper reduces artifacts. Opus generations with ≤28 steps at normal resolution and a single image cost no Anlas — [NovelAI docs: Steps & Guidance](https://docs.novelai.net/en/image/stepsguidance/). Unofficial client defaults: `k_euler_ancestral`, `karras` schedule, scale 5.0, 832×1216, cfg_rescale 0 — [novelai-bridge](https://docs.rs/novelai-bridge/0.1.1/src/novelai_bridge/types.rs.html)

### Inferences
- Rescale CFG of about 0.7 is common community advice for v-pred/ZTSNR models in ComfyUI/Forge. It is not on the NoobAI card, so mark it as community, not official.
- Clip skip: Pony requires 2. For Illustrious, NoobAI and Animagine, community often uses 2 by convention (SDXL's text encoder already uses the penultimate layer). None of their cards mention it, so treat it as non-critical.

### Gaps
- No official Illustrious v1.0/1.1/2.0 CFG/sampler sheet was found on their cards; they defer to illustrious-xl.ai guides, which held no settings.
- No official CFG for Pony V6.

## 6. Describing a roleplay character consistently; multiple characters; prose-to-tags

### Takeaway
Freeze a canonical tag block per character (count/gender → hair color, length, style → eye color → skin/body → outfit pieces top-to-bottom → accessories) and reuse it verbatim every time. Separate characters with NovelAI character prompts or, on SDXL UIs, with BREAK or regional prompting, because SDXL tag-prompts bleed attributes between characters.

### Cited Findings
- NovelAI character prompts exist specifically to "limit details leaking between characters". Each has a per-character UC to block features leaking from another — [NovelAI docs: Multiple Characters](https://docs.novelai.net/en/image/multiplecharacters/)
- NovelAI suggests putting count tags in the base prompt and `girl`/`boy`/`other` in each character prompt. Reinforce positions in natural language — same
- Pony V7 recommends a `<species> <gender> <name> from <source>` pattern for characters, with a single core-subject phrase first — [Pony V7 README](https://huggingface.co/Runware/pony-v7-base/blob/main/README.md)
- Use one fitting framing tag. Conflicting composition tags confuse Illustrious — [Illustrious v0.1 card](https://huggingface.co/OnomaAIResearch/Illustrious-xl-early-release-v0)

### Inferences
- Prose-to-tags conversion rules for an LLM (derived from Danbooru conventions, not a single source):
  - Each visual attribute becomes one Danbooru general tag: "long silver hair in a ponytail" → `long hair, silver hair, ponytail`; "red eyes" → `red eyes`; "wears a black hoodie and pleated skirt" → `black hoodie, pleated skirt`.
  - Drop non-visual traits (personality, backstory).
  - Translate mood into `smile`, `blush`, `closed eyes`; translate actions into `sitting`, `holding cup`.
  - Use exact Danbooru vocabulary (`twintails`, not "pigtails"; `ahoge`; `hair between eyes`).
- On SDXL UIs, BREAK (A1111/Forge) resets the 75-token chunk. Regional Prompter / ComfyUI conditioning areas give real separation. Neither is in the official model cards.
- Natural-language-capable models (NovelAI V4+, Illustrious 1.0+, Pony V6/V7) can take a short sentence such as "a girl with silver hair and a boy with black hair". Tags remain stronger on Animagine.

### Gaps
- No primary source quantifies BREAK effectiveness on these SDXL models.

## 7. Content rating control (SFW)

### Takeaway
Each family has explicit rating tokens. Put the safe one in the positive and the unsafe ones in the negative. NovelAI's own V4 Curated and V4.5 Curated quality strings inject `rating:general`.

### Cited Findings
- Pony V6: `rating_safe`, `rating_questionable`, `rating_explicit` — [Pony V6 mirror](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL)
- NoobAI: `safe` in the official positive prefix, `nsfw` first in the official negative — [NoobAI V-Pred 1.0](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)
- Animagine 4.0: `safe`, `sensitive`, `nsfw`, `explicit`, placed after count/character/series — [Animagine XL 4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0)
- NovelAI: `rating:general` appears in the V4 Curated and V4.5 Curated quality-tag strings. Curated models are trained on cleaner data — [NovelAI Quality Tags](https://docs.novelai.net/en/image/qualitytags/); [NovelAI Models](https://docs.novelai.net/en/image/models)
- Pony V7's card mentions no rating tag — [Pony V7 README](https://huggingface.co/Runware/pony-v7-base/blob/main/README.md)

### Inferences
- For SFW on NovelAI, choose a Curated model, add `rating:general`, and add `nsfw` to UC.
- Rating tags bias the model but are not a filter. Clothing tags (`fully clothed` is a Danbooru tag) further stabilize SFW output.

### Gaps
- No official statement on Illustrious rating tags (presumably Danbooru-style `general/sensitive/questionable/explicit`, but unconfirmed).

## Outdated or contested advice (flag list)
- "NovelAI V4.5 is the latest model" is **outdated**: V5 Full/Curated have been current since August 2026 — [NovelAI Models](https://docs.novelai.net/en/image/models)
- SMEA / SMEA DYN only mattered for V3, and NovelAI defaults now come from the UI — inference.
- "score_9 alone is enough on Pony" is wrong for V6 (use the full chain) — [Pony V6](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL). Score tags are weak on V7 regardless — [Pony V7](https://huggingface.co/Runware/pony-v7-base/blob/main/README.md)
- Using DPM++/Euler a on NoobAI V-Pred is wrong; official guidance is Euler only — [NoobAI V-Pred](https://huggingface.co/Laxhar/noobai-XL-Vpred-1.0)
- Illustrious 0.1-era advice of about 1MP is outdated for v1.0+, which is native up to 1536² — [Illustrious v1.0](https://huggingface.co/OnomaAIResearch/Illustrious-XL-v1.0)
- Pony V6 does not know artist names (they were removed from training) — [Pony V6](https://huggingface.co/LyliaEngine/Pony_Diffusion_V6_XL)
