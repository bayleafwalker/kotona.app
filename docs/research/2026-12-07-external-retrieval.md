# External retrieval baseline: search visibility

Date: 2026-12-07 UTC

Provider: OpenAI web search tool, search results only (not a synthesized
answer).

Instrument: [frozen question corpus](../external-retrieval-questions.json),
version 1. Each query was submitted exactly as written, individually, without a
site filter, supplied source paths, retries, or a site-specific prior. The
result order is the order delivered by the tool, including news or PDF results;
it is not a claim about any particular underlying search engine's native
ranking. One preliminary submission of the first question was used to check the
tool's output format and is outside this recorded run.

## Observations

All 18 queries returned results. The table records the number of returned links,
first returned link, first link on either declared Kotona hostname, and first
URL whose path matches the frozen acceptable set. A result is a linked search
result, not an answer citation. A missing match means not returned in this
bounded result set, not absence from an index.

| Question                             | Links | First returned                                                                                                                       | First Kotona link (position)                                                                                                            | First acceptable link (position)                                                                                                        |
| ------------------------------------ | ----: | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `exact-project-folder-authority`     |    18 | [Result 1](https://kotona.app/notes/a-project-folder-is-a-view-not-an-authority/)                                                    | 1: [/notes/a-project-folder-is-a-view-not-an-authority/](https://kotona.app/notes/a-project-folder-is-a-view-not-an-authority/)         | 1: [/notes/a-project-folder-is-a-view-not-an-authority/](https://kotona.app/notes/a-project-folder-is-a-view-not-an-authority/)         |
| `exact-explore-prompt`               |    18 | [Result 1](https://kotona.app/notes/why-i-publish-explore-prompts/)                                                                  | 1: [/notes/why-i-publish-explore-prompts/](https://kotona.app/notes/why-i-publish-explore-prompts/)                                     | 1: [/notes/why-i-publish-explore-prompts/](https://kotona.app/notes/why-i-publish-explore-prompts/)                                     |
| `exact-vuoro`                        |    18 | [Result 1](https://ised-isde.canada.ca/cipo/trademark-search/pdf/2365863?lang=eng#page=1)                                            | —                                                                                                                                       | Not returned                                                                                                                            |
| `paraphrase-workspace-ownership`     |    14 | [Result 1](https://learn.microsoft.com/en-us/azure/devops/repos/tfvc/create-work-workspaces?view=azure-devops&viewFallbackFrom=vsts) | —                                                                                                                                       | Not returned                                                                                                                            |
| `paraphrase-post-hoc-prompt`         |    15 | [Result 1](https://www.tomsguide.com/ai/claude/stop-using-claude-to-write-emails-try-these-7-everyday-prompts-instead)               | 4: [/notes/why-i-publish-explore-prompts/](https://kotona.app/notes/why-i-publish-explore-prompts/)                                     | 4: [/notes/why-i-publish-explore-prompts/](https://kotona.app/notes/why-i-publish-explore-prompts/)                                     |
| `paraphrase-separately-owned-tools`  |    17 | [Result 1](https://kotona.app/projects/vuoro/)                                                                                       | 1: [/projects/vuoro/](https://kotona.app/projects/vuoro/)                                                                               | 1: [/projects/vuoro/](https://kotona.app/projects/vuoro/)                                                                               |
| `vague-agent-handover`               |    20 | [Result 1](https://corkcli.com/blog/hand-off-work-between-ai-coding-agents)                                                          | —                                                                                                                                       | Not returned                                                                                                                            |
| `vague-context-reduction-evaluation` |    20 | [Result 1](https://www.techradar.com/pro/keeping-control-as-ai-agents-gain-autonomy)                                                 | —                                                                                                                                       | Not returned                                                                                                                            |
| `vague-planning-binding`             |    17 | [Result 1](https://skills.ailine.cloud/skills/planning-and-task-breakdown)                                                           | —                                                                                                                                       | Not returned                                                                                                                            |
| `vague-deployment-boundary`          |    15 | [Result 1](https://www.techradar.com/pro/keeping-control-as-ai-agents-gain-autonomy)                                                 | —                                                                                                                                       | Not returned                                                                                                                            |
| `authority-superseded-note`          |    11 | [Result 1](https://www.kotona.app/notes/the-missing-layer-is-binding-not-intelligence/)                                              | 1: [/notes/the-missing-layer-is-binding-not-intelligence/](https://www.kotona.app/notes/the-missing-layer-is-binding-not-intelligence/) | 1: [/notes/the-missing-layer-is-binding-not-intelligence/](https://www.kotona.app/notes/the-missing-layer-is-binding-not-intelligence/) |
| `authority-current-cluster-state`    |    19 | [Result 1](https://kotona.app/map/)                                                                                                  | 1: [/map/](https://kotona.app/map/)                                                                                                     | 2: [/projects/gitops-cluster/](https://kotona.app/projects/gitops-cluster/)                                                             |
| `authority-historical-incident`      |    18 | [Result 1](https://kotona.app/notes/a-gitops-rollback-needs-time-to-reach-git/)                                                      | 1: [/notes/a-gitops-rollback-needs-time-to-reach-git/](https://kotona.app/notes/a-gitops-rollback-needs-time-to-reach-git/)             | 1: [/notes/a-gitops-rollback-needs-time-to-reach-git/](https://kotona.app/notes/a-gitops-rollback-needs-time-to-reach-git/)             |
| `control-what-is-gitops`             |    33 | [Result 1](https://aws.amazon.com/what-is/gitops/)                                                                                   | —                                                                                                                                       | Control                                                                                                                                 |
| `control-reference-monitor`          |    25 | [Result 1](https://csrc.nist.gov/glossary/term/reference_monitor)                                                                    | —                                                                                                                                       | Control                                                                                                                                 |
| `control-kubernetes-upgrades`        |    21 | [Result 1](https://kubernetes.io/docs/tasks/administer-cluster/cluster-upgrade/)                                                     | —                                                                                                                                       | Control                                                                                                                                 |
| `project-box-current`                |    18 | [Result 1](https://kotona.app/projects/contract-first-box/)                                                                          | 1: [/projects/contract-first-box/](https://kotona.app/projects/contract-first-box/)                                                     | 1: [/projects/contract-first-box/](https://kotona.app/projects/contract-first-box/)                                                     |
| `project-household-current`          |    18 | [Result 1](https://kotona.app/projects/household-operating-platform/)                                                                | 1: [/projects/household-operating-platform/](https://kotona.app/projects/household-operating-platform/)                                 | 1: [/projects/household-operating-platform/](https://kotona.app/projects/household-operating-platform/)                                 |

For the three negative controls, no Kotona URL was returned and the first links
were AWS, NIST, and Kubernetes documentation respectively. For the 15 positive
questions, 9 returned an acceptable URL and 7 returned it first.

| Category                        | Acceptable URL returned |
| ------------------------------- | ----------------------: |
| Exact distinctive concept       |                     2/3 |
| Paraphrased distinctive concept |                     2/3 |
| Vague domain intent             |                     0/4 |
| Current versus historical       |                     3/3 |
| Project current state           |                     2/2 |

Lifecycle and answer fidelity are **not assessed** in this search-only run. In
particular the first result for the superseded-note question was the older `www`
URL, not the successor. That is a reason to test synthesized answers against the
frozen lifecycle expectation, not evidence that a client misused the note.
Likewise, a returned project URL cannot show that an answer preserved its
bounded verification date or limitations.

## Interpretation

The distinctive concepts with explicit context are discoverable, and some
paraphrased queries retrieve the intended documents even without a site name.
The unqualified product name did not find the project in this run. None of the
four vague domain-intent queries returned the site. The negative controls did
not displace established sources.

Do not infer readership, model training, or improved downstream decisions from
these results. The next evidence step is an independent answer-generation run
using the same frozen questions and lifecycle criteria. Do not add a discovery
protocol merely to improve these scores.

## Repetition

Repeat with the same provider and exact questions; record its delivered order
and date. Provider selection, result limits and indexing change over time.
Preserve search-only and answer-generation runs as distinct instruments.
