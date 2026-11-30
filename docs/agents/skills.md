# Matt Pocock skill routing

Use the `mattpocock-skills@mattpocock` plugin. Match the task to a skill by its
name in the skill catalog and read its `SKILL.md` before applying it. If the
plugin is unavailable, follow [repository instructions](../../AGENTS.md#skill-usage).

| Task | Skill and how to use it here |
| --- | --- |
| Hard bug, intermittent failure or performance regression | `diagnosing-bugs` for a reproducible feedback loop and a targeted regression check. Keep `ub-mode` for the fix and use the [fast development loop](../TESTING.md#fast-development-loop). |
| Test-first feature or fix | `tdd` for one behavior at a time through the existing interfaces and test harness. Use the [repository test gates](../TESTING.md). |
| Module interface or refactor | `codebase-design` for choosing a seam and evaluating module boundaries. Use `ub-mode` when implementing the change. |
| Domain rule, terminology or ADR | `domain-modeling` with the [domain docs](domain.md). |
| Review of a branch, PR or working-tree diff | `code-review` for separate standards and spec checks. Use the owning roadmap or agreed scope as the spec, and follow the session's rules for delegation. |
| Targeted external research | `research` when the user wants findings captured in the repository. Use primary sources and put the result where the [documentation map](../README.md) routes the topic. |
| Agent instructions | `writing-for-agents` for edits to `AGENTS.md` or its supporting instructions. |

Use other skills from the plugin when their declared triggers apply. Respect
`disable-model-invocation`. When explicitly invoked, `grill-with-docs` uses the
[domain docs](domain.md). `to-spec`, `to-tickets`, `triage`, `wayfinder`,
`implement` and `implement-spec` use the [issue tracker](issue-tracker.md) and
[triage vocabulary](triage-labels.md) where applicable.

Follow the repository's existing UI skills for design and review. Follow the
session's authorization for Git changes, dependencies, delegation and publication.
