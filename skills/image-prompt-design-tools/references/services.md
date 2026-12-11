# Ideogram, Recraft and Leonardo settings (December 2026)

**Ideogram** (API v2, `POST /v2/image/generate/{model}`, models `ideogram-4`, `ideogram-4-5`, `ideogram-4-6`, `auto`)
- `magic_prompt`: auto (default), on or off. Use off for complete prompts, because auto can add typography nobody asked for.
- 4.0: `rendering_speed` turbo/default/quality; aspect ratio through the `resolution` enum. Open weights since 3 Jun 2026.
- 4.6: `quality`, `size` up to 4096×4096, `background` (can be transparent), up to 5 source images plus a mask.
- Prompts up to 10,000 characters; under ~150 words works best.
- Legacy 3.0 (v1 endpoint) only: `style_type` (AUTO/GENERAL/REALISTIC/DESIGN/FICTION), style codes, style references, `negative_prompt`, Character endpoint. Whether 4.x references preserve identity is unverified.

**Recraft** (default `recraftv4_1`; `_pro` at 2K; `_vector` for SVG, exact vector model IDs unverified)
- No curated style library on V4: custom styles come from 1–10 reference images, applied with `style_id` and `style_match` (precise/flexible).
- `controls.colors` and `background_color` work on all models. `negative_prompt`, `artistic_level`, `no_text`, `text_layout` and style/substyle presets are V2/V3 only.
- Prompts up to 10,000 characters on V4 (1,000 on V3). Earlier words carry more weight.

**Leonardo**
- Phoenix 1.0: `alchemy` true = Quality, false = Fast; `contrast` 1.0–4.5 (3.5 = medium; at least 2.5 with alchemy); `styleUUID`; `enhancePrompt`; `ultra`.
- Lucid Origin: `prompt_enhance` AUTO/ON/OFF; 2,000-character limit; no alchemy.
- No published recommended settings or character-consistency guidance.

Sources: developer.ideogram.ai (models, v1 3.0 reference), docs.ideogram.ai (prompt structure, text in images, JSON prompting), recraft.ai docs (endpoints, appendix, styles, V4 prompting guide), docs.leonardo.ai. Full citations: `reports/Image model prompting guide.md` in the source repository.
