# Meta prompts: native evaluation

Dated 2026-12-11. This runs the nine meta prompts in `meta-prompts/` the way the
extension uses them. Each test gets the exact messages the extension sends, and
the replies go through the extension's own cleanup. Each meta prompt is compared
with the two native baselines:

- **native-main**: upstream's quiet prompt sent through the main connection.
- **native-default**: the fork's `DEFAULT_SYSTEM_PROMPT` on the separate prompt LLM.

The static rubric review is in
[IMAGE-PROMPT-SKILLS-EVALUATION.md](IMAGE-PROMPT-SKILLS-EVALUATION.md). The
harness and raw data are in [`tools/eval-native/`](../../tools/eval-native/README.md).

## Method

1. **Capture.** SillyTavern ran with this extension, a mock A1111 backend and a
   mock OpenAI-compatible LLM that logs requests (`capture.cjs`). The chat used
   the bundled Seraphina card:
   - User limps in bleeding.
   - Seraphina heals them at dusk.
   - User asks who she is.
   - Seraphina tucks back her pink hair and names herself.

   `/imagine quiet=true <mode>` then ran for every mode under both connections:
   - Separate prompt LLM: 2 messages, the system prompt plus Character, Persona,
     Recent chat and Task.
   - Main connection: 10 messages with upstream's roleplay preset.

   `raw_last` and free-text modes call no LLM, so they were left out. `face`
   uses the same template shape as `you`, so it was left out too.
2. **Conditions.** native-main replays the main-connection messages. native-default
   and the nine meta prompts use the separate-LLM messages, with the meta prompt's
   system prompt (the fenced `text` block of each file) swapped in. Every
   condition ran in 5 modes: you, me, scene, last and background.
