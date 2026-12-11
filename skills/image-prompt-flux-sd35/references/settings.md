# FLUX.1/FLUX.2, Chroma and SD 3.5 settings (December 2026)

| Model | Steps / guidance | Notes |
|---|---|---|
| FLUX.1 [dev] | 28 / distilled 3.5 | No negative field; 1–2 MP, sides multiples of 16; T5 limit 512 tokens (unverified) |
| FLUX.1 [schnell] | 4 / 0 | 256 T5 tokens; Apache-2.0 |
| FLUX.1 Krea [dev] | guidance 4.5 | More natural look; tolerates short prompts |
| FLUX.1.1 [pro] Ultra | — | `raw: true` for a less processed look; `safety_tolerance` 0–6; `prompt_upsampling` default false |
| FLUX.1 Kontext [pro] | — | Output rounded to multiples of 32; BFL now recommends FLUX.2 for new work |
| FLUX.2 [dev] | 28–50 / 4 | Non-commercial licence; ~6 references |
| FLUX.2 [flex] | 1–50 (default 50) / 1.5–10 (default 5) | **`prompt_upsampling` defaults true**: set false for LLM-written prompts |
| FLUX.2 [pro]/[max] | — | Up to 8 references via API (guide says 10 for flex); pro caps input+output at 9 MP |
| FLUX.2 [klein] 4B/9B | 4 (distilled) | No upsampling; 4 references; 4B Apache-2.0, 9B non-commercial |
| Chroma1-HD | 40 / real CFG 3 | Takes a negative prompt; Apache-2.0 |
| SD 3.5 Large | 28 / 3.5–4.5 | Negative supported ("advanced"); Stability API `aspect_ratio` enum (21:9…9:21), `style_preset` |
| SD 3.5 Medium | 40 / 4.5 | Skip Layer Guidance helps anatomy; edge artifacts past 256 T5 tokens |
| SD 3.5 Large Turbo | 4 / 0 | Negatives have no effect |

Host differences: fal uses `image_size`, `num_inference_steps` and `guidance_scale`; BFL uses `width`/`height` or `aspect_ratio`, `steps` and `guidance`.

Known weaknesses: FLUX.1 [dev] plastic skin, cleft "Flux chin", same face and heavy bokeh. Prompt fixes help only partly; also lower the guidance, use Ultra `raw`, Krea [dev], or LoRAs.

Sources: docs.bfl.ai / docs.bfl.ml (FLUX.2 prompting guide, unified reference, API references), Hugging Face cards (FLUX.1-dev/schnell/Krea, FLUX.2-dev, Chroma1-HD, SD3.5 Large/Medium/Turbo), the Stability API reference, and fal model pages. Full citations: `reports/Image model prompting guide.md` in the source repository.
