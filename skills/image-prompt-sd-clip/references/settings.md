# SD 1.5 / SDXL settings (December 2026)

| Model | Size | Steps / CFG / sampler | Notes |
|---|---|---|---|
| SD 1.5 | 512×512, 512×768 | ~20–30 / ~7 / DPM++ 2M Karras or Euler a (community convention) | Clip skip 2 for anime merges; hires fix to upscale |
| SDXL base | 1024², 1152×896, 1216×832, 1344×768, 1536×640 and portrait | 30 / 7 (Stability API defaults) | Refiner unnecessary for fine-tunes; no clip skip |
| Juggernaut XL Ragnarok | 832×1216 etc. | 30–40 / 3–6 / DPM++ 2M SDE | Hires fix 1.5×, 0.3 denoise; weak at text and distant faces |
| RealVisXL V5 | SDXL sizes | 30+ / DPM++ SDE Karras; Lightning 4–6 steps, CFG 1–2 | Close-ups stronger than full body |
| DreamShaper XL Turbo/Lightning | SDXL sizes | 3–8 / 2 / DPM++ SDE Karras | |
| SDXL-Lightning | 1024² | 2/4/8 / 0 / Euler, trailing timesteps (sgm_uniform) | Negatives ignored |
| Hyper-SD | 1024² | 2/4/8 / 0; 8- and 12-step CFG LoRAs allow CFG 5–8 | Negatives work only on the CFG LoRAs |
| SDXL Turbo | 512² | 1–4 / 0 | Non-commercial licence |

Weighting: A1111/Forge `(x)` = ×1.1, `[x]` = ÷1.1, `(x:1.3)` explicit, `BREAK` starts a new 75-token chunk. ComfyUI parses `(x:1.2)` but applies it differently. Long prompts are split into 75-token chunks, so later chunks dilute rather than vanish.

Sources: Hugging Face model cards (stable-diffusion-v1-5, sdxl-base-1.0, SDXL-Lightning, Hyper-SD, sdxl-turbo), Stability SDXL API reference, Civitai/Civarchive pages for Juggernaut and RealVisXL, A1111 wiki. Full citations: `reports/Image model prompting guide.md` in the source repository.
