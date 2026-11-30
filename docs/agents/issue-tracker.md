# Issue tracker

Work is tracked in repository Markdown. The [development checkpoint](../../DEVELOPMENT_PLAN.md)
owns priority and release gates. Its [task map](../../DEVELOPMENT_PLAN.md#task-map)
points to the roadmap that owns each task's status, prerequisites and exit criteria.
Use an existing task ID when the work already has one.

For a requested spec or ticket breakdown, use the local Markdown flow. If separate
files are needed, put the spec in `.scratch/<task-id-or-slug>/SPEC.md` and each
ticket in its own Markdown file under `.scratch/<task-id-or-slug>/tickets/`.
Link to the owning task or spec, name blockers by relative link, and record the
[local triage state](triage-labels.md). These files are working material. Record
accepted scope, sequencing and completion in the checkpoint and owning roadmap
according to the [repository handoff rules](../../AGENTS.md#validate-and-maintain).

Use GitHub Issues, labels or PR comments for these workflows when the user
explicitly authorizes that work. GitHub PRs are checked for implementation overlap
under the [branch freshness rules](../../AGENTS.md#branch-freshness-and-overlapping-work).
