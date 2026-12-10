# Syncing with upstream

`src/` (apart from `src/fork/`) and the templates/CSS were produced by
`tools/split-upstream/split.mjs` from SillyTavern's built-in
`public/scripts/extensions/stable-diffusion/`. The commit used is recorded in
`tools/split-upstream/config.mjs` (`UPSTREAM.commit`) and in each file's header.

The output is ordinary source, so edit it freely. Don't re-run the splitter
over the repository: it would overwrite your edits. Port upstream changes as a
diff instead:

```bash
ST=/path/to/SillyTavern
OLD=82b64a4                # UPSTREAM.commit in config.mjs
NEW=release                # or a tag / commit

git -C "$ST" worktree add /tmp/st-old "$OLD"
git -C "$ST" worktree add /tmp/st-new "$NEW"
mkdir -p /tmp/split-old /tmp/split-new
node tools/split-upstream/split.mjs /tmp/st-old/public/scripts/extensions/stable-diffusion /tmp/split-old
node tools/split-upstream/split.mjs /tmp/st-new/public/scripts/extensions/stable-diffusion /tmp/split-new

# What upstream changed, in this repository's layout:
diff -ruN /tmp/split-old /tmp/split-new > /tmp/upstream.patch
git apply --3way /tmp/upstream.patch
```

Then:

0. Fork changes inside upstream-derived files are marked `// Fork:`; keep them
   when applying the patch (`grep -rn "Fork:" src`). Currently:
   - `generatePrompt()` in `src/prompt.js` calls `requestImagePrompt()` instead of
     `generateQuietPrompt()`, and skips its toast for a separate connection.
   - `loadSettings()` in `src/settings/settings.js` doesn't await `loadSettingOptions()`,
     so an unresponsive image backend can't hold up startup.

   Everything else the fork adds lives in `src/fork/`, `index.js` and `prompt-llm.html`.

   To confirm that list is complete, compare a fresh split of the current base with
   `src/`: `diff -r /tmp/split-old/src src` should show only `src/fork/` and the
   files above (checked 2026-12-10 at `82b64a4`).

   The prompt LLM panel is inserted before the last drawer of `settings.html`
   (Image Prompt Templates) by `src/fork/prompt-llm/ui.js`. If upstream adds or
   reorders drawers there, check where the panel lands.

1. If the splitter stops with **Unmapped upstream declarations**, upstream added
   a top-level function or constant. Add it to `MODULES` (or check that a
   `SOURCE_TOKENS` entry matches it) in `config.mjs`. Do the same with the old
   commit's mapping, so both splits stay comparable.
2. Read the **Review** list it prints. Every DOM name in JS that is not a plain
   `#id` or `.class` selector is listed as *kept* or *renamed*. Anything that is
   really stored or sent over the wire must stay as it is: add it to
   `PROTECTED_JS_LITERALS`. For example, `sd_character_prompt` is a character
   card field and `sd_vae` is an A1111 API key.
3. Run `npm run lint` and `npm run check:imports -- "$ST/public"`.
4. Load the extension in that SillyTavern version and run `/imagine quiet=true test`
   against a backend.
5. Update `UPSTREAM.commit`, the version table in `README.md`, and
   `minimum_client_version` in `manifest.json` if the code now needs a newer
   SillyTavern.
