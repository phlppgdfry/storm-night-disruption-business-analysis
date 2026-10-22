# Approval, execution and recovery — functional contract

Proposed design, 2026-10-17. Fictional systems; the browser exercises an in-memory reference and makes no external bookings or calls. The 200-night simulation retains its original idealised commit-success assumption. Additional reliability scenarios now re-run the same 200 nights with booking rejection, timed retries and customer-contact delays; see the generated execution-stress table in results.md and Numbers. The original headline savings remain the idealised baseline.

## Observable contract

Approval permits execution. It does not confirm a unit. Each connected group of source and target sailings commits atomically: if rejected, all its lines remain unconfirmed and queue no confirmation. Independent successful groups remain committed. A swap A→S2 / B→S1 cannot commit one side alone; incoming units on a connected sailing share that transaction. Retry only uncommitted changes; preserve IDs and revisions; do not resend confirmations for already committed lines. A customer with mixed results receives confirmed sailings only for committed units, with an explicit awaiting-confirmation line for the rest.

A vessel swap invokes R-16 against total recovery capacity, before subtracting the confirmations retained by R-11. Displaced units are RECOVERY_REQUIRED and escalated; their previous booking is not silently rewritten. Duty manager reviews the proposed correction, customer service records contact for that specific unit and target sailing, then the duty manager approves execution. A failed correction leaves the old booking for reconciliation and creates no new confirmation. One missing contact blocks its entire connected transaction. Existing queued messages for displaced units are suppressed; revised committed lines get a correction preview. Production must persist this invalidation and use a durable outbox/consumer deduplication.

## Reference implementation and scenarios

- `site/assets/lib/execution.mjs`: commits, per-line execution states, versioned queued message records.
- `tests/execution.test.mjs`: mixed-success sailing batches, idempotent retry, required contact, vessel-swap allocation invariants.
- War room → Recovery board: select TW-27, enable simulated booking rejection, approve; observe failed lines and confirmed other sailings. Disable rejection and retry: only failed lines produce new messages.
- After confirmation: select TW-27, reduce plugs to 1, apply. Select Escalated to inspect R-16. Record customer contact, then approve/retry. Read the revised sailing and correction reason. All contacts and transports here are simulated.

## Developer handover requirements

Production needs planId/version, expected booking/capacity versions, batchId, per-booking revision and idempotency key. Validate capacities and latest statuses inside the same transaction. A timeout is an unknown outcome: query the batch status by idempotency key before retrying; never assume rejection. Persist booking changes and outbox enqueue together. Group customer messages only after those statuses are known. Track delivery separately from commit. Plan/approval/booking/message versions must remain auditable. Rebuilding a plan needs fresh approval for changed lines; confirmed unchanged lines remain fixed.

## Functional acceptance

| Scenario | Expected result |
|---|---|
| One target sailing rejects | its connected source/target group fails; independent commits remain |
| Retry after recovery | unchanged confirmed units retain revision and queue no duplicate message |
| Capacity shrinks | feasible confirmations remain; displaced units replan and escalate |
| Customer not contacted | correction does not commit; old booking remains visible for reconciliation |
| Corrected target changes again | contact must be recorded for the new target |
| Message provider down | booking remains committed; delivery queue reconciled by revision |

## Financial decision

The business-case what-if now states its decision and computes break-even annual event frequency from median saving per event and discounted costs. The low-frequency stress preset demonstrates a negative result. This financial threshold holds other assumptions fixed; it is neither a forecast nor a recommendation to change safety priorities. Operational policy choice still needs the KPI and contract trade-offs in the policy workshop.

## Owner practice

Predict which batch fails, run the scenario, explain why approval is insufficient, then change the failure sailing and diagnose a blocked correction. Record your own explanation and code/document change before claiming independent mastery.

## Deterministic displacement policy (P2)

R-16 protects the earliest confirmed booking first. Ties use original booking receipt then unit ID. The execution reference records confirmedAt on each actual commit, and the board passes it to the planner. Historical entries without confirmedAt fall back to bookedAt then ID; this fallback must be flagged for data remediation in production. Array order never decides which customer loses space. Hard resource compatibility still applies. Displaced lines carry the ranking policy in their reason and require duty-manager review/contact as before. No customer class overrides a previously committed booking by default.

P1 regression: a two-ship swap with rejection on one ship preserves both prior bookings and queues no correction; an unrelated third ship can commit. Retry commits both dependent moves together. Production must validate the whole connected plan and expected capacity revisions under locks; the in-memory model demonstrates atomic outcomes, not cross-system transactions.

## Executed verification — 2026-10-22

52 Node tests passed, including dependent swap failure/retry, permutation-invariant displacement, execution-delay/cost invariants and document claims. Regenerated all results: the original base case is retained and each additional reliability scenario uses 200 paired seeds. Traceability and local links pass. Browser checks passed at 1366 and 390 pixels: rejection, retry, plug reduction, correction contact/commit and the new reliability table. Numbers passes axe WCAG A/AA checks at both widths; horizontally scrollable results have named keyboard-focusable regions. These are automated fictional-case checks, not operational acceptance or production proof.
