# Anime tag models: negatives and settings (December 2026)

| Model | Official negative | Sampler | Steps | CFG | Notes |
|---|---|---|---|---|---|
| Pony V6 XL | Designed to need none; `score_4, score_5, score_6` optional | Euler a | 25 | not given by author | **Clip skip 2 required**; ~1 MP; no artist names in training |
| Illustrious XL | `worst quality, comic, multiple views, bad quality, low quality, lowres, displeasing, very displeasing, bad anatomy, bad hands, scan artifacts, monochrome, greyscale, signature, twitter username, jpeg artifacts, 2koma, 4koma, guro, extra digits, fewer digits, jaggy lines, unclear` (v0.1) | Euler a | 20–28 | 5–7.5 | v1.0+ native up to 1536²; accepts tags or plain English; no official quality set for v1–v2 |
| NoobAI-XL eps 1.1 | `nsfw, worst quality, old, early, low quality, lowres, signature, username, logo, bad hands, mutated hands, mammal, anthro, furry, ambiguous form, feral, semi-anthro` | Euler a | 25–30 | 5–6 | Aesthetic `very awa`; period `old/early/mid/recent/newest`, `year 2024`; artists as `artist:name` |
| NoobAI-XL V-Pred 1.0 | same | **Euler only** | 28–35 | 4–5 | v-prediction + zero terminal SNR; rescale CFG ≈0.7 is community advice |
| Animagine XL 4.0 | `lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry` | Euler a | 28 | 5 | Ratings `safe/sensitive/nsfw/explicit`; `year 2005`–`year 2025`; 1536² may degrade |
| Pony V7 (AuraFlow) | none stated | — | ≥30 | — | Wants prose after weaker `score_X`/`style_cluster_x` tags; 768–1536 px; no text |

Sizes: ~1 MP buckets 832×1216, 896×1152, 1024², 1152×896, 1216×832.

Sources: Hugging Face cards for Laxhar/noobai-XL-1.1 and -Vpred-1.0, cagliostrolab/animagine-xl-4.0, OnomaAIResearch Illustrious v0.1 and v1.0, the Pony V6 card mirror, Runware/pony-v7-base. Full citations: `reports/Image model prompting guide.md` in the source repository.
