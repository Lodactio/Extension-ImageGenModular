# FLUX 3 / 3.1 API and layout (December 2026)

| | FLUX 3 (`/v1/flux-3-image`) | FLUX 3.1 (`/v1/flux-3.1-image`) |
|---|---|---|
| Bounding boxes | JSON array appended to the `prompt` string: `[{"id":"cat_1","bbox":[top,left,bottom,right],"desc":"..."}]`, integers 0–1000, cited in the caption as `<cat_1>` | Separate `bounding_boxes` field, 1–32 boxes, `[y_min,x_min,y_max,x_max]` as 0–1 floats |
| New object in an edit | `from: null` | `from: "target"` (sending `src_bbox` gives a 422) |
| Grounding (web lookup) | boolean, **on by default**; set false for fictional art | `off`/`auto`/`force`, **off by default** |
| Resolution | `768sq`, `1k`, `1.5k`, `2k`, `4k`, `match_input`, or `width`/`height` 256–6256 | `1MP`–`16MP`, `1k`/`2k`/`4k`, `hd`/`fhd`/`qhd`/`uhd`, `match_first_image`, `auto`, or exact `width`/`height` |
| Only here | — | `mode` (`fast`/`quality`), painted `mask`, `output_format`, webhooks |
| References | `images` array, up to 10 | same |

- Neither endpoint accepts `seed`, `guidance`, `prompt_upsampling` or `negative_prompt`; unknown fields return 422.
- Prompt expansion always runs on BFL, and the expanded caption comes back in `result.prompt`. Whether 3.1 expands is unverified.
- Klein (5.6B open weights): the API adds `seed` and `steps` (1–16). BFL says to always run its prompt upsampler.
- fal: `enable_prompt_expansion` **defaults false**. Boxes use `{label, description, box:{x_min,y_min,x_max,y_max}}`.
- OpenRouter: `input_references`, `quality`.
- Pricing (third-party, unverified): 3.1 ≈ $0.015 fast / $0.030 quality per MP. fal charges $0.03/$0.06/$0.28 for 1K/2K/4K.
- Weaknesses seen in testing: with 10 references, inputs were dropped or duplicated; objects leaked from reference backgrounds; grounding overrode the requested style; small text had errors; boxes below ~40×25 px failed; there is no seed.

Sources: docs.bfl.ml (Prompting Basics, Building a Good Prompt, Technical Parameters, FLUX 3 and 3.1 bounding-box pages, FLUX 3.1 API reference, Klein page), fal model pages, and the AI Mojo review. Full citations: `reports/Image model prompting guide.md` in the source repository.
