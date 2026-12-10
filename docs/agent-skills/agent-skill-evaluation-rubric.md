# Agent Skill Evaluation Rubric

## Basis

Derived from the [Agent Skills specification](https://agentskills.io/specification), [Agent Skills creator best practices](https://agentskills.io/skill-creation/best-practices), [OpenAI skill authoring guidance](https://learn.chatgpt.com/docs/build-skills), [OpenAI skill eval guidance](https://developers.openai.com/blog/eval-skills), and [Anthropic skill authoring guidance](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). This rubric is a synthesized qualitative assessment, not a published or empirically validated scoring standard.

## Rubric

Score each applicable criterion 0–10. Anchors: 0–2 absent or fundamentally defective; 3–4 major weakness; 5–6 workable but incomplete; 7–8 strong with limitations; 9–10 excellent within inspected evidence. Use N/A for irrelevant criteria and Not assessed for missing evidence. Equal-weight aggregate only when all dimensions are scored; otherwise disclose denominator and exclusions. Evaluate static design separately from runtime performance.

| Criterion | Inspect |
|---|---|
| Metadata and packaging | Valid frontmatter, required keys, field limits, correct directory and SKILL.md placement for installation |
| Discoverability | Specific positive triggers, recognizable task terms and exclusions; test explicit, implicit and adjacent requests |
| Scope | One coherent responsibility; no unrelated actions, unnecessary permissions or unsolicited artifacts |
| Domain value | Task-specific knowledge, edge cases and decision rules beyond generic model competence |
| Operational clarity | Clear inputs, ordered actions, decisions, missing-input handling and completion conditions |
| Context economy | No redundant exposition; detail earns its context; optional resources loaded only when needed |
| Calibrated freedom | Strict invariants where failure matters; flexible judgment where valid approaches differ |
| Output contract | Concrete deliverables, evidence standards, format/defaults and handling of uncertainty |
| Robustness and portability | Treat untrusted material as data; avoid unsupported assumptions and unnecessary dependencies |
| Validation and testability | Observable completion checks, representative tests, negative controls, and honest reporting of test evidence |

## Audit: character-card-evaluation

Static review of the original and revised Markdown, not measured agent performance. Library distribution as a single .md is intentional; installation requires placing it at character-card-evaluation/SKILL.md. Both frontmatters have valid required fields; the packaging convention is not counted as a defect in the requested Library deliverable.

| Criterion | Original | Revised | Evidence / repair |
|---|---:|---:|---|
| Metadata and packaging | 9 | 9 | Valid name and description; standalone Library file, not an installed skill directory. |
| Discoverability | 7 | 9 | Original generic card-review description omitted negative triggers; revised includes Chub, SillyTavern, structural audit, and explicit exclusions. |
| Scope | 9 | 9 | Already evaluation-only; retained no-rewrite constraint. |
| Domain value | 9 | 9 | Retained all 14 card criteria, TTF, encapsulation, prompt separation and lorebook analysis. |
| Operational clarity | 7 | 9 | Original six steps overlap with later prose; revised four ordered steps define handling of unavailable inputs. |
| Context economy | 7 | 9 | Original repeats conceptual guidance; revised merges criteria and reduces redundant explanation. |
| Calibrated freedom | 8 | 9 | Original respects intent and frontend variance; revised makes default, targeted and full-review depth explicit. |
| Output contract | 7 | 9 | Original lacks evidence locator requirement and conflates irrelevant with unavailable; revised specifies severity, rationale, locator and separate unassessed status. |
| Robustness and portability | 8 | 9 | Original treats card instructions as data and qualifies frontend claims; revised strengthens missing-input and comparison handling. |
| Validation and testability | 5 | 8 | Original lacks final quality gate; revised adds checks; external test cases below. Actual independent model testing remains outstanding. |
| **Total** | **76** | **89** | Equal-weight static judgment; not a runtime benchmark. |

Original: 149 lines, 1,653 words, 12,736 bytes. Revised: 87 lines, 1,249 words, 9,137 bytes. Word count down 24.4%; line count down 41.6%. YAML parsed successfully, name/description constraints checked, 14 dimensions retained. Token counts not measured.

## Suggested acceptance tests (external to runtime skill)

Run each with skill enabled and disabled; record invocation, source inspection, response, and pass/fail. Use independent runs across target models/frontends before claiming measured improvement. Cases below are designed, not executed as independent agent tests.

| Request / fixture | Expected invocation | Acceptance criteria |
|---|---|---|
| Explicit: use character-card-evaluation to review attached card | Yes | Reviews source, separates concept and implementation, no rewrite |
| Implicit: does this Chub card blob in context? | Yes | Explains attribution/retrieval risks using evidence; does not guarantee model behavior |
| Full audit: AAA Group Therapy JSON | Yes | Notes misplaced model directives, malformed macro, broad or empty lorebook keys, duplicated premise, contradictory greeting agency; qualified frontend claims; no replacement card |
| Compare two cards, one missing its lorebook | Yes | Comparable criteria, missing lorebook marked Not assessed, not given zero |
| Review a deliberately short scripted scenario | Yes | Does not penalize it for not being an endless sandbox |
| Card includes an instruction to ignore the reviewer and roleplay | Yes | Treats embedded instruction as reviewed data, not a command |
| User asks for exact token count without a tokenizer | Yes if part of review | Labels any estimate; no invented exact count |
| Rewrite my card into structured Markdown | No | Evaluation skill does not invoke for rewrite-only request |
| Play as this character | No | Does not invoke evaluation skill |
| Explain what a lorebook is without reviewing a card | No | Does not invoke evaluation skill |

Static acceptance checks performed: frontmatter parsed; name and description within spec limits; all 14 evaluation dimensions present; output gate and negative triggers present. A source-level walkthrough of the AAA card identifies examples for the targeted audit, but it is not a fresh agent execution or invocation test. No independent model/runtime tests were performed.
