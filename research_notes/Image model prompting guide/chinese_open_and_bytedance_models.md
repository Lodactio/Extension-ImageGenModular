# Chinese open and ByteDance image models: prompting and settings (as of Dec 2026)

Covers Alibaba Qwen-Image (1.0, 2512, 2.0, 2.1, 3.0) and Qwen-Image-Edit, Tongyi Z-Image, Tencent HunyuanImage 2.1 and 3.0, HiDream-I1/E1, ByteDance Seedream (4.0, 4.5, 5.0 Lite/Pro), Kwai Kolors, and Wan (2.x / 2.7) for still images. Research was done on 2026-12-11. Where a fact comes from my background knowledge and I could not re-verify it this session, it is in Gaps or marked "unverified".

## Model landscape and what is current (Dec 2026)

### Takeaway
The open-weight state of the art is Qwen-Image-2512 / Edit-2511 (Dec 2025), Z-Image-Turbo and Z-Image base (Nov 2025 and Jan 2026), and HunyuanImage-3.0-Instruct (Jan 2026). The newest flagships are API-only: Qwen-Image 2.0 (Feb 2026), Qwen-Image 3.0 (Jul 2026), Seedream 5.0 Lite (Feb 2026) and 5.0 Pro (Jul 2026), and Wan 2.7-image. HiDream (2025) and Kolors (2024) are now dated.

