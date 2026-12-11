# Midjourney parameters (December 2026, second-hand sources)

| Parameter | V8.2 | Notes |
|---|---|---|
| `--ar W:H` | yes | Integers only |
| `--s` / `--stylize` | 0–1000, default 100 | Low = literal, high = artistic |
| `--c` / `--chaos` | 0–100 | Variation between the four images |
| `--w` / `--weird` | 0–3000 | |
| `--raw` | yes | V8 spelling; V7 and earlier used `--style raw` |
| `--sref <code|url>`, `--sw` | `--sw` 0–1000, default 100 | Style reference; `--sv` values disputed (6 vs 7) |
| `--p` | yes | Personalization; V7 profiles carry over |
| `--exp` | 0–100 (suggested 5, 10, 25, 50, 100) | |
| `--iw` | 0–3 | Image prompt weight |
| `--no a, b` | yes | Exclusions |
| `--seed` | yes | Only approximately reproducible |
| `--hd` / `--sd` | 2048 px / 1024 px | |
| `--q`, `::` multi-prompts, `--cref` | **no** | V6/V7 only |
| `--oref <url>`, `--ow` | V7 only | Sources conflict: one says V8 routes the job to V7 silently, the other says V8 rejects it. Always add `--v 7` |

- Versions: V8 released 17 Mar 2026, V8.1 14 Apr 2026, V8.2 default from 24 Jul 2026. V7 is selectable with `--v 7`. Niji 7 prompting is undocumented in the sources.
- API: there is no official public API (an Enterprise interest form opened in 2025 and never launched). Third-party wrappers are unofficial.

Sources: blakecrosley.com (V8 vs V7 prompt anatomy), EvoLink V8.2 prompt guide, TechJack Solutions, Wikipedia, apiframe.ai. docs.midjourney.com returned 403 during research. Full citations: `reports/Image model prompting guide.md` in the source repository.
