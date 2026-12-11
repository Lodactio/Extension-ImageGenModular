# GPT Image, Gemini and Grok: models and parameters (December 2026)

**Retired → replacement**

| Retired | Use |
|---|---|
| DALL-E 2/3 (shut down 12 May 2026) | gpt-image-2.6 |
| gpt-image-1 (23 Oct 2026), gpt-image-1.5, gpt-image-1-mini, chatgpt-image-latest (1 Dec 2026) | gpt-image-2.6 |
| gpt-image-2 (deprecated, ends 10 Feb 2027) | gpt-image-2.6 |
| Imagen 4 Fast / 4 / 4 Ultra (shut down; dates conflict: 17 Aug vs 24/30 Jun 2026) | Nano Banana 3 at minimal thinking / Nano Banana 3 at high thinking / Nano Banana Pro |
| gemini-2.5-flash-image (legacy) | Nano Banana 2 Lite |
| grok-2-image, Aurora | grok-imagine-image-2.0 |

| Model | Key parameters | Defaults to use |
|---|---|---|
| gpt-image-2.6-sunburst / -flare (and 2.5) | `size` 1024×1024, 1536×1024, 1024×1536 or custom multiples of 16 (ratio ≤3:1); `quality` auto/low/medium/high/xhigh/max; `complexity` low/medium/high (default high); `background` transparent/opaque/auto; `output_format` png/jpeg/webp/svg/gif; `moderation` auto/low | Flare + medium for chat scenes; Sunburst + high for text or edits |
| Nano Banana 3 (`gemini-nano-banana-3`), Pro (`gemini-3-pro-image`), 2 (`gemini-3.1-flash-image`), 2 Lite | `aspect_ratio` 1:1…21:9 (1:8–8:1 on newer); `image_size` "1K"/"2K"/"4K"/"8K" (uppercase K); `thinking_level`; `background` (PNG only); one image per request; SynthID always on | Always set the ratio; "2K"; minimal thinking for speed |
| grok-imagine-image-2.0 | up to 10 images per request; 5 source images per edit; 1K/2K; ratios include 1:1, 2:1, 9:19.5 (third-party list) | $0.04/image flat per xAI; tiered prices reported elsewhere |

- Rewriting: OpenAI rewrites (`revised_prompt`) only through the Responses API image tool; direct `/v1/images/generations` calls send the prompt as written. Gemini's `thinking_level` controls planning.
- References: Nano Banana 3 takes up to 14 (10 objects, 4 characters), Pro takes 5 characters, and Gemini also supports hard masks. Multi-turn uses `previous_interaction_id` (Gemini) or `previous_response_id` (OpenAI). OpenAI masks are guidance only.
- OpenAI returns a structured `moderation_blocked` error that says whether the input or the output was blocked.
- xAI publishes no prompting guide, so the brief format above is an unverified default for Grok.

Sources: developers.openai.com (deprecations, image generation and prompting guides), aistudio.google.com / ai.google.dev Gemini image docs, the Firebase Imagen migration page, Google Developers Blog, docs.grok.com. Full citations: `reports/Image model prompting guide.md` in the source repository.
