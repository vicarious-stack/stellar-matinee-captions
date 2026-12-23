> **Historical record, not the current state.** This report describes an earlier attempt that stopped before any code was written. The project now builds, runs and has a Testnet proof; see the [README](../../README.md).

# P04 Matinee Captions | Stop report

## Status
**FAILED (not timed out).** After two allowed corrections, Step 1 did not obtain independent kit conformance: the committed runsheet’s Decisions section omitted an actual worker question, its answer and its source. Step 2 never started.

## Clock and time by step
Clock opened 2026-12-21 20:36:43 UTC. Active work stopped 22:00:28 UTC. Total 2,733 seconds (45m33s) of 10,800; 8,067 seconds unused. Queue pauses 20:37:43–21:15:00 and 21:39:59–21:40:54 are excluded. This stop report is not build time.

| Step | Start UTC | End UTC | Active | Retries |
|---|---|---|---:|---|
| Boot | 20:36:43 | 20:37:43 | 1m00s | None |
| 0: Idea Forge | 21:15:00 | 21:39:59 | 24m59s | One correction and independent re-audit; passed |
| 1: Architecture | 21:40:54 | 22:00:28 | 19m34s | Two corrections and independent re-audits; failed |

## Where the time went
Idea Forge used 24m59s, including 9m11s after the first audit finding at 21:30:48. The corrected pass isolated neutral score inputs and repeated comparison, framing and private SDK verification. Architecture used 19m34s for separate approvals, plan and manifest, initial audit and two actual corrective dispatches and re-audits. Its initial audit returned deviations around 21:52 UTC; the final eight minutes went to correcting and independently checking dispatch and evidence. An offline SDK install took seven seconds and was not a substantial delay. A working local Chromium executable was absent. No browser result was claimed, and this was not the stop reason.

## Exact stop reason and conformance
- Step 0: separate quality approval and independent private conformance PASS after one correction. Accepted main `30c1e558adf5ba66730ea095719595e11298ae3f`; independent report SHA-256 `6148dfdb3414f2642b786e41b1670ae56e727a9c11e1b26e6da019c6013fdb1d`.
- Step 1 original `3923222`: DEVIATIONS. Actual dispatch lacked the required AUTOPILOT wrapper, two kit-source reads were missing from the receipt, and live reports were stale. Independent report SHA-256 `57f296eb4b619708fe40664e0fc3bcc5b12a85fbb348093c9a6600b15dec0379`. Kit: INVOKE_DOTS.md 309–313,399–406; autopilot/SKILL.md 68,77–81; campaign-contract.md 117–130; architect/SKILL.md 194,248–257; guide/SKILL.md 302–318,333–334; tollgate.md 89–110.
- First correction, `1ae86d0`: the campaign-wrapped dispatch, exact source receipts and synchronized status were verified. The new worker header was not a literal §16 header, and the actual authority question needed recording in Decisions. DEVIATIONS report SHA-256 `94722bb56d34f383e171b7f154cfcedaf6d5223d1ebc921e2880e966237a22cc`. Kit: INVOKE_DOTS.md 421–424,443–447,559–565.
- Second correction, `575c85ea100b6bf00f43262f48b9dd43e21d3929`: new literal dispatch, byte-identical approved design/spec/plan and six non-product checks confirmed. **DEVIATIONS remained:** the committed Decisions section omitted the required authority record. Report SHA-256 `bc52db44557787c20e3ab08cb6edcc6090c6d87071286c1f7bbec03383eba168`; audited bundle SHA-256 `3d44e0da47a7071a23cbc9199734970217a3f3f60381d93fab106d4c76f0bc8c`. Kit: INVOKE_DOTS.md §7 lines 443–447; §0g lines 325–332 and §5 lines 399–406 bound repairs. No third correction and no Step 2 release.

Historical evidence only: the first corrective architect asked for the basis of authority before inspecting project records. The lead answered that the hub delegated the already-approved P04 Step 1 goal under the owner-approved private fallback and committed campaign contract. Sources: the contemporaneous campaign contract and the contemporaneous dispatch receipt (SHA-256 `e23cacce127e76ce18724caf6b4d8fd431a2284be4c93e6ebb0b51099eeda25c`). No scope expanded and no owner decision was missing. This report does not change the audited Decisions section. ADAPTER-GAP: local main/bundles instead of remote operations; gpt-6.2-astra/xhigh requested, effective routing not independently verified. The separately assigned §12 episode was read-only, so the hub committed this report per §12 fallback, without resuming the project.

## Done versus left
The concept uses declared Stellar event-field locations to turn synthetic game clues into captions for Deaf museum-game visitors. Actual local Stellar JavaScript SDK 17.4.0 verification decoded blue shell, amber coin and green glass with the same tide room across changed and unchanged layouts. Approved concept, design, written spec and six-task plan; private nonfileable draft; six documentary manifest checks; offline SDK cache and generic loopback tested. None is app behavior. No app, source implementation, app test, app HTTP result, browser/keyboard/assistive result, recording, deployment, public proof or submission exists. All six build tasks remain pending. Full same-event pack reused. No manual gates requested within private scope.

## To finish if separately reopened
`START AT architect` (documentary conformance, from the stopped bundle). Record a new, dated Decisions entry with the actual authority question, private scope answer and contemporaneous source; do not change or backdate prior audits. Fresh independent conformance must pass before Step 2. Then run private preflight and the six-task plan with the pinned SDK/cache and verify app behavior over loopback. Keep authorized browser, keyboard and assistive verification separate. This report is not reopen permission or Step 1 PASS.
