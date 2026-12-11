# Native meta-prompt evaluation harness

Reproduces [META-PROMPTS-NATIVE-EVALUATION.md](../../docs/agent-skills/META-PROMPTS-NATIVE-EVALUATION.md).

| File | What it is |
|---|---|
| `capture.cjs` | Playwright script. Builds the test chat in a running SillyTavern (port 8123) with this extension, then runs `/imagine quiet=true <mode>` under the separate prompt-LLM connection and the main connection. Writes the LLM requests to `inputs.json`. |
| `mock-llm.cjs`, `mock-a1111.cjs` | Mock OpenAI-compatible LLM (port 7870, logs requests to `llm.log`) and A1111 backend (port 7861) used during capture. For the main-connection capture, SillyTavern's own Chat Completion source must point at the mock LLM as well. |
| `inputs.json` | The captured requests, keyed `separate:<mode>` and `main:<mode>`. Uses SillyTavern's bundled Seraphina card. |
| `run.py <model.gguf>` | Replays every condition (native-main, native-default, the nine meta prompts) in 5 modes with llama-cpp-python. `SUBJECT=1` swaps the Task for subject-only templates. Resumable; appends to `results.jsonl`. |
| `score.py` | Ports the extension's reply cleanup and runs the roleplay, format, cleanup-damage and template-copy checks. Writes `scores.json` (not committed) and `summary.md`. |
| `results.jsonl`, `summary.md` | The 210 replies from Qwen3-4B-Instruct-2507 and Llama-3.2-3B-Instruct (Q4_K_M) and their per-model scores. |

```bash
python -m venv venv && . venv/bin/activate && pip install llama-cpp-python
```

```bash
python run.py Qwen3-4B-Instruct-2507-Q4_K_M.gguf && SUBJECT=1 python run.py Qwen3-4B-Instruct-2507-Q4_K_M.gguf
```

```bash
python3 score.py
```
