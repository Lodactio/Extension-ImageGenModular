# Stability AI open model families: SD 1.5, SDXL 1.0 (+ realistic/general fine-tunes and distillations), SD 3 / 3.5 — prompting and settings

Scope note: anime/booru SDXL derivatives (Pony, Illustrious, NoobAI, Animagine) are excluded. Research done December 2026. Several primary pages were unreachable (stability.ai SD3.5 prompt guide returned 404 at both the old and new URLs; stable-diffusion-art.com returned 403). Where a recommendation rests on widely known community practice and no source could be fetched, it is labelled "unsourced / community convention" and repeated in Gaps.

## 1. Prompt style per family and why (text encoders, token limits, long-prompt handling)

### Takeaway
SD 1.5 (CLIP ViT-L/14 only) and SDXL (CLIP-L + OpenCLIP-G) are CLIP-conditioned: write short, front-loaded comma-separated phrases or short sentences, with about 75 usable tokens per chunk. SD 3.5 adds T5-XXL on top of the two CLIPs, so it should get descriptive natural-language sentences. Keep SD 3.5 prompts under about 256 T5 tokens: Medium shows edge artifacts above that.

### Cited Findings
- SD 1.5 uses "a fixed, pretrained CLIP ViT-L/14 text encoder" and was fine-tuned at 512x512 (595k steps on laion-aesthetics v2 5+, 10% text-conditioning dropout). It works best with English captions. The original runwayml repo is deprecated, and the current HF home is a mirror. — [HF stable-diffusion-v1-5](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5)
- SDXL base 1.0 uses two fixed, pretrained text encoders, OpenCLIP-ViT/G and CLIP-ViT/L. License is CreativeML Open RAIL++-M. — [HF SDXL base 1.0](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0)
- SD 3.5 Large uses three text encoders: CLIP-G and CLIP-L (77-token context each) plus T5-xxl, which had a 77- or 256-token context depending on training stage. The diffusers example passes `max_sequence_length=512`. — [HF SD3.5 Large](https://huggingface.co/stabilityai/stable-diffusion-3.5-large)
- SD 3.5 Medium card: "edge artifacts may appear when T5 tokens exceed 256", so shorten prompts if artifacts show. Medium's training distribution differs from Large, so the same prompt may not behave the same on both. — [HF SD3.5 Medium](https://huggingface.co/stabilityai/stable-diffusion-3.5-medium)
- A1111/Forge long-prompt handling: prompts over 75 tokens are split into 75-token chunks. Each chunk is encoded by CLIP separately and the results are concatenated, e.g. a 120-token prompt becomes 75 + 45, each padded to 77, giving a (1,154,768) tensor. — [A1111 wiki Features](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- Juggernaut XL author: keep prompts under about 75 tokens. Beyond that CLIP ignores text or quality drops. — [Civarchive mirror of Civitai Juggernaut XL page](https://civarchive.com/models/133005/juggernaut-xl). Note: this contradicts the chunking behaviour above (A1111 does not discard tokens past 75, it chunks them). Read it as "attention dilutes past one chunk", not as a hard cutoff.
- A Juggernaut Ragnarok fast-variant listing (SeaArt mirror) also says "Do not exceed 75 tokens". — via search summary of [SeaArt Juggernaut listing](https://www.seaart.ai/models/detail/754f1c7e41054ee745cc86a51ea79185) (secondary)
- A user comment reports that Juggernaut Ragnarok follows long full sentences well (anecdotal). — [Civarchive Juggernaut XL](https://civarchive.com/models/133005/juggernaut-xl)
- RealVisXL community tip: keep prompts simple, because stuffing many tags gives poor results. — [Civarchive RealVisXL V5.0](https://civarchive.com/models/139562/realvisxl-v50)
- DreamShaper XL commenters report that wordier prompts help, and that low CFG weakens adherence. — [Civarchive DreamShaper XL](https://civarchive.com/models/112902/dreamshaper-xl)
- Secondary sources (VEED, AWS/Bedrock) state SD3.5 responds best to natural-language prompts. — [VEED SD3 prompt guide](https://www.veed.io/learn/stable-diffusion-3-prompts); [AWS blog](https://aws.amazon.com/blogs/machine-learning/prompting-for-precision-with-stability-ai-image-services-in-amazon-bedrock) (search-snippet level; the AWS page body could not be fetched)
- The SD3.5 Large and Large Turbo card examples range from short keyword lists ("Astronaut in a jungle, cold color palette, muted colors, detailed, 8k") to long descriptive sentences. The cards highlight "complex prompt understanding" and "typography". — [HF SD3.5 Large Turbo](https://huggingface.co/stabilityai/stable-diffusion-3.5-large-turbo)
- The Stability API `sd3` endpoint accepts prompts of 1–10,000 characters. — [Stability API SD3.5 reference](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)

### Inferences
- SD 1.5: comma-separated tag/phrase style is the native idiom, because a single CLIP-L encoder has little understanding of syntax or relations. Earlier tokens get more influence (community convention, see Gaps), so put the subject first.
- SDXL base and fine-tunes: a hybrid works best. Write one or two short descriptive sentences or phrases (subject, action, setting), then comma-separated style, lighting, and camera terms, in about 75 tokens. Modern SDXL fine-tunes (Juggernaut X/XI/Ragnarok, RealVisXL) tolerate natural language better than base, but they are still CLIP-only, so relational instructions ("left of", "holding X while Y") are unreliable.
- SD 3.5: write in full sentences that spell out relationships, counts, positions, and any quoted text. Treat about 256 T5 tokens (roughly 150–200 English words) as the practical ceiling, because of the Medium artifact warning and the training context. The CLIP encoders in SD3.5 still see only the first 77 tokens, so put the core subject and style in the first sentence.

### Gaps
- The official Stability "SD3.5 prompt guide" (stability.ai/guides/stable-diffusion-3-5-prompt-guide) returned 404 at fetch time, so its exact wording (structure, quoted text, negative prompts) could not be quoted. A search snippet says it recommends natural language and describes negative prompts as a way to filter out unwanted elements, textures, or hues.
- No fetched source confirms how ComfyUI chunks prompts over 77 tokens for SD1.5/SDXL. ComfyUI is generally understood to also concatenate 77-token chunks (unsourced).
- No primary source was retrieved for "earlier tokens weigh more" in SD1.5. It is a widely repeated community claim (stable-diffusion-art.com was blocked).

## 2. Prompt structure, ordering, and quality tags

### Takeaway
Use subject → details/action → setting → medium/style → composition/camera → lighting/color → (quality terms). Quality tags like "masterpiece, best quality" are a booru/NAI-era convention. They matter on SD1.5 anime merges, have modest value on SD1.5 photo merges, and are largely unnecessary on modern SDXL fine-tunes and SD3.5, where concrete descriptive terms work better.

### Cited Findings
- RealVisXL's author negative prompt includes "(worst quality, low quality, illustration, 3d, 2d, painting, cartoons, sketch), open mouth", which shows quality-tag vocabulary still used negatively on SDXL photoreal models. — [Civarchive RealVisXL V5.0](https://civarchive.com/models/139562/realvisxl-v50)
- Juggernaut Ragnarok's author advises starting with no negative prompt and adding only what you don't want to see. This implies the model doesn't need quality-tag scaffolding. — [Civarchive Juggernaut XL](https://civarchive.com/models/133005/juggernaut-xl)
- DreamShaper XL commenters suggest adding "symmetrical face" to reduce facial asymmetry. — [Civarchive DreamShaper XL](https://civarchive.com/models/112902/dreamshaper-xl)
- The SD3.5 card examples include terms like "detailed, 8k", but the cards give no formal guidance on quality tags. — [HF SD3.5 Large Turbo](https://huggingface.co/stabilityai/stable-diffusion-3.5-large-turbo)

### Inferences
- A template an LLM can fill:
  - SD1.5: `[subject + key attributes], [action/pose], [setting], [medium e.g. "photograph"/"oil painting"], [style/artist or era], [camera/composition e.g. "close-up portrait, 85mm"], [lighting e.g. "soft rim light, golden hour"], [color palette], [detail terms e.g. "highly detailed, sharp focus"]`. Add `masterpiece, best quality` only for anime-style SD1.5 merges.
  - SDXL fine-tunes: `A [shot type] photo of [subject with 2–4 concrete attributes] [doing X] in [setting]. [lighting], [lens/camera], [mood/color grade], [style]`. Keep it to about 75 tokens.
  - SD3.5: 2–5 sentences. First sentence states subject, medium, and style. Then cover composition and positions, then lighting and atmosphere, then any text in double quotes.
- Avoid "8k, trending on artstation, unreal engine" boilerplate on SDXL/SD3.5. It is SD1.5-era folklore with little effect on modern models (contested, community opinion, no primary source).

### Gaps
- No controlled study was found quantifying quality-tag effects per model. The recommendations above are inferred from author settings pages and community practice.

## 3. Weighting syntax, BREAK, scheduling: A1111/Forge vs ComfyUI vs T5

### Takeaway
In A1111/Forge, `(word)` = ×1.1, `((word))` = ×1.21, `[word]` = ÷1.1, `(word:1.3)` sets an explicit weight, `BREAK` starts a new 75-token chunk, `[from:to:when]` and `[a|b]` schedule prompts, and `AND` composes prompts. ComfyUI accepts `(word:1.2)` but applies it differently (interpolation from the empty-prompt embedding) and has no built-in `[from:to:when]`. On SD3.5 the Stability API accepts `(word:weight)`. Weighting the T5 stream is less predictable, so prefer rewording, and keep weights at 1.3 or below.

### Cited Findings
- A1111: `(word)` ×1.1. `((word))` 1.21. `[word]` ÷1.1. `(word:1.5)` explicit, `(word:0.25)` reduces by 4×. Weights work only with `()`, not `[]`. Escape literal parentheses as `\(`. — [A1111 wiki Features](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- `BREAK` (uppercase) pads the current chunk, and the following text starts a new chunk. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- Prompt editing `[from:to:when]`: `when` below 1 is a fraction of steps, and an integer is a step number. `[to:when]` adds text, `[from::when]` removes it. Since 1.6.0, values from 1.0 to 2.0 target the hires-fix pass. It does not work with LoRA extra networks. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- Alternating words `[cow|horse]` switch every step. Composable diffusion: `a cat :1.2 AND a dog`, with weights below about 0.1 having almost no effect. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- Textual inversion embeddings are invoked by filename and can be weighted (`arcane_embedding:0.5`). — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- ComfyUI default weighting ("comfy") interpolates between the prompt embedding and the empty-prompt embedding. A1111 scales the embedding magnitude from zero. Comfy's magnitude grows more slowly but still pulls strongly toward up-weighted concepts. The ADV_CLIP_emb custom node offers `weight_interpretation` = comfy / A1111 / compel / comfy++ / down_weight and `token_normalization` = none / mean / length / length+mean, so ComfyUI users can emulate A1111. — [ComfyUI_ADV_CLIP_emb README](https://github.com/BlenderNeko/ComfyUI_ADV_CLIP_emb); [ComfyUI discussion #521](https://github.com/comfyanonymous/ComfyUI/discussions/521)
- In ComfyUI, embeddings are referenced as `embedding:name`. In A1111 the bare filename is used. — [HF badhandv4](https://huggingface.co/EvilEngine/badhandv4)
- Stability API `sd3` endpoint: the prompt "supports weighting in the form `(word:weight)`". — [Stability API SD3.5](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)
- Legacy Stability SDXL v1 REST endpoint: weighting is per prompt via a `text_prompts[]` array with numeric `weight`. A negative weight acts as a negative prompt. Each text is max 2,000 chars. — [Stability API SDXL 1.0 text-to-image](https://docs.stability.ai/api-reference/sdxl-10/text-to-image)
- VEED's guide claims SD3.5 ignores bracket-based weighting from older versions (secondary). This partly contradicts the Stability API doc, which accepts `(word:weight)`. — [VEED](https://www.veed.io/learn/stable-diffusion-3-prompts) vs [Stability API](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)

### Inferences
- For an LLM writing prompts for an unknown UI, emit at most `(term:1.1–1.3)`. Avoid nested `((()))`, `[from:to:when]`, `AND`, and `BREAK` unless the target is known to be A1111/Forge/SD.Next. ComfyUI weights at the same number can look stronger or weaker than in A1111.
- `BREAK` is the A1111/Forge tool for separating subjects or attributes into different CLIP chunks, which reduces colour bleed. ComfyUI's rough equivalent is a separate CLIP Text Encode per subject combined with Conditioning (Concat/Combine) or regional/area conditioning (unsourced; ComfyUI docs not fetched).
- For SD3.5, emphasise by wording ("the most prominent element is…", repetition, earlier position). Use explicit weights only via the Stability API or UIs that implement them.

### Gaps
- No primary documentation was found on exactly how Forge, ComfyUI, or SD.Next apply `(word:w)` to the T5 stream for SD3.5.
- ComfyUI official docs on prompt syntax (`docs.comfy.org`) were not fetched.

## 4. Negative prompts and negative embeddings

### Takeaway
SD1.5 depends heavily on negatives, and often on negative embeddings (EasyNegative, badhandv4, etc.). SDXL fine-tunes need few or none: start empty, then add specific unwanted items. SD3.5 Large/Medium accepts a negative prompt as an "advanced" feature, used for specific exclusions. Distilled models running at CFG ≈ 0–1 (Turbo, Lightning, Hyper, SD3.5 Large Turbo) effectively ignore negatives.

### Cited Findings
- Stability API `sd3` marks `negative_prompt` (up to 10,000 chars) as an advanced feature. Default cfg_scale is 4 for Large/Medium and 1 for Turbo/Flash. — [Stability API SD3.5](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)
- The official SD3.5 guide (per search snippet) describes negative prompts as filtering out unwanted elements, textures, or hues, with no example list. — [search result for Stability SD3.5 prompt guide](https://stability.ai/guides/stable-diffusion-3-5-prompt-guide) (page 404 on direct fetch)
- Replicate notes that the original SD3 Medium was not trained with negative prompts. This applies to SD3, not SD3.5. — [Replicate blog](https://replicate.com/blog/get-the-best-from-stable-diffusion-3) (search-snippet level)
- VEED recommends a short targeted negative over long generic lists for SD3.5 (secondary). — [VEED](https://www.veed.io/learn/stable-diffusion-3-prompts)
- SDXL-Turbo uses no guidance and no negative prompt (`guidance_scale=0.0`). — [HF sdxl-turbo](https://huggingface.co/stabilityai/sdxl-turbo)
- SDXL-Lightning: CFG 0. — [HF SDXL-Lightning](https://huggingface.co/ByteDance/SDXL-Lightning)
- SD3.5 Large Turbo examples use `guidance_scale=0.0`. — [HF SD3.5 Large Turbo](https://huggingface.co/stabilityai/stable-diffusion-3.5-large-turbo)
- Juggernaut Ragnarok: start with no negative, then add specific unwanted things. The fast variant listing says "Negative Prompt: None". — [Civarchive Juggernaut XL](https://civarchive.com/models/133005/juggernaut-xl)
- RealVisXL V5 author negative: `(worst quality, low quality, illustration, 3d, 2d, painting, cartoons, sketch), open mouth`. — [Civarchive RealVisXL V5.0](https://civarchive.com/models/139562/realvisxl-v50)
- DreamShaper XL: no official negative guidance. A commenter says negatives may have no effect on the Lightning version (unverified). — [Civarchive DreamShaper XL](https://civarchive.com/models/112902/dreamshaper-xl)
- EasyNegative is an SD1.5 negative embedding trained on Counterfeit (anime) that also works with other anime-style checkpoints. Its trigger word is `easynegative`, and the weight needs tuning per checkpoint. — [Civitai EasyNegative](https://civitai.com/models/7808); [HF klnaD/negative_embeddings](https://huggingface.co/klnaD/negative_embeddings); [HF EvilEngine/easynegative](https://huggingface.co/EvilEngine/easynegative)
- badhandv4 is a hand-focused SD1.5 negative embedding (built for AnimeIllustDiffusion) that works better at CFG ≥ 11 per its author. Usage: `badhandv4` in A1111 and `embedding:badhandv4` in ComfyUI. — [HF EvilEngine/badhandv4](https://huggingface.co/EvilEngine/badhandv4)
- A community guide suggests combining EasyNegative (overall quality) and badhandv4 (hands). — [digitalcreativeai.net](https://www.digitalcreativeai.net/en/post/recommended-negative-embedding-for-sd15-models)
- Negative prompt mechanics: in A1111 the negative prompt replaces the empty-string unconditional conditioning. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)

### Inferences
- Because the negative replaces the unconditional branch, it only acts when CFG > 1. At CFG 1 (or 0 in diffusers terms) negatives do nothing. This explains why distilled models ignore them.
- Suggested negative policy for an LLM:
  - SD1.5 photo: `lowres, blurry, worst quality, low quality, jpeg artifacts, deformed, bad anatomy, extra fingers, mutated hands, watermark, text, signature` (community convention, unsourced list), plus optional embeddings.
  - SDXL fine-tunes: empty, or 3–8 targeted terms such as `cartoon, illustration, 3d render` for photoreal, or `watermark, text`.
  - SD3.5 Large/Medium: short, targeted exclusions only.
  - Turbo/Lightning/Hyper/Large Turbo: leave empty.
- Negative embeddings are architecture-specific. SD1.5 `.pt` embeddings do not work on SDXL or SD3.5.

### Gaps
- No authoritative source was found for a "universal" SD1.5 negative list. The list above is community convention.
- No source found for SDXL-specific negative embeddings (e.g. "unaestheticXL", "negativeXL"). These exist on Civitai but were not verified.

## 5. Recommended settings per model

### Takeaway
SD1.5 runs at 512² (to about 768), CFG about 7, 20–30 steps, DPM++ 2M Karras / Euler a, clip skip 1 (2 for anime merges), with hires fix to upscale. SDXL runs at 1024² with ~1MP buckets, CFG 3–7, 25–40 steps, DPM++ 2M (SDE) Karras, no clip skip, and the refiner is optional and mostly unused by fine-tunes. SD3.5 Large runs at about 1MP, 28 steps, CFG 3.5–4.5. SD3.5 Medium runs at 40 steps, CFG 4.5, with SLG. Large Turbo runs at 4 steps, CFG 0–1. Lightning/Hyper/Turbo SDXL runs at 4–8 steps, CFG 0–2.

### Cited Findings
**SD 1.5**
- Trained at 512x512. — [HF SD1.5](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5)
- Clip skip: 1 = final CLIP layer, 2 = penultimate. It is ignored for SDXL, which is trained on the penultimate layer. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- Hires-fix prompt editing (`when` 1.0–2.0) has been available since A1111 1.6.0. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- Hyper-SD offers SD1.5 LoRAs for 2/4/8 steps, a 12-step CFG-preserved LoRA (guidance 5–8), and a unified 1-step LoRA (TCD scheduler). — [HF Hyper-SD](https://huggingface.co/ByteDance/Hyper-SD)

**SDXL 1.0 base**
- Base + refiner "ensemble of experts": 40 steps with `high_noise_frac=0.8` (base does about 80%, refiner the rest). The base can run alone. — [HF SDXL base](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0)
- Stability API's SDXL 1.0 dimension list: 1024x1024, 1152x896/896x1152, 1216x832/832x1216 (listed as 1216x832), 1344x768/768x1344, 1536x640/640x1536. Default cfg_scale is 7 (range 0–35), steps 30 (range 10–50). Samplers include DDIM, DDPM, K_DPMPP_2M, K_DPMPP_2S_ANCESTRAL, K_DPM_2(_ANCESTRAL), K_EULER(_ANCESTRAL), K_HEUN, K_LMS. — [Stability API SDXL 1.0](https://docs.stability.ai/api-reference/sdxl-10/text-to-image)
- Clip skip is not applicable to SDXL in A1111. — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)

**Juggernaut XL Ragnarok (non-Hyper)**
- 832×1216 portrait (any SDXL resolution works), DPM++ 2M SDE, 30–40 steps, CFG 3–6 (lower is more realistic), VAE baked in. Hires fix: 4xNMKD-Siax_200k, 15 steps, 0.3 denoise, 1.5×. The author says 512×1024 is too small and CFG 9 too high. Weak at text and distant faces. The author suggests using it as a final stage after Flux-family models. — [Civarchive Juggernaut XL](https://civarchive.com/models/133005/juggernaut-xl)
- Juggernaut fast variant (SeaArt mirror): DPM++ SDE, 4–6 steps, CFG 1–2. — via search of [SeaArt mirror](https://www.seaart.ai/models/detail/754f1c7e41054ee745cc86a51ea79185) (secondary)

**RealVisXL V5.0**
- Regular: DPM++ SDE Karras at 30+ steps, or DPM++ 2M Karras at 50+ steps. Lightning (BakedVAE): DPM++ SDE (Karras), 4–6 steps, CFG 1–2. Turbo builds: DPM++ SDE Karras, 4–10 steps, CFG 1–2.5. Hires fix: 4x-NMKD-Superscale or 4x-UltraSharp, denoise 0.1–0.3, ×1.1–1.5. With Lightning: 3 steps, denoise 0.5, CFG 1–2. Lowering CFG fixes Lightning colour blowout (community). Close-ups are stronger than full body. — [Civarchive RealVisXL V5.0](https://civarchive.com/models/139562/realvisxl-v50)

**DreamShaper XL**
- The author calls alpha2 "a bit old now" and recommends the Turbo or Lightning versions. Turbo: DPM++ SDE Karras (not 2M), 4–8 steps, CFG 2. It can also run non-turbo at CFG 6, 20–40 steps, with DPM++ 2M SDE Karras or Euler. Lightning: DPM++ SDE Karras, 3–6 steps, CFG 2. Keep the first pass near 1024 (1024², 1152×896, 1344×768). No refiner. Hires denoise 0.3–0.4, since ≥0.5 hallucinates (commenters). — [Civarchive DreamShaper XL](https://civarchive.com/models/112902/dreamshaper-xl)

**SDXL Turbo (Stability)**
- 512×512 preferred. 1 step (up to 4), `guidance_scale=0.0`, no negatives. For img2img, steps × strength must be ≥ 1. License is sai-nc-community (non-commercial). — [HF sdxl-turbo](https://huggingface.co/stabilityai/sdxl-turbo)

**SDXL-Lightning (ByteDance)**
- 2/4/8-step checkpoints are recommended. 1-step is experimental. CFG 0. Euler with trailing timesteps (diffusers `timestep_spacing="trailing"`). In ComfyUI, use Euler + sgm_uniform. The UNet gives the best quality on SDXL base. The LoRA is for other SDXL fine-tunes. — [HF SDXL-Lightning](https://huggingface.co/ByteDance/SDXL-Lightning)

**Hyper-SD (ByteDance) for SDXL**
- 2/4/8-step LoRAs need DDIM with trailing timesteps. The unified 1-step LoRA covers 1–8 steps with the TCD scheduler (eta 1.0; lower eta gives more detail at more steps). The 8- and 12-step CFG-preserved LoRAs support CFG 5–8, so negatives still work, and the authors recommend the 8-step CFG LoRA as standard. LoRA scale 0.125 applies to FLUX/SD3, not SDXL. — [HF Hyper-SD](https://huggingface.co/ByteDance/Hyper-SD)

**SD 3.5 Large**
- 28 steps. guidance_scale 3.5 (basic) or 4.5 (quantized example). bf16. NF4 quantization is possible. Stability Community License (free under $1M annual revenue). — [HF SD3.5 Large](https://huggingface.co/stabilityai/stable-diffusion-3.5-large)
- API: 1MP output (default 1024×1024), aspect ratios 21:9, 16:9, 3:2, 5:4, 1:1, 4:5, 2:3, 9:16, 9:21, cfg_scale 1–10 (default 4). — [Stability API SD3.5](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)

**SD 3.5 Large Turbo**
- 4 steps, `guidance_scale=0.0` (ADD distillation). API default cfg_scale is 1. — [HF SD3.5 Large Turbo](https://huggingface.co/stabilityai/stable-diffusion-3.5-large-turbo); [Stability API](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)

**SD 3.5 Medium**
- 40 steps, guidance 4.5. Use Skip Layer Guidance (SLG) for better structure and anatomy (ComfyUI SLG workflow linked on the card). Trained progressively at 256→1440 with mixed resolution. Keep T5 tokens ≤256. — [HF SD3.5 Medium](https://huggingface.co/stabilityai/stable-diffusion-3.5-medium)

### Inferences
- SDXL bucket table to give users (≈1MP, multiples of 64): 1024×1024 (1:1), 1152×896 / 896×1152 (≈9:7), 1216×832 / 832×1216 (≈3:2), 1344×768 / 768×1344 (≈16:9), 1536×640 / 640×1536 (≈21:9). These are taken from the Stability SDXL API list above.
- SD1.5 practical sizes: 512×512, 512×768, 768×512. Generating much above 768 at native resolution tends to duplicate subjects, so use hires fix at about 1.5–2× with 0.3–0.5 denoise (community convention, unsourced).
- SD1.5 VAE: many merges bake one in. Otherwise the common choice is stabilityai/sd-vae-ft-mse (unsourced here). SDXL: the original SDXL VAE has fp16 NaN issues, and the community "sdxl-vae-fp16-fix" is common (unsourced). Most named fine-tunes bake the VAE in.
- The SDXL refiner is effectively obsolete for fine-tunes. DreamShaper says no refiner is needed, and Juggernaut and RealVisXL don't mention one. Use hires fix or img2img upscale at 0.2–0.4 denoise instead.

### Gaps
- SD1.5 default CFG (≈7), steps (20–30), and sampler recommendations come from community convention. stable-diffusion-art.com was blocked (403), so no source is cited.
- No official SD3.5 sampler/scheduler recommendation was found on the cards. ComfyUI's example workflows reportedly use Euler/sgm_uniform or dpmpp_2m (unverified).
- Juggernaut XI/X per-version settings were not on the mirror page. RunDiffusion's prompting guide was not fetched.
- The status of "SD 3.5 Flash" is unclear. It appears in API credit notes but not in the `model` enum.

## 6. Known weaknesses and prompt-side mitigations

### Takeaway
All Stability models through SDXL cannot render legible text and struggle with composition, faces, and hands. SD3.5 improves typography and prompt adherence, but Medium needs SLG for anatomy. Mitigations: describe hands and pose explicitly (or hide hands), use close-ups for faces, use SD3.5 with quoted text for typography, apply hires fix/ADetailer-style face fixes, and keep each subject's attributes adjacent.

### Cited Findings
- SD1.5: imperfect photorealism, no legible text, poor compositionality, faces and people may fail, English-centric, lossy VAE. — [HF SD1.5](https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5)
- SDXL base: "cannot render legible text". Struggles with compositional prompts ("a red cube on top of a blue sphere"). Faces and people may fail. — [HF SDXL base](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0)
- SDXL Turbo: the same limits plus a fixed 512² resolution. — [HF sdxl-turbo](https://huggingface.co/stabilityai/sdxl-turbo)
- Juggernaut Ragnarok: weak text and weak distant faces. — [Civarchive Juggernaut XL](https://civarchive.com/models/133005/juggernaut-xl)
- RealVisXL: close-ups beat full body. High CFG on Lightning causes blown colours and deformed faces. — [Civarchive RealVisXL](https://civarchive.com/models/139562/realvisxl-v50)
- SD3.5 Large Turbo card highlights improved typography and complex prompt understanding. Example: "A capybara holding a sign that reads Hello Fast World". — [HF SD3.5 Large Turbo](https://huggingface.co/stabilityai/stable-diffusion-3.5-large-turbo)
- SD3.5 Medium: use SLG for "better structure and anatomy coherency". It was not trained for factual depictions of people or events. — [HF SD3.5 Medium](https://huggingface.co/stabilityai/stable-diffusion-3.5-medium)
- badhandv4 / EasyNegative are SD1.5 hand and quality mitigations. Users report EasyNegative does little for hands. — [HF klnaD](https://huggingface.co/klnaD/negative_embeddings); [HF badhandv4](https://huggingface.co/EvilEngine/badhandv4)

### Inferences
- Text: on SD1.5/SDXL, do not ask for specific words. Ask for "blank sign" and add text in post. On SD3.5, put the exact short text in double quotes and name the surface or font ("a neon sign that reads \"OPEN\""). Keep it to a few words.
- Hands: choose poses where hands are occupied or partly hidden ("hands in pockets", "holding a cup"). Avoid "detailed hands" spam. On SD1.5 use hand negatives or embeddings.
- Faces at a distance: frame closer (portrait, medium shot), or rely on a hires fix / face-detailer pass.

### Gaps
- No primary source was found for the ADetailer workflow. It is a widely used A1111/Forge extension (unsourced).

## 7. Character consistency, multi-subject prompts, attribute bleeding

### Takeaway
None of these models has a native character-reference feature. Consistency comes from a fixed, verbatim "character sheet" string (name-free, concrete attributes), a fixed seed and settings, and, outside prompting, LoRAs, IP-Adapter, or img2img. For multiple subjects, CLIP models bleed attributes (colours especially). Mitigate with BREAK or separate conditioning, attribute-adjacent phrasing, and fewer subjects. SD3.5's T5 handles "the woman on the left wears red; the man on the right wears blue" much better.

### Cited Findings
- SDXL base struggles with compositional binding ("red cube on top of a blue sphere"). — [HF SDXL base](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0)
- BREAK splits prompts into separate CLIP chunks in A1111/Forge. AND composes separate prompts (composable diffusion). — [A1111 wiki](https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/Features)
- ComfyUI weighting and conditioning options (ADV_CLIP_emb) give finer control over per-token weighting. — [ComfyUI_ADV_CLIP_emb](https://github.com/BlenderNeko/ComfyUI_ADV_CLIP_emb)
- SD3.5 uses T5-XXL for complex prompt understanding. — [HF SD3.5 Large](https://huggingface.co/stabilityai/stable-diffusion-3.5-large); [HF SD3.5 Large Turbo](https://huggingface.co/stabilityai/stable-diffusion-3.5-large-turbo)
- The API returns `seed` in the response headers or JSON, so it can be reused. Seed range is 0–4,294,967,294, with 0 meaning random. — [Stability API reference](https://docs.stability.ai/api-reference); [SD3.5 endpoint](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)

### Inferences
- LLM rule: define each recurring character once as a compact descriptor (age range, build, skin tone, hair colour/length/style, eye colour, 1–2 signature clothing items or accessories) and paste it verbatim every time. On SD1.5/SDXL keep it at about 20–30 tokens, so the scene still fits in 75. Change only the scene, pose, and lighting.
- Multi-subject on SD1.5/SDXL: limit to two subjects. Write each subject with its attributes contiguous ("a blonde woman in a red dress and a dark-haired man in a blue suit"). On A1111/Forge, put each subject after a BREAK. If colours still bleed, drop the less important colour attribute.
- Multi-subject on SD3.5: use explicit spatial sentences with "on the left/right", "in the foreground/background", and a separate sentence per subject.

### Gaps
- No primary source quantifies BREAK's effectiveness against bleed, or documents ComfyUI regional-prompting nodes. IP-Adapter / InstantID / LoRA-based consistency is outside prompting and was not researched.

## 8. APIs and backends serving these models

### Takeaway
The Stability hosted API serves SD3.5 (`/v2beta/stable-image/generate/sd3`, model = sd3.5-large / sd3.5-large-turbo / sd3.5-medium; SD3.0 deprecated and rerouted) and a legacy SDXL 1.0 v1 endpoint. SD1.5 is not offered there. Local backends: A1111 (legacy, development slowed), Forge, ComfyUI, SD.Next, sd.cpp, and Stable Horde for community-hosted inference.

### Cited Findings
- Base URL `https://api.stability.ai`. Current endpoints are under `/v2beta` (e.g. `POST /v2beta/stable-image/generate/core`). Requests use multipart/form-data. `CONTENT_FILTERED` finish_reason means the output was blurred. — [Stability API reference](https://docs.stability.ai/api-reference)
- `sd3` endpoint parameters: `prompt` (1–10,000 chars, supports `(word:weight)`), `mode` (text-to-image | image-to-image), `image`, `strength` (0–1; 0.94–0.97 best for SD3.5 Flash), `aspect_ratio` (21:9, 16:9, 3:2, 5:4, 1:1, 4:5, 2:3, 9:16, 9:21; default 1:1), `model` (sd3.5-large default, sd3.5-large-turbo, sd3.5-medium; "sd3.5-flash" mentioned but not in the enum), `seed`, `output_format` (png|jpeg|webp), `style_preset` (enhance, anime, photographic, digital-art, comic-book, fantasy-art, line-art, analog-film, neon-punk, isometric, low-poly, origami, modeling-compound, cinematic, 3d-model, pixel-art, tile-texture), `negative_prompt` (≤10,000 chars), `cfg_scale` (1–10; default 4 for Large/Medium, 1 for Turbo/Flash). Credits: Large 6.5, Large Turbo 4, Medium 3.5, Flash 2.5. SD3.0 APIs deprecated 17 April 2025, with sd3-* rerouted to sd3.5-*. — [Stability API SD3.5](https://docs.stability.ai/api-reference/generate/stable-diffusion-35)
- Other Stability generate endpoints: Stable Image Ultra and Core (separate pages). — [docs.stability.ai/llms.txt](https://docs.stability.ai/llms.txt)
- Legacy SDXL 1.0 v1 endpoints (text-to-image, img2img, masking) remain documented. text-to-image parameters are `text_prompts[{text,weight}]`, `cfg_scale` (0–35, default 7), `steps` (10–50, default 30), `sampler` (K_* enums), `style_preset` (same list as above), `clip_guidance_preset`, and the fixed dimension list. Cost is 0.9 credits at ≤30 steps. No deprecation notice is on the page. The gRPC API is labelled legacy. — [Stability SDXL 1.0 text-to-image](https://docs.stability.ai/api-reference/sdxl-10/text-to-image); [llms.txt](https://docs.stability.ai/llms.txt)
- The platform.stability.ai/docs/api-reference URL now redirects users to docs.stability.ai (older docs are outdated). — [platform.stability.ai](https://platform.stability.ai/docs/api-reference)
- ComfyUI supports SDXL-Lightning (all-in-one checkpoint and LoRA workflows), Hyper-SD (with TCD custom node), and SD3.5 Medium SLG workflows. — [HF SDXL-Lightning](https://huggingface.co/ByteDance/SDXL-Lightning); [HF Hyper-SD](https://huggingface.co/ByteDance/Hyper-SD); [HF SD3.5 Medium](https://huggingface.co/stabilityai/stable-diffusion-3.5-medium)
- Diffusers: `StableDiffusion3Pipeline` (SD3.5), with `timestep_spacing="trailing"` for Lightning and Hyper. — [HF SD3.5 Large](https://huggingface.co/stabilityai/stable-diffusion-3.5-large); [HF SDXL-Lightning](https://huggingface.co/ByteDance/SDXL-Lightning)

### Inferences
- An integration targeting the Stability API should map: aspect ratio → `aspect_ratio` enum (SD3.5/Ultra/Core) or the explicit width/height list (legacy SDXL v1); negative → `negative_prompt` (v2beta) or a `text_prompts` entry with negative weight (v1); style → `style_preset`.
- Since `style_preset` exists, an LLM writing for that API can leave style boilerplate out of the prompt when a preset is chosen.

### Gaps
- Not fetched or verified: SD.Next prompt-syntax docs (vladmandic.github.io/sdnext-docs/Prompting), Stable Horde parameter names, stable-diffusion.cpp support status for SD3.5, and Forge's December 2026 maintenance status. A1111's development slowdown is widely reported but not sourced here.
- No data found on whether Stability's v1 SDXL endpoint has a deprecation date as of December 2026. Check the release notes page (https://docs.stability.ai/release-notes), which was not fetched.

### Currency flags (as of December 2026)
- Outdated: SD3.0 API models (deprecated April 2025); the runwayml/stable-diffusion-v1-5 repo (deprecated, use the mirror); platform.stability.ai docs (moved to docs.stability.ai); the SDXL refiner for fine-tune workflows; DreamShaper XL alpha2 (author says old); SDXL Turbo's 512² non-commercial model, largely superseded by Lightning/Hyper LoRAs and Lightning/Turbo fine-tune builds.
- Contested: the 75-token "limit" (UI chunking vs author advice); quality tags on modern models; how weights apply to T5 in SD3.5; negative prompts on SD3.x (SD3 Medium was not trained with them per Replicate, while the SD3.5 API supports them).
