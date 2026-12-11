# NovelAI settings (December 2026)

- Size 832×1216 (portrait), 1216×832, 1024². Opus subscribers pay nothing for single images at ≤28 steps at normal resolution.
- Steps 28; prompt guidance 5–6; sampler `k_euler_ancestral`.
- Prompt limits: V5 Full ~1,471 effective tokens, V5 Curated ~703; V4/V4.5 512 T5 tokens.
- Text rendering: V5 Full up to 750 characters, Curated 374; V4/V4.5 English only, 118.
- "Add Quality Tags" strings (append yourself when the client sends `qualityToggle: false`):
  - V5: `, very aesthetic, masterpiece, no text`
  - V4.5 Full: `, location, very aesthetic, masterpiece, no text`
- Undesired Content starting point: `nsfw, lowres, bad anatomy, bad hands, text, error, worst quality, low quality, blurry, watermark, signature`. Drop `text` when lettering is wanted.
- API: `POST https://image.novelai.net/ai/generate-image`. Field names come from client code (SillyTavern `src/endpoints/novelai.js`): `v4_prompt.caption.base_caption`, `char_captions`, `characterPrompts`, `use_coords`, `ucPreset`. The V5 model ID and the per-character coordinate shape are **unverified**.

Sources: docs.novelai.net pages Models, Multiple Characters, Strengthening & Weakening, Tags, Text Rendering, Quality Tags, Steps & Guidance. Full citations: `reports/Image model prompting guide.md` in the source repository.
