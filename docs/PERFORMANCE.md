# Performance and hang investigation

Measured 2026-12-10 on SillyTavern 1.19.1 (`82b64a4`), headless Chromium, the
extension installed per user. Medians of 3 cold page loads; times in ms from
navigation. Image backend: a mock A1111 server ("OK") or a server that accepts
connections and never answers ("hangs"). The harness used Playwright with a
`longtask` PerformanceObserver and the DevTools CPU profiler. It lived in a
scratch folder and is not part of this repository.

## Page load

| Scenario | App ready | Extension init done | Paintbrush shown | Long tasks (total) | Extension CPU |
|---|---|---|---|---|---|
| Neither extension | 2413 | – | – | 622 | 0 |
| Built-in, backend OK | 2344 | 1689 | 1687 | 657 | 3 |
| Fork, backend OK | 2278 | 1629 | 1618 | 620 | 8 |
| Built-in, backend hangs | **7115** | timed out | never | 635 | 3 |
| Fork before fix, backend hangs | **7150** | timed out | never | 621 | 5 |
| Fork after fix, backend hangs | 2244 | 1578 | 1563 | 620 | 5 |

With a working backend the extension costs nothing measurable: long tasks come
from SillyTavern itself and the extension uses under 10 ms of CPU.

**Startup hang (inherited from the built-in, fixed in the fork).** `init` awaited the
backend's model/sampler lists. SillyTavern waits up to 5 s for an extension's
`activate` hook before it finishes loading, and the rest of `init` (paintbrush button,
`{{charPrefix}}` macros, prompt LLM panel) never ran. The lists now load in the
background.

## Chat drawing

Opening a 1,000-message chat (100 messages rendered): 326 ms with neither extension,
323 ms with the built-in, 340 ms with the fork. The spread between runs (301–352 ms)
is larger than these differences. Long tasks were identical (about 205 ms). The
extension does not hook message rendering.

## Hangs during use

| Case | Before | After |
|---|---|---|
| Image backend hangs during generation | Stoppable loader; Stop works; chat stays usable | unchanged |
| Separate prompt LLM hangs | No Stop control; ST's Stop and Escape had no effect; still pending after 20 s, with no toast left on screen | Stoppable toast (Stop ends it at once) and time limit (default 120 s) |
| Model list from a hung server | Spinner forever | Gives up after 15 s |

Re-checked on `131d66b` (2026-12-10, single runs): with a hung backend the
extension's `activate` hook finished 208 ms after it started (200 ms with a working
backend); Stop ended a hung prompt LLM request in 5 ms and a 5 s limit ended it at
5006 ms; the model list gave up at 15017 ms.

## Not covered

- Real backends and LLMs (only mock servers).
- With a hung backend, each page load still leaves the backend list requests open on
  SillyTavern's server until that host answers or drops them; the page itself no longer waits.
- The main connection mode's hang behaviour is SillyTavern's own (`generateQuietPrompt`).
