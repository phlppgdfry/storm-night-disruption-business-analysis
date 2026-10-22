# Evidence — typical IT business analyst responsibilities, mapped to files

*Fictional organisation. "Shown" = demonstrated in this repository. "Not claimed" = what this case does not prove.*

| Responsibility | Evidence | Where to look in 30 seconds | Shown / not claimed |
|---|---|---|---|
| **Analyse business needs, challenges and opportunities** | Incident reconstruction, three requested solutions reframed, five whys, problem statement, options, business case as a range | [problem statement](docs/01-the-night/problem-statement.md) · [business case](docs/06-simulation/business-case.md) | Shown: reasoning and the format a sponsor gets. Not claimed: real figures or a real sponsor decision |
| **Bridge business and IT; manage stakeholders** | Stakeholder map, 18 traced voices, contradictions kept, three conflicts resolved with owners | [stakeholders](docs/02-discovery/stakeholders.md) · [conflicts](docs/05-rules/conflicts.md) | Not claimed: real stakeholder sessions |
| **Facilitate workshops (event storming)** | Facilitation plan, board, hotspots with votes and owners; a policy workshop with the simulation in the room | [event storming](docs/03-workshops/event-storming.md) · [policy workshop](docs/03-workshops/policy-workshop.md) | Shown: preparation, technique, outputs. **Not claimed: facilitating event storming with a real group** |
| **Flows and models (BPMN, UML)** | BPMN 2.0 AS-IS/TO-BE as valid `.bpmn` with pains and goals on the steps; UML sequence with error paths, state machine, data model | [AS-IS](docs/04-process/as-is.md) · [UML](docs/04-process/uml.md) | Visio / Visual Paradigm not used; the BPMN opens in any BPMN 2.0 tool |
| **User stories and acceptance criteria** | 17 stories with criteria; allocation behaviour as 23 executable Given/When/Then examples in CI | [stories](docs/07-backlog/epics-and-stories.md) · [feature file](docs/05-rules/features/allocation.feature) | Not claimed: that an analyst writes production code |
| **Support the PO in prioritising the backlog** | Story map, WSJF, three places the PO overruled the ranking, release slicing, DoR/DoD | [prioritisation](docs/07-backlog/prioritisation.md) | **Not claimed: years in a professional Scrum team** |
| **Designs and mock-ups (Figma-level)** | Five screens in Figma (colour tokens, reusable components) with design decisions and four validation rounds; the same screens as a clickable prototype on the real rules and data | [design](docs/08-design/recovery-board.md) · [Figma](https://www.figma.com/design/yIkhJZeEEmHT9Eaxd2Amzc) · [board](https://phlppgdfry.github.io/storm-night-disruption-business-analysis/war-room/?tab=board) | Not claimed: usability tests with real users |
| **Decision support with data** | Simulation of 200 nights; four policies compared on agreed measures; uncertainty and tornado | [results](docs/06-simulation/results.md) · [model](docs/06-simulation/model.md) | Shown: modelling for a decision. Not claimed: a validated production forecast |
| **Business acceptance testing** | BAT as a storm drill: entry/exit criteria, 8 cases, log, triage, conditional sign-off, re-test | [storm drill](docs/09-acceptance/storm-drill.md) | Not claimed: real defects |
| **Production readiness, understood by all stakeholders** | Pre-mortem, shadow mode, go/no-go with owners and evidence, rollback, hypercare thresholds, communication plan, KB article | [pre-mortem](docs/10-go-live/premortem.md) · [readiness](docs/10-go-live/readiness.md) | Not claimed: running this go-live |
| **Measure value after release** | Benefits review: KPI sources, moments, what to check first if numbers disappoint | [benefits review](docs/11-measure/benefits-review.md) | — |
| **Traceability and quality** | Voice → pain → goal → KPI → rule → story → example/BAT → screen, enforced in CI; documents tested against the model | [traceability](docs/traceability.md) · [`check-trace.mjs`](scripts/check-trace.mjs) | — |
| **Logistics domain (RoRo, terminal)** | Lane metres, plugs, ADR, deck, cut-off, customs pre-lodgement, hold at origin; glossary | [context](docs/02-discovery/context.md) | Shown: domain understanding from public knowledge. Not claimed: work experience at a shipping company |
| **Excel / office tools** | Workbook with assumptions, simulation medians, business case with live formulas, policies, tornado | [`data/storm-night-business-case.xlsx`](data/storm-night-business-case.xlsx) | — |

## Execution and vessel-swap drill

[Approval vs commit, partial failure, retry, required customer contact and financial decision](docs/10-go-live/execution-and-recovery.md). Try these controls in the recovery board; browser execution is a separate functional reference from the published 200-night simulation.

P1/P2 verification (2026-10-22): dependency-aware atomic execution, deterministic displacement order and 200 paired nights per execution-reliability scenario. See [execution contract](docs/10-go-live/execution-and-recovery.md) and [generated reliability results](docs/06-simulation/results.md#execution-reliability-stress-paired-200-nights).