### Cited Findings
- Qwen-Image timeline: Qwen-Image 20B MMDiT 2025-08-04, Qwen-Image-Edit 2025-08-18, Edit-2509 2025-09-22 (multi-image input), Qwen-Image-Layered 2025-12-19, Edit-2511 2025-12-23, Qwen-Image-2512 2025-12-31 ("improved realism, texture, and text rendering"), Qwen-Image-2.0 launched 2026-02-10 (announcement only, no weights in the repo) — [QwenLM/Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Qwen-Image-3.0 was released 21-22 July 2026 through the hosted API and Qwen Chat. It accepts prompts up to 4.5k tokens, renders 12 languages natively, can use web search (example: a weather forecast), and shows editing such as handwritten annotations and painting restoration — [Alibaba Cloud blog](https://www.alibabacloud.com/blog/603385)
- Qwen-Image-3.0 is closed: no weights, license, technical report or official benchmarks. Sources disagree on whether 2.0 weights ever shipped. One source mentions a 7B open-weight "Qwen-Image-2.1" (Sep 2026) that I could not verify — [Unite.ai](https://unite.ai/alibaba-launches-qwen-image-3-0-without-benchmarks-or-weights); [NYU Shanghai RITS](https://rits.shanghai.nyu.edu/ai/qwen-image-3-0-4-5k-token-prompts-no-benchmarks-no-weights/)
- Model Studio currently lists `qwen-image-3.0-pro` (flagship, prompt rewriting, strong text), `qwen-image-2.1-pro` (up to 10 reference images for image-to-image), `qwen-image-2.1-turbo` (cheapest), `wan2.7-image-pro` and `wan2.7-image` (group generation and "thinking mode"), plus Qwen-Image 2.0, Wan 2.6, Wan T2I V2 and Z-Image — [Alibaba Model Studio text-to-image](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- Qwen-Image 2.0 API IDs: `qwen-image-2.0-pro`, `qwen-image-2.0-pro-2026-06-22`, `-2026-04-22`, `-2026-03-03`, `qwen-image-2.0`, `qwen-image-2.0-2026-03-03`. The 2.0 models handle both text-to-image and editing — [Qwen-Image API reference](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api)
- Z-Image: Turbo released 2025-11-26 (8 NFEs, fits in 16 GB VRAM), Z-Image base released 2026-01-27. Z-Image-Omni-Base and Z-Image-Edit are still "To be released" on the repo — [Tongyi-MAI/Z-Image GitHub](https://github.com/Tongyi-MAI/Z-Image)
- HunyuanImage: 2.1 weights released 2025-09-08 (FP8 on 09-12) — [HunyuanImage-2.1 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-2.1). 3.0 base (text-to-image only) released 2025-09-28. 3.0-Instruct and Instruct-Distil released 2026-01-26, adding reasoning, prompt self-rewrite and image-to-image. VRAM: at least 3×80 GB for base and 8×80 GB for Instruct — [HunyuanImage-3.0 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0)
- HiDream: I1 open-sourced 2025-04-07, E1-Full 2025-04-28, E1-1 2025-07-16 (latest listed), MIT license — [HiDream-I1 GitHub](https://github.com/HiDream-ai/HiDream-I1)
- Seedream: 4.0 in Sep 2025, 5.0 Lite in Feb 2026, 5.0 Pro on 9 Jul 2026. 5.0 Pro adds layer separation, region-specific editing, 10+ languages including RTL, and is available on Dreamina, Volcano Engine, BytePlus ModelArk and fal.ai. Vercel AI Gateway lists it at $0.04 per image — [Seed blog](https://seed.bytedance.com/en/blog/beyond-generation-it-understands-design-introducing-seedream-5-0-pro); [AlternativeTo](https://alternativeto.net/news/2026/7/bytedance-introduces-seedream-5-0-pro-its-new-advanced-multimodal-image-creation-model/); [Magic Hour](https://magichour.ai/blog/full-guide-to-seedream-40); [Vercel](https://vercel.com/ai-gateway/models/seedream-5.0-pro)
- BytePlus's official prompt guide is titled "Seedream 4.0-4.5 prompt guide" (URL slug seedream-4-0-5-0-prompt-guide), last updated 6 Jul 2026 — [BytePlus docs](https://docs.byteplus.com/en/docs/modelark/seedream-4-0-5-0-prompt-guide)

### Inferences
- "Current best" depends on the deployment. For local/open use: Qwen-Image-2512 + Edit-2511, Z-Image-Turbo (speed), Z-Image base (fine-tuning, negatives), HunyuanImage-3.0-Instruct (needs huge VRAM). For API use: qwen-image-3.0-pro / 2.x, Seedream 5.0 Pro/Lite, wan2.7-image.
- Outdated: original Qwen-Image (Aug 2025) and Edit / Edit-2509 (replaced by 2512 / 2511), Seedream 3.0 and SeedEdit 3.0 (replaced by Seedream 4.x/5.x, which edit natively), HiDream-I1/E1, Kolors 1.0, HunyuanImage 2.1 (replaced by 3.0).

### Gaps
- I could not confirm whether Z-Image-Edit / Omni-Base or Qwen-Image-2.0/2.1 weights were released by Dec 2026. The repo pages I fetched still say "to be released".
- Seedream 4.5's exact release date was not confirmed this session (my background knowledge says late 2025, unverified).
- I did not research Kolors 2.x (Kling-hosted) or a "Seedream 5 Flash" (named only in a Magic Hour catalog).

## Prompt style, language, length and official rewriters

### Takeaway
All of these models are LLM- or VLM-encoded and want long, natural-language, descriptive prompts in Chinese or English rather than tag lists. The official rewriters expand short prompts by adding subject attributes, style, spatial relations, framing and lighting. They quote any text to be rendered and never translate it, and they describe what should be present instead of using negations.

### Cited Findings
- **Qwen rewriter, English (`polish_prompt_en`, run on Qwen-Plus via DashScope):** rewrite without changing meaning; for brief inputs, infer and add visual detail; refine subject traits, visual style, spatial relationships and shot composition; put any image text in quotation marks with its position and style, unaltered and untranslated; pick a precise style, defaulting to something like realistic photography when none is given; keep it **under 200 words**; output a single line, then append "Ultra HD, 4K, cinematic composition." — [prompt_utils.py](https://raw.githubusercontent.com/QwenLM/Qwen-Image/main/src/examples/tools/prompt_utils.py)
- **Qwen rewriter, Chinese (`polish_prompt_zh`):** complete subject appearance, expression, count, ethnicity and pose; make vague text concrete (e.g. an invitation gets a sample name and date); classical poetry gets Chinese ink or watercolor styles and no Western or modern scenes; keep logical relations (e.g. arrows in a food chain); **use no negative wording, only describe what should appear**; add no text the user did not ask for; append "超清，4K，电影级构图". Any input with CJK characters is routed to the Chinese rewriter — [prompt_utils.py](https://raw.githubusercontent.com/QwenLM/Qwen-Image/main/src/examples/tools/prompt_utils.py)
- Qwen-Image-2512 has its own rewriter (`src/examples/tools/prompt_utils_2512.py`), and the README says to use the latest tools for 2512. The 2512 example does not append the "positive magic" suffix — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Qwen-Image 1.0 "positive magic" suffixes: EN `", Ultra HD, 4K, cinematic composition."`, ZH `", 超清，4K，电影级构图."` — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Qwen-Image-2.0 handles very long instructions (about 1k tokens) for infographics, PPTs, posters and comics — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image). API prompt limit: 1300 tokens for the 2.0 series and 800 for other models, with the excess truncated — [Qwen-Image API](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api). Qwen-Image-3.0 accepts 4.5k tokens; its showcase includes a roughly 3.7k-token prompt for a 3×3 infographic grid, describing each cell's text, formulas and charts, and a nested-UI prompt written from the outer layer to the inner — [Alibaba Cloud blog](https://www.alibabacloud.com/blog/603385)
- DashScope `prompt_extend` defaults to true. Keep it on for short prompts. Turn it off for detailed prompts, tight control or low latency, since it adds about 3-5 s. `prompt_extend_mode` is `direct` or `agent` (agent mode is text-to-image only, on Qwen 3.0 / 2.1) — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- Model Studio says "A structured prompt usually delivers better results." — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- Wan T2I official formula: basic = Subject + Setting + Style; advanced = Subject + Setting + Style + Camera + Atmosphere + Detail modifiers. The checklist covers subject, action/pose, style, setting, lighting, atmosphere, camera angle, shot size and lens. Vocabulary: shot sizes (extreme close-up … long shot), perspectives (eye level, bird's eye, low angle, aerial), lenses (macro, ultra-wide, telephoto, fisheye), styles (3D cartoon, watercolor, clay, ink, origami, Gongbi), lighting (backlight, neon, ambient). Prompts may be Chinese or English. "More complete, precise prompts generate higher-quality images." — [Model Studio T2I prompt guide](https://www.alibabacloud.com/help/en/model-studio/text-to-image-prompt)
- Z-Image ships a Prompt Enhancer that draws on reasoning and world knowledge to go beyond surface descriptions. Its system prompt is not given in the README — [Z-Image GitHub](https://github.com/Tongyi-MAI/Z-Image)
- HunyuanImage 2.1: Chinese and English prompts are supported natively. Longer, detailed prompts are recommended, and prompt enhancement plays a "crucial role" in quality. `use_reprompt` turns on the built-in rewriter; PromptEnhancer-32B is recommended for better enhancement — [HunyuanImage-2.1 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-2.1)
- HunyuanImage 3.0 base does not rewrite prompts; it recommends a DeepSeek rewrite (`--rewrite 1`). Instruct has "Prompt Self-Rewrite", whose showcase breaks prompts into subject, composition, lighting, color palette and style. `bot_task` modes: `image` (direct), `recaption` (rewrite, then generate), `think_recaption` (reason, rewrite, generate; recommended default). System-prompt presets include `en_unified` (recommended), `en_recaption`, `en_think_recaption`, `en_vanilla`, `dynamic` and `custom` — [HunyuanImage-3.0 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0)
- Kolors supports Chinese and English inputs — [Kolors-diffusers HF](https://huggingface.co/Kwai-Kolors/Kolors-diffusers)
- Seedream (third-party guidance): order the brief as output type → audience → required content → hierarchy → composition → style → exact text → what to preserve → what to avoid; give explicit constraints such as "add no extra words or labels" — [Magic Hour](https://magichour.ai/blog/full-guide-to-seedream-40). VEED's template: [Subject], [Style], [Composition], [Lighting], [Details] — [VEED](https://www.veed.io/learn/seedream-4-prompting-guide)
- HiDream-I1 uses Llama-3.1-8B-Instruct as one of its text encoders — [HiDream-I1 GitHub](https://github.com/HiDream-ai/HiDream-I1)

### Inferences
- A single "house style" works across the family: 1-3 paragraphs of natural prose (about 80-200 words for Qwen 1.x and Z-Image, longer for layout-heavy Qwen 2.0/3.0 and Seedream jobs). Order it as subject (count, appearance, pose, expression) → action → setting/background → composition and shot size → lens or camera → lighting → color palette → style/medium → quoted text with position and style. Keep the user's language; Chinese prompts suit Chinese cultural content and Chinese text.
- When the host runs its own rewriter (DashScope `prompt_extend`, Hunyuan `recaption`), send either a short intent with rewriting on, or a full prompt with rewriting off. Expanding a prompt twice tends to add unrequested content.
- Follow the Qwen ZH rewriter's "no negations" rule for every model that lacks real CFG (Z-Image-Turbo, Seedream, wan2.7, qwen-image-2.1): describe the desired state ("empty street") rather than "no people".

### Gaps
- The Qwen-Image-2512 rewriter (`prompt_utils_2512.py`) and the HunyuanImage system prompts were not fetched; their exact instructions are unknown.
- The body of BytePlus's official Seedream guide would not render (JS-only), so its official wording could not be extracted.
- No official prompt-length guidance was found for Z-Image or Seedream.

## Text rendering in images

### Takeaway
Put the exact text in double quotes. Say where it goes (top centre, on the sign), its style (bold white sans-serif, handwritten) and its hierarchy (title/subtitle). Keep each text element short. Qwen-Image (all versions), Seedream 4.x/5.x, Z-Image-Turbo and HunyuanImage handle Chinese and English well; Qwen 3.0 and Seedream 5.0 Pro claim 10-12 languages.

### Cited Findings
- Qwen README examples: quote the exact text (a sign reading "Qwen Coffee"); state layout and hierarchy (titles, timelines, grids, labelled panels); give color, font and placement ("white bold text centered below…") — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Qwen edit rewriter: enclose all text in English double quotes, keeping its original language and capitalization. Adding and replacing text are both handled as replacement. Keep any named font in its original language — [prompt_utils.py](https://raw.githubusercontent.com/QwenLM/Qwen-Image/main/src/examples/tools/prompt_utils.py)
- Model Studio: keep in-image text short, because long or multi-line text is prone to character errors. Keep only key titles, or fix the text in a later edit — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image). Qwen-Image 2.0 is said to be strong at multi-line, paragraph-level text — [Qwen-Image API](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api)
- Qwen-Image-3.0 claims readable small text and full infographic grids in one pass — [The Decoder](https://the-decoder.com/alibabas-qwen-image-3-0-renders-full-infographic-grids-and-readable-ten-pixel-text-in-a-single-pass/); [Alibaba Cloud blog](https://www.alibabacloud.com/blog/603385)
- Z-Image-Turbo "excels at accurately rendering complex Chinese and English text" — [Z-Image GitHub](https://github.com/Tongyi-MAI/Z-Image)
- HunyuanImage 2.1 uses a character-aware multilingual encoder plus a ByT5 glyph-aware encoder, and its examples put the text in quotes — [HunyuanImage-2.1 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-2.1). A HunyuanImage 3.0 showcase prompt names the exact text, its colors and its font weight — [HunyuanImage-3.0 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0)
- Seedream: quote required copy and label it as exact (e.g. `Headline exactly: '…'`), forbid extra words or labels, and limit infographics to the supplied data — [Magic Hour](https://magichour.ai/blog/full-guide-to-seedream-40). The fal Seedream 5.0 Lite example puts the text to render in quotes — [fal.ai Seedream v5 lite](https://fal.ai/models/fal-ai/bytedance/seedream/v5/lite/text-to-image/api). Seedream 5.0 Pro claims 10+ languages including RTL scripts — [AlternativeTo](https://alternativeto.net/news/2026/7/bytedance-introduces-seedream-5-0-pro-its-new-advanced-multimodal-image-creation-model/)

### Inferences
- Template: `… a poster with the title "春日市集" in large red calligraphy at the top centre, and the subtitle "Spring Market · April 12" in small white sans-serif below it…`. One quoted string per text element; never paraphrase or translate the quoted text.
- HiDream and Kolors are weaker at text (background knowledge, not verified this session). Keep text to a word or two, or avoid it.

### Gaps
- No official guidance was found on font naming beyond "keep it in its original language".

## Negative prompts and CFG behaviour

### Takeaway
Only models running real (two-pass) CFG use negative prompts: Qwen-Image open weights (`true_cfg_scale` > 1), Z-Image base, HunyuanImage 2.1 (CFG 3.5), HiDream-I1-Full, Kolors, and the qwen-image-2.0 / Wan T2I V2 APIs. Distilled or turbo models (Z-Image-Turbo, HiDream Dev/Fast, Lightning LoRAs at CFG 1) and the wan2.7 / qwen-image-2.1 APIs ignore negatives or don't accept them. Seedream has no negative prompt field.

### Cited Findings
- Qwen-Image 1.0 / Edit: `negative_prompt=" "` (a single space) is recommended when you have no negative. Qwen-Image in diffusers only runs true CFG when `true_cfg_scale` > 1 **and** a negative prompt is given, which is why the space is needed — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Qwen-Image-2512 ships a default Chinese negative covering low resolution, low quality, distorted limbs or fingers, oversaturation, waxy skin, missing facial detail, over-smoothing, an "AI look", messy composition and blurry or distorted text — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image). (The exact string, from background knowledge and unverified: "低分辨率，低画质，肢体畸形，手指畸形，画面过饱和，蜡像感，人脸无细节，过度光滑，画面具有AI感。构图混乱。文字模糊，扭曲。")
- DashScope `negative_prompt` allows up to 500 characters (truncated beyond). It can be used to exclude distorted limbs, blurred text or an AI-looking finish — [Qwen-Image API](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api). `negative_prompt` is **not supported** by wan2.7-image(-pro) or qwen-image-2.1; with those, describe exclusions in the positive prompt — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- Z-Image base: negatives are "Strongly recommended for better control", guidance 3.0-5.0, `cfg_normalization` False for stylized work and True for realism. Turbo uses guidance 0, so no negatives — [Z-Image GitHub](https://github.com/Tongyi-MAI/Z-Image)
- HiDream-I1-Dev and -Fast are distilled with guidance 0.0; Full uses 5.0 — [HiDream-I1 GitHub](https://github.com/HiDream-ai/HiDream-I1)
- The Kolors example passes `negative_prompt=""` with guidance 5.0 — [Kolors-diffusers HF](https://huggingface.co/Kwai-Kolors/Kolors-diffusers)
- Wan T2I V2 supports `negative_prompt` (example: excluding "people") — [Model Studio prompt guide](https://www.alibabacloud.com/help/en/model-studio/text-to-image-prompt)

### Inferences
- Rule for an LLM prompt writer: send a negative only when the target exposes the field and runs CFG > 1. Otherwise, rewrite exclusions as positive descriptions ("clean, uncluttered background").
- Keep negatives to quality and artifact terms (the 2512 list is a good template). Long semantic negatives can fight the positive prompt.

### Gaps
- HunyuanImage 2.1 / 3.0 negative prompt support is not documented on the fetched pages.

## Recommended settings (resolution, steps, CFG, samplers, distilled variants)

### Takeaway
Use each model's native resolution buckets: about 1.3-1.8 MP for Qwen 1.x, 2K for HunyuanImage 2.1, 1-4 MP for Seedream and the Qwen 2.0 API. Full models want 40-50 steps with CFG around 3.5-5; distilled ones want 8-16 steps with CFG 0-1.

### Cited Findings
- **Qwen-Image / 2512 sizes:** 1:1 1328×1328; 16:9 1664×928; 9:16 928×1664; 4:3 1472×1104; 3:4 1104×1472; 3:2 1584×1056; 2:3 1056×1584. **T2I:** 50 steps, `true_cfg_scale=4.0`. **Edit (original):** 50 steps, true CFG 4.0. **Edit-2509 / 2511:** 40 steps, `true_cfg_scale=4.0`, `guidance_scale=1.0`, `negative_prompt=" "`, `image=[img1, img2, …]` — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- **Qwen-Image Lightning:** `lightx2v/Qwen-Image-2512-Lightning` (day-0 for 2512). LightX2V for Edit-2511 claims a 25× cut in DiT NFEs. Other accelerators: cache-dit, LeMiCa (about 3×), DiffSynth (4 GB VRAM offload, FP8), vLLM-Omni, SGLang-Diffusion — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image). (Common practice, unverified this session: Lightning 4- or 8-step LoRAs run with CFG 1.0 and no negative.)
- **Qwen-Image 2.0 API:** size `W*H`, total pixels 512² to 2048², default 2048*2048. Recommended: 2688*1536 (16:9), 1536*2688 (9:16), 2048*2048, 2368*1728 (4:3), 1728*2368 (3:4) — [Qwen-Image API](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api). Qwen 3.0 / 2.1: 512² to 2048², aspect ratios 1:8 to 8:1, and the model picks a size if none is given — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- **Z-Image-Turbo:** 1024×1024, `num_inference_steps=9` (8 DiT forwards), `guidance_scale=0.0`. **Z-Image base:** 512² to 2048² total area at any aspect ratio, 28-50 steps, guidance 3-5, negatives recommended (example 1280×720 at guidance 4, 50 steps) — [Z-Image GitHub](https://github.com/Tongyi-MAI/Z-Image)
- **HunyuanImage 2.1:** 2K only (1K produces artifacts). Sizes 2048×2048, 2560×1536 (16:9), 2304×1792 (4:3), 1792×2304, 1536×2560. Base: 50 steps, guidance 3.5, shift 5. Distilled: 8 steps, guidance 3.25, shift 4. `use_refiner` reduces artifacts — [HunyuanImage-2.1 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-2.1)
- **HunyuanImage 3.0:** `image_size` defaults to `auto` (or e.g. `1280x768`, `16:9`). `diff_infer_steps` 50, or 8 for Instruct-Distil. `bot_task=think_recaption` recommended — [HunyuanImage-3.0 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0)
- **HiDream-I1:** Full 50 steps / CFG 5.0; Dev 28 / 0.0; Fast 16 / 0.0; examples at 1024×1024 — [HiDream-I1 GitHub](https://github.com/HiDream-ai/HiDream-I1)
- **Kolors:** 50 steps with EulerDiscrete, or 25 with EDMDPMSolverMultistep; guidance 5.0 — [Kolors-diffusers HF](https://huggingface.co/Kwai-Kolors/Kolors-diffusers)
- **Seedream (fal):** v4 `image_size` presets `square_hd`, `square`, `portrait_4_3`, `portrait_16_9`, `landscape_4_3`, `landscape_16_9`, `auto`, `auto_2K`, `auto_4K`; custom sizes 960² to 4096² total pixels — [fal Seedream v4](https://fal.ai/models/fal-ai/bytedance/seedream/v4/text-to-image/api). v5 Lite: default `auto_2K`, adds `auto_3K`; native range 2560×1440 to 4096×4096 with aspect ratio 1/16 to 16 (other sizes are scaled) — [fal Seedream v5 lite](https://fal.ai/models/fal-ai/bytedance/seedream/v5/lite/text-to-image/api)
- **wan2.7-image-pro:** `1K`/`2K`/`4K` or 768² to 4096² (4K only for text-to-image). **wan2.7-image:** `1K`/`2K` or 768² to 2048². Default 2K — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)

### Inferences
- For Seedream 4.x/5.x, there is no exposed guidance or steps setting on the current fal endpoints; quality comes from the prompt and the size choice.
- For ComfyUI, these models usually run with the euler or res_multistep sampler and simple or beta scheduler, with ModelSamplingAuraFlow shift around 3 for Qwen-Image. This is background knowledge, unverified this session; treat it as a starting point.

### Gaps
- ComfyUI official sampler and scheduler recommendations for Qwen-Image, Z-Image-Turbo and HunyuanImage were not fetched.
- Seedream 3.0 `guidance_scale` defaults (background knowledge: around 2.5 for T2I and around 5.5 for SeedEdit 3.0) could not be verified, because the BytePlus API page failed to render. Seedream 4.x is believed not to accept `guidance_scale`; also unverified.

## Editing models: how to phrase edit instructions

### Takeaway
Write edits as one direct imperative ("Replace the red car with a blue bicycle"). Add only the minimal attributes needed (category, color, size, position), state what must stay unchanged (identity, lighting, background), and quote any text. Qwen recommends running its edit rewriter because edits become unstable without it.

### Cited Findings
- Qwen-Image-Edit: "editing results may become unstable if prompt rewriting is not used". `polish_edit_prompt(prompt, image)` runs on Qwen-VL-Max — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Qwen edit rewriter rules (paraphrased from source):
  - Keep the user's intent and only clarify it.
  - For add/remove/replace: keep clear instructions as they are. For vague ones, add minimal detail (category, color, size, orientation, position). Ignore meaningless requests. Phrase replacements as "Replace Y with X" and describe X's key features.
  - Text edits: put the text in double quotes, keep its language and case. Give position, color or layout only if the user asked.
  - People: preserve ethnicity, gender, age, hairstyle, expression and outfit. Expression or makeup changes should be subtle.
  - Style transfer: describe the style's key features (color, composition, texture, lighting), placed at the end.
  - Fixed templates: "Restore and colorize the photo." / "Perform inpainting on this image. The original caption is: …" / "Extend the image beyond its boundaries using outpainting. The original caption is: …".
  - Multi-image: say which image each element comes from.
  - If no position is given, choose a sensible one.
  - Output format: JSON `{"Rewritten": "..."}`.
  
  — [prompt_utils.py](https://raw.githubusercontent.com/QwenLM/Qwen-Image/main/src/examples/tools/prompt_utils.py)
- HiDream-E1-Full uses the format `"Editing Instruction: {instruction}. Target Image Description: {description}"` at 768×768 and 28 steps. E1.1 takes a direct instruction ("convert the image into a Ghibli style") at about 1 MP and needs no refinement. `refine_strength` gives the final share of steps to an I1-Full img2img refine (0 disables it). `instruction_refinement.py` uses a VLM — [HiDream-E1 GitHub](https://github.com/HiDream-ai/HiDream-E1)
- HunyuanImage-3.0-Instruct edits: add elements, remove objects, change style, replace background; up to 3 input images for fusion — [HunyuanImage-3.0 GitHub](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0)
- Seedream editing (third-party): name the region, then the change ("In the region marked by the purple box, replace [object] with …"); add preservation rules for the person, product, lighting, camera angle, background and any text outside the region; end with a restriction such as "Add no new logo or label." 5.0 Pro adds position-aware editing — [Magic Hour](https://magichour.ai/blog/full-guide-to-seedream-40)
- Qwen-Image 3.0 edit examples: adding handwritten annotations to a book page; restoring a damaged painting in its original brushwork — [Alibaba Cloud blog](https://www.alibabacloud.com/blog/603385)

### Inferences
- Edit template for any family: `[Action verb] [target object/region] [to/with new state + key visual attributes]. Keep [identity/pose/lighting/background/other text] unchanged.`
- For SeedEdit 3.0 (legacy), use short single-change instructions. Prefer Seedream 4.x/5.x, which handle editing natively.

### Gaps
- No official SeedEdit 3.0 or Seedream editing syntax was retrieved (BytePlus pages would not render).

## Character consistency and multi-subject / multi-image prompts

### Takeaway
Use the multi-image editing models (Qwen-Image-Edit-2509/2511, qwen-image-2.1-pro with up to 10 references, Seedream 4.x/5.x with up to 15 inputs plus outputs, Hunyuan 3.0-Instruct with up to 3). Refer to each input explicitly ("the woman from image 1", "the jacket from image 2"), and use sequential/group generation for consistent sets.

### Cited Findings
- Edit-2509 and 2511 accept a list of images and are described as having "improved consistency" — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- The Qwen edit rewriter's multi-image rule: state which image each element comes from; for stylization, describe the reference style while keeping the source content. For people, preserve identity attributes — [prompt_utils.py](https://raw.githubusercontent.com/QwenLM/Qwen-Image/main/src/examples/tools/prompt_utils.py)
- Seedream on fal: `max_images` > 1 enables sequential/group generation (`sequential_image_generation: auto|disabled`); inputs plus outputs can't exceed 15 — [fal Seedream v5 lite](https://fal.ai/models/fal-ai/bytedance/seedream/v5/lite/text-to-image/api)
- wan2.7 `enable_sequential` raises `n` from 1-4 to 1-12 for group images; `thinking_mode` defaults to true; `color_palette` takes 3-10 hex/ratio entries — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- qwen-image-2.1-pro takes up to 10 reference images — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)

### Inferences
- For multi-subject text-to-image without references, give each subject its own sentence with explicit attributes and spatial placement ("On the left, a tall elderly man in a grey coat…; on the right, a girl of about 8 in a yellow raincoat…"). This follows the Qwen rewriter's emphasis on counts, attributes and spatial relations.
- For a consistent character across separate calls, keep a fixed character description block word-for-word and fix the seed where the host supports it. The seed only gives "relatively stable" output on DashScope ([Qwen-Image API](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api)).

### Gaps
- No official Seedream group-generation prompt wording was found (e.g. "Generate a set of 4 images showing…"). Community usage suggests stating the count and the per-image variation, but this is unverified.

## Hosts and API parameter names

### Takeaway
DashScope / Model Studio (Qwen, Wan, Z-Image) uses `size` as "W*H", `n`, `seed`, `negative_prompt`, `prompt_extend`, `watermark`. fal.ai uses `image_size` presets or `{width,height}`, `num_images`, `max_images`, `seed`, `enable_safety_checker`, `enhance_prompt_mode`. BytePlus ModelArk serves Seedream natively.

### Cited Findings
- **DashScope Qwen-Image 2.0:** POST `https://{WorkspaceId}.ap-southeast-1.maas.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation` (Beijing: `cn-beijing`; legacy `dashscope-intl`/`dashscope` domains still work; separate keys per region). Parameters:
  - `text` (prompt): 1300 tokens for 2.0, 800 for others
  - `negative_prompt`: 500 characters
  - `size` `W*H`: default 2048*2048
  - `n`: 1-6
  - `prompt_extend`: default true
  - `watermark`: default false
  - `seed`: 0-2147483647
  
  Output URLs expire after 24 h — [Qwen-Image API](https://www.alibabacloud.com/help/en/model-studio/qwen-image-api)
- **Model Studio, current models:** adds `prompt_extend_mode` (direct/agent), and for Wan 2.7 `enable_sequential`, `thinking_mode` and `color_palette`. `watermark` adds "AI Generated" in the lower right — [Model Studio T2I](https://www.alibabacloud.com/help/en/model-studio/text-to-image)
- **fal Seedream v4:** `prompt`, `image_size`, `num_images` (1), `max_images` (1), `seed`, `sync_mode`, `enable_safety_checker` (true), `enhance_prompt_mode` (`standard` default, or `fast`) — [fal Seedream v4](https://fal.ai/models/fal-ai/bytedance/seedream/v4/text-to-image/api)
- **fal Seedream v5 Lite:** `prompt`, `image_size` (default `auto_2K`), `num_images`, `max_images`, `sequential_image_generation`, `enable_safety_checker`, `output_format` (jpeg/png), `watermark`, `sync_mode`, `return_byteplus_urls`. No `seed` input was listed — [fal Seedream v5 lite](https://fal.ai/models/fal-ai/bytedance/seedream/v5/lite/text-to-image/api)
- **Seedream 5.0 Pro** is available on Dreamina, Volcano Engine, BytePlus ModelArk, fal.ai, Replicate (standard and lite) and Vercel AI Gateway — [AlternativeTo](https://alternativeto.net/news/2026/7/bytedance-introduces-seedream-5-0-pro-its-new-advanced-multimodal-image-creation-model/); [Vercel](https://vercel.com/ai-gateway/models/seedream-5.0-pro)
- Qwen-Image online demos: DashScope, WaveSpeed, LibLib, Qwen Chat. Weights are on Hugging Face and ModelScope — [Qwen-Image GitHub](https://github.com/QwenLM/Qwen-Image)
- Seedream 4.0 is also on Cloudflare Workers AI — [Cloudflare](https://developers.cloudflare.com/ai/models/bytedance/seedream-4.0/)

### Inferences
- BytePlus ModelArk's native Seedream API is OpenAI-images-like (`model`, `prompt`, `image` (URL or list), `size` such as "2K" or "2048x2048", `seed`, `sequential_image_generation`, `sequential_image_generation_options.max_images`, `response_format`, `watermark`, `optimize_prompt_options.mode`). This is from background knowledge and could not be verified, because the docs page would not render. Confirm before use.

### Gaps
- Not verified this session: Together AI, Replicate, OpenRouter and Pollinations parameter names and model slugs for these families, the BytePlus native API field list, and Seedream prompt length limits.
