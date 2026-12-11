# Chinese bilingual models: settings (December 2026)

| Model | Size | Steps / CFG | Negative | Status |
|---|---|---|---|---|
| Qwen-Image / 2512 (open) | 1328², 1664×928, 928×1664, 1472×1104 | 50 / `true_cfg_scale` 4 | Yes; pass `" "` (a space) at minimum to enable true CFG; 2512 ships a Chinese default negative | 2512 current open |
| Qwen-Image-Edit-2509/2511 | input size | 40 / true CFG 4, `guidance_scale` 1 | Yes | 2511 current; unstable without the official rewriter |
| Qwen-Image 2.0 / 2.1 / 3.0 (API) | 512²–2048² | — | 2.0 yes (≤500 chars); 2.1 no; 3.0 undocumented | Prompt cap 1,300 tokens (2.0), 800 (others), 4.5k (3.0); 2.1-pro takes 10 references |
| Z-Image-Turbo | 1024² | 9 / 0 | No effect | |
| Z-Image base | 512²–2048² | 28–50 / 3–5 | Strongly recommended | Edit/Omni weights "to be released" |
| HunyuanImage 2.1 | **2K only** (1K gives artifacts) | 50 / 3.5, shift 5; distilled 8 / 3.25, shift 4 | Undocumented | 3.0-Instruct current (needs 8×80 GB); `bot_task=think_recaption` |
| HiDream-I1 Full / Dev / Fast | 1024² | 50 / 5; 28 / 0; 16 / 0 | Full only | Dated (2025) |
| Kolors | 1024² | 50 / 5 | Yes | Dated (2024) |
| Seedream 4.x / 5.0 Lite / 5.0 Pro | `auto_2K` default, up to 4K | not exposed | No | 5.0 Pro (Jul 2026) current; up to 15 inputs+outputs; BytePlus native field names unverified |
| wan2.7-image(-pro) | 1K/2K/4K | — | No | `thinking_mode` default on; `enable_sequential` for sets |

DashScope parameters: `size` as `"W*H"`, `n`, `seed`, `negative_prompt` (≤500 chars), `prompt_extend` (default true, adds 3–5 s), `prompt_extend_mode`, `watermark`. fal Seedream: `image_size` presets, `max_images`, `sequential_image_generation`, `enhance_prompt_mode`.

Sources: QwenLM/Qwen-Image (README, prompt_utils.py), Tongyi-MAI/Z-Image, Tencent-Hunyuan/HunyuanImage-2.1 and -3.0, HiDream-ai/HiDream-I1, Kwai-Kolors, Alibaba Cloud Model Studio docs, and fal Seedream pages. Full citations: `reports/Image model prompting guide.md` in the source repository.