3. **Variant.** "+subject" keeps everything the same except the Task section,
   which is replaced by a one-line subject-only template (see
   [Recommended templates](#recommended-templates)).
4. **Models.** Qwen3-4B-Instruct-2507 and Llama-3.2-3B-Instruct, both Q4_K_M,
   through llama-cpp-python 0.3.38 on CPU. Settings: temperature 0.7,
   max_tokens 400 (the extension's default) and seed 1. This adds up to 210
   replies.
   These are the small local models people point the separate connection at.
   Larger hosted models will follow instructions better, so treat these results
   as the floor.
5. **Scoring** (`score.py`), automatic and checked by reading every reply:
   - Roleplay checks, for all groups:
     - no preamble;
     - no character or user names;
     - one prompt only, with no `Negative:` line or second block;
     - no dialogue or `*actions*`;
     - appearance kept (pink hair and amber eyes) in you, scene and last;
     - the persona described rather than the character in me;
     - no people in background.
   - Format checks: each group's own rules, such as word range, prose versus tag
     list, quality prefix, rating and framing tags, `--` parameters, and no
     negations where the model reads them literally. The baselines are scored
     against the keyword format their templates ask for.
   - Cleanup damage: what the default `processReply` would delete or change:
     quotes, backslashes, non-ASCII characters, and newlines turned into commas.
   - Copied template format: the reply starts the way the built-in template
     demands (`full body portrait,`, `background,` or a `(` list) instead of the
     meta prompt's format. This was measured in 4 modes, as Scene's template
     sets no format.

Scores count checks passed. One run per cell, so a difference of one or two checks is noise.

## Results

Both models combined: 10 replies per cell. Cells read: roleplay checks ·
format checks · replies that copied the template format · average words ·
replies damaged by default cleanup.

| Condition | Built-in templates | Subject-only templates |
|---|---|---|
| native-main | 38/50 · 35/40 · 7 · 85 w · 2 | not applicable |
| native-default | 38/50 · 36/40 · 7 · 72 w · 2 | 40/50 · 21/40 · 0 · 124 w · 3 |
| sd-clip | 44/50 · 37/40 · 5 · 41 w · 1 | 49/50 · 35/40 · 0 · 53 w · 0 |
| booru-tags | 48/50 · 28/70 · 7 · 53 w · 2 | 46/50 · **51/70** · 0 · 73 w · 4 |
| novelai | 47/50 · 41/50 · 6 · 55 w · 3 | 46/50 · 45/50 · 0 · 100 w · 2 |
| prose-t5 | 41/50 · 38/50 · 6 · 74 w · 3 | 39/50 · **47/50** · 0 · 133 w · 9 |
| chinese-prose | 43/50 · 24/40 · 6 · 69 w · 2 | 46/50 · **37/40** · 0 · 133 w · 5 |
| flux-3 | 41/50 · 36/40 · 3 · 69 w · 3 | 45/50 · 33/40 · 0 · 89 w · 3 |
| assistant-apis | 34/50 · 20/40 · 5 · 83 w · 4 | 33/50 · 26/40 · 0 · 152 w · 8 |
| midjourney | 42/50 · 25/50 · 6 · 76 w · 3 | 41/50 · **43/50** · 0 · 88 w · 5 |
| design-tools | 40/50 · 26/40 · 4 · 86 w · 3 | 39/50 · 32/40 · 0 · 107 w · 3 |

The per-model table is in [`tools/eval-native/summary.md`](../../tools/eval-native/summary.md).
Qwen copied the template format more often (3–4 of 4 replies per meta prompt)
than Llama (0–3). Llama was more likely to copy the meta prompt's own scaffolding.

## Findings

### 1. The built-in templates override the meta prompts

Every template except Scene starts with "Ignore previous instructions". Each one
then sets a format: a comma-delimited keyword list, a list of fields in a fixed
order that starts with the name, and a `full body portrait,` or `background,`
prefix. The meta prompts say "follow the Task's subject but ignore its format",
and these small models mostly don't. With the built-in templates, 48 of 72
replies across the nine meta prompts copied the template's format in the four
modes that set one. A prose group such as chinese-prose, assistant-apis or
design-tools then gets a tag list.

Replacing the Task with a subject-only line fixed this. Template copying dropped
to 0 of 72, and format checks went up for seven of the nine groups. The biggest
gains were:

| Group | Built-in | Subject-only |
|---|---|---|
| booru-tags | 28/70 | 51/70 |
| chinese-prose | 24/40 | 37/40 |
| midjourney | 25/50 | 43/50 |
| prose-t5 | 38/50 | 47/50 |

sd-clip and flux-3 dipped by two or three checks. sd-clip's format already
matches the template's tag list, and flux-3 ran long with the change (see 4).

The subject-only templates need a meta prompt. native-default with them fell to
21/40 format checks and 124 words, because the default system prompt names no
format. The templates are also shared with main-connection mode, so use them only
with a format-giving system prompt.

### 2. Names leak in every condition

"No names" was the most-failed check. It failed in 45 of 90 meta-prompt replies
with the built-in templates, and in 33 of 90 with subject-only templates. The
native baselines leaked names too. With the built-in templates the main cause is
the `you` and `me` templates, which list `name` as the first field. Every meta
prompt already says "Replace every name with appearance … Never output names", so
the rule is present but loses to the Task and the chat. Image models draw names
as text or ignore them, so this costs little on most backends. On booru models a
character name can be a real trigger tag.

### 3. Scene mode is where meta prompts beat the baselines most

The Scene template asks for "a brief recap of recent events" plus appearance and
surroundings, with no format. The baselines answered with recaps and failed the
one-prompt check in 4 of 4 replies, averaging 251 words:

- native-main on Qwen: "**Recent Events Recap:**"
- native-default on Qwen: several paragraphs

The meta prompts gave a single prompt in 11 of 18 Scene replies, averaging 158
words, and kept the character's appearance.

### 4. Length runs long, especially with subject-only templates

Freed from the keyword list, the prose groups wrote more:

| Group | Built-in | Subject-only |
|---|---|---|
| chinese-prose | 69 words | 133 words |
| prose-t5 | 74 words | 133 words |
| assistant-apis | 83 words | 152 words |

flux-3 asks for 1–3 sentences, and Qwen wrote one 100–130-word sentence, which
passes the sentence limit but not the intent. The meta prompts give limits in
sentences or ranges. A hard word cap, stated last, would help.

### 5. Small models copy the meta prompts' scaffolding

Llama-3.2-3B copied the meta prompts' recipes, labels and placeholders into its replies:

- **booru-tags.** The numbered tag recipe came out as text, e.g.
  `1model quality prefix: score_9 / 2count: 1girl / …`.
- **midjourney.** It printed `https://example.com --v 7 --oref <URL>` when the
  Reference line said `none`. It also printed `Look illustration:`.
- **novelai.** It used `1.2::boy` emphasis in the wrong place.
- **midjourney on Qwen.** It added `--v 7 --style raw`, which the prompt forbids.
  It used `--raw --s 50` with Look set to illustration.

Placeholder text and conditional branches ("if Reference is a URL …") in the
prompt become output on 3B models. One filled-in example of the expected output
per prompt, and removing branches the user's settings don't need, would help more
than further rules.

### 6. Default cleanup damages a third of the replies

In 70 of the 210 replies, the default `processReply` would have changed the text:

| What it does | Replies |
|---|---|
| Turns newlines into commas | 44 |
| Deletes quotes | 28 |
| Deletes non-ASCII characters | 19 |
| Deletes backslashes | 2 |

Prose groups were hit most: prose-t5 in 9 of 10 replies with subject-only
templates, assistant-apis in 8 of 10. Turning on **Minimal prompt processing**,
which the meta-prompt README already says to do, avoids this. With Chinese-language
output, or quoted in-image text, it is required.

### 7. Smaller issues

- **booru-tags:** often left out the rating tag (`general` for NoobAI), and
  sometimes added a second framing tag.
- **novelai:** dropped `high complexity` (V5) in 8 of 10 replies with the built-in
  templates and 5 of 10 with subject-only templates.
- **design-tools:** with Output set to illustration, it still appended the vector
  line (`flat colours, no gradients…`) under the built-in templates.
- **assistant-apis:** rarely kept the "keep this design exactly" line, and wrote
  `Scene:` / `Subjects:` / `Details:` sections on separate lines, which default
  cleanup turns into one long comma list.

## Cast step (name → label conversion)

A follow-up added a "cast" step to every meta prompt: before writing, the model
gives each person a label in the family's vocabulary and writes the picture with
labels and appearance only. Tag families use `1girl` / `1boy` / `1other`; sd-clip
uses "a woman" / "a man" / "a person"; prose families use the same words plus age
and two or three traits on first mention. Numbered labels such as "male1" or
"man 1" were ruled out on purpose: image models either draw them as text or
ignore them, and two people with the same label are told apart by a visible trait
and their place in the frame instead.

Two versions were run on the same 180 cells (9 prompts × 5 modes × 2 models × 2
template variants), with the system prompt's `{{char}}`/`{{user}}` macros filled
in as the extension's `substituteParams` does.

- **v1** listed the conversions with worked examples ("Mira, silver braids →
  a woman with silver braids", a bearded man, a Genshin character tag).
- **v2** dropped every example, named `{{char}}` and `{{user}}` explicitly, said
  that "you", "I" and "me" in the chat get labels too, said that a name never
  appears even next to a description, and repeated the no-names rule as the
  last line.

| Model, templates | Names absent: none / v1 / v2 | Format checks: none / v1 / v2 (of 210) |
|---|---|---|
| Qwen, built-in | 26 / 25 / 29 of 45 | 143 / 139 / 141 |
| Qwen, subject-only | 32 / 35 / **44** of 45 | 175 / 165 / 164 |
| Llama, built-in | 19 / 20 / 24 of 45 | 132 / 133 / 124 |
| Llama, subject-only | 25 / 21 / 27 of 45 | 174 / 157 / 160 |

Name leaks across all four rows: 78 of 180 replies without a cast step, 79 with
v1, 56 with v2. By mode with v2: you 13, me 12, scene 14, last 17, background 0.

Findings:

1. **v1 did nothing, and its examples leaked.** Llama copied "silver braids",
   "bearded" and the Genshin tag into 14 of 45 subject-only replies, describing
   people who are not in the chat. Small models treat examples in a system
   prompt as content. v2 has no examples, and those words are back to the
   baseline rate (1–3 replies, where the model invented a beard on its own).
2. **v2 helps, most with subject-only templates on the stronger model.** Qwen
   left out every name in 44 of 45 replies, against 32 without the step. With
   the built-in templates the gain is small, because the template's "start with
   the name" outweighs the system prompt (finding 1 above).
3. **Labels are used.** `{{char}}` got the right label (`1girl`, "a woman") in
   9 of 9 portrait replies in three of the four rows, against 3–9 without the
   step. No reply used a numbered label except one Llama sd-clip reply ("person
   1, person 2").
4. **Unknown gender is still guessed.** The test chat has no persona, so the
   user's gender is unknown and the step says to use the neutral label. In
   portrait-of-user mode most replies still drew "a man" or `1boy` (2–4 of 9
   passed with v2), often from the wounded-traveller story alone. The models
   also kept writing "User" in two built-in-template rows. Setting a persona
   with a description avoids this; the prompt can't.
5. **Format costs a little.** With subject-only templates, format checks fell
   by 11–14 of 210 with either version: the longer system prompt (about 550–670
   words now, from 304–457) leaves less of the small models' attention for the
   format rules.

v2 is kept in the meta prompts. The skills have the same step in their own
words ("Cast first", plus a check), without macros, and also cover "you", "I"
and "me".

## Recommended templates

Use these with a meta prompt, in **Image Prompt Templates**. They state only the
subject, so the system prompt's format wins:

| Mode | Template |
|---|---|
| Yourself | `Picture: a full-body portrait of {{char}}, alone. Take their looks from the character description. Write the image prompt in the format your instructions give.` |
| Your face | `Picture: a close-up portrait of {{char}}'s face. Take their looks from the character description. Write the image prompt in the format your instructions give.` |
| Me | `Picture: a full-body portrait of {{user}}, alone. Take their looks from the persona and the chat. Write the image prompt in the format your instructions give.` |
| The whole story | `Picture: the current moment of the story, with the characters who are present and the setting. Write the image prompt in the format your instructions give.` |
| The last message | `Picture: the moment in the last chat message, with everyone in it. Write the image prompt in the format your instructions give.` |
| Background | `Picture: the setting of the current scene, with no people in it. Write the image prompt in the format your instructions give.` |

All but the face template were tested, with the names filled in. The face
template follows the same pattern.

## Recommended changes

To the meta prompts (not yet applied):

1. Restate the word cap as a last line of each system prompt, where small models
   weight it most. (The no-names rule is now the last line; see "Cast step".)
2. Give a hard word cap for every prose group (e.g. flux-3 "at most 60 words").
3. Drop placeholder text such as `<URL>` from the instructions. Don't add
   example replies: the cast-step test showed small models copy examples' details
   into their output.
4. midjourney: write the full parameter string for each Look literally, e.g.
   `--ar 2:3 --s 250`. Don't describe it as rules.
5. booru-tags: keep the numbered recipe, but say "do not number or label tags".
6. assistant-apis: ask for one paragraph, not labelled sections.

To the extension (not yet applied; would need a decision):

7. When a custom system prompt is set on the separate connection, offer an option
   to send a subject-only Task instead of the mode template. Users then wouldn't
   have to edit shared templates that the main connection also uses.

## Limits

- One chat, one character, one seed per cell: these results show which way the
  changes push, not exact rates.
- Two small CPU models only. No hosted model was called, as that would send the
  test chat to an outside service.
- The checks are keyword heuristics. Every failing reply was read to make sure the
  check was fair: the name check became case-insensitive and the template-copy
  check was added. Even so, "prose" versus "tag list" is decided by a threshold.
- No images were generated. Prompt quality is judged against each family's rules
  from the research report, not by looking at the images.
