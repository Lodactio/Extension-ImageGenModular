# Image prompt skills

Nine agent skills, one per prompt format, for writing image prompts (and
recommending settings) from a scene description, story passage or roleplay
chat. They follow the [Agent Skills format](https://agentskills.io/specification):
each folder has a `SKILL.md` and a `references/` file, which is loaded only
when settings or API details are needed.

| Skill | Models |
|---|---|
| [image-prompt-sd-clip](image-prompt-sd-clip/SKILL.md) | SD 1.5, SDXL and photo fine-tunes, Lightning/Turbo/Hyper |
| [image-prompt-booru-tags](image-prompt-booru-tags/SKILL.md) | Pony V6, Illustrious, NoobAI, Animagine 4 |
| [image-prompt-novelai](image-prompt-novelai/SKILL.md) | NovelAI V4, V4.5, V5 |
| [image-prompt-flux-sd35](image-prompt-flux-sd35/SKILL.md) | FLUX.1, Kontext, FLUX.2, Chroma, Pony V7, SD 3.5 |
| [image-prompt-chinese-models](image-prompt-chinese-models/SKILL.md) | Qwen-Image, Z-Image, HunyuanImage, HiDream, Kolors, Seedream, Wan |
| [image-prompt-flux-3](image-prompt-flux-3/SKILL.md) | FLUX 3 Image, Klein, FLUX 3.1 Image |
| [image-prompt-assistant-apis](image-prompt-assistant-apis/SKILL.md) | gpt-image-2.6/2.5, Nano Banana 3/Pro/2, Grok Imagine 2.0 |
| [image-prompt-midjourney](image-prompt-midjourney/SKILL.md) | Midjourney V8.2, V7 |
| [image-prompt-design-tools](image-prompt-design-tools/SKILL.md) | Ideogram 4.x, Recraft V4.1, Leonardo |

## Install

Copy the folders you want into your agent's skills directory. For Claude Code
that is `~/.claude/skills/` (all projects) or `.claude/skills/` in a project.
For example:

```bash
cp -r skills/image-prompt-* ~/.claude/skills/
```

They are kept out of this repository's own `.claude/skills/` so they don't
load in every coding session here.

## How they relate to the meta prompts

[`meta-prompts/`](../meta-prompts/README.md) holds the same rules as system
prompts for the extension's Image Prompt LLM Connection. Those are written for
a pipeline that takes exactly one positive prompt. The skills are for an agent
answering a person: they also give the negative prompt, settings and
assumptions, and handle edits and reference images.

## Facts and checks

- Model facts are as of December 2026, from
  [`reports/Image model prompting guide.md`](../reports/Image%20model%20prompting%20guide.md).
  Each skill names what is unverified. Vendors change models quickly, so
  re-check the vendor docs if a model is newer than these.
- `python3 tools/check_skills.py` checks frontmatter, names, description
  length and reference links.
- The rubric evaluation and acceptance tests are in
  [`docs/agent-skills/IMAGE-PROMPT-SKILLS-EVALUATION.md`](../docs/agent-skills/IMAGE-PROMPT-SKILLS-EVALUATION.md).
