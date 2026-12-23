# Stellar Hacks Full Orbit — Matinee Captions runsheet

- **Repository** `vicarious-stack/stellar-matinee-captions`, private, supplied by the owner.
- **Event** Full Orbit, one open prize pool. Deadline 2026-12-29 20:00 UTC.
- **Goal** Preserve Matinee Captions' museum-game accessibility concept. A Deaf visitor sees which object their avatar found and where, based on declared Stellar event-field locations.
- **Tollgate** [2026-12-23-tollgate.md](../tollgate/2026-12-23-tollgate.md).
- **Handoff** [Established concept](../idea-forge/2026-12-23-matinee-captions-established-concept.md), [historical stop report](../history/STOP-REPORT.md), [repository audit](../history/AUDIT.md).

## Decisions

- **2026-12-23, recovery of the authority record.** The first corrective architect asked what authorized the worker to inspect the project records. The prior lead answered that the hub delegated the already-approved P04 Step 1 goal under the owner-approved private fallback and committed campaign contract. Source is the historical stop report's attribution to the contemporaneous campaign contract and dispatch receipt (receipt SHA-256 `e23cacce127e76ce18724caf6b4d8fd431a2284be4c93e6ebb0b51099eeda25c`). This is a dated recovery note sourced to the available report. The original contract, receipt, runsheet and audited plan were unavailable to check directly.
- **2026-12-23, established project.** The guide's optional-ideation exception applies to the existing Matinee project. The historical Step 0 claim remains unverified. Preserve the known concept and do not substitute another idea.
- **2026-12-23, current authority.** The user's resume instruction authorizes repository work on the named private project. Current authorization covers inspection, documentation and implementation following an approved design and reviewed plan. The historical private fallback cannot confer upload, deploy, repo-public, signing or form consent in this run.

## Architecture handoff

Recover the prior approved design/spec, reviewed plan, manifest and approval records if possible. If the approved design is unavailable, the owner needs to approve a reconstructed design before planning. The handoff below describes the preserved scope for that review.

A small app presents three prepared museum-game pickups as player-facing captions. Each event carries base64 Stellar ScVal XDR topics and a value. Each declared layout names the two fields needed for a caption. An event whose declaration or required values cannot be validated produces an explanatory unavailable state and no caption. The demo shows blue shell, amber coin and green glass in the Tide Room across an original layout and one changed layout. Captions are usable with sound off. Sample events are disclosed. Use the event's SDK and Node baseline. This preserves the stop report's recorded goal and examples while leaving the original six task bodies to recovered evidence or an approved replan.

The fresh design review can compare a small declarative layout decoder, fixed callbacks for each demo event version, and an automatic location guesser. The declaration-driven approach best matches the preserved concept and can reject cases it cannot decode. The other approaches are review alternatives, with no changes to the stopped project inferred from them. For the private local milestone, validate real SDK decoding, valid and invalid fixtures, browser keyboard behavior, the caption announcement path and app build/start/tests. A testnet deployment and public release are separate gates.

## Verification and exact next action

- **0a DONE** by verified resource reuse.
- **0 historical PASS unverified.** The live kit permits the established idea to proceed without re-running ideation. The recovered concept and technical feasibility check are available.
- **1 PARTIAL / BLOCKED.** The exact bundle at SHA-256 `3d44e0da47a7071a23cbc9199734970217a3f3f60381d93fab106d4c76f0bc8c` and the accepted brief commit are unavailable. The report names six tasks but provides no task bodies or plan fields. There is no reconstructed design or plan approval.
- **2 / 3 pending.** **2.5** omitted because the event rules make video optional.
- **Next action:** import the matching Step 1 bundle if supplied, preserving Git history, then verify the approval and manifest/plan and append the authority decision to the actual committed runsheet. Run independent conformance before Step 2. If the bundle cannot be supplied, start a fresh Step 1 using the recovered concept, explicitly approve its design and written spec, and review the new plan before dispatch. In Codex a fresh architect uses `gpt-6.3-astra · high`; the current session reports `gpt-6.2-sol · high` and would require the owner's go before taking that seat. A one-task documentary architecture fix uses the one-task row after the original evidence is available.

## 2026-12-23 · Reopened architect session and design proposal

The owner confirmed that Dot's bundle is unavailable and authorized reopening Step 1 in this session while preserving the original concept. This session reports `gpt-6.2-sol · high`. The fresh architect seat's default is `gpt-6.3-astra · high`; the owner's explicit go covers this session's setting. The prior design artifacts remain unavailable. The reopened-session approval precedes separate approval of this proposal.

### Approaches considered

1. **Recommended · declarative decoding.** A small static TypeScript web app uses the Stellar SDK to decode event topics and values. Two local, reviewable declarations map the location of the item and room in each layout. Adding a new known layout changes its declaration and fixtures.
2. **Fixed handlers per layout.** Each version has separate parsing logic. This would complete the sample, but it makes a move between topics and values an implementation change.
3. **Automatic location inference.** This could read unknown layouts, but guessing can put the wrong item or room in a player's caption. It falls outside the concept.

### Proposed design for owner approval

- **Product.** A silent-capable museum-game caption panel with three sample pickups in order: Blue shell, Amber coin and Green glass, each in the Tide Room. A keyboard-operable step control advances the event. The caption stays visible, with item and room together. The result is exposed through a polite live region.
- **Input.** Each prepared fixture contains a layout identifier, Stellar ScVal XDR topics and a payload value. The fixture data is explicitly described as synthetic. The two layout declarations are part of the app. Layout A reads the item from a topic and the room from a value map. Layout B reads the item from the value map and the room from a topic. The caption output is independent of this movement.
- **Boundaries and errors.** The decoder returns two validated text fields or a typed failure. Missing and malformed XDR, unknown layouts and unsupported field types show an unavailable message without a pickup caption. Rendering inserts decoded data as text. It never infers a location or clips intent from another event.
- **Acceptance.** Use `@stellar/stellar-sdk@17.4.0` with the event's Node baseline, strict TypeScript and a small static build. Test both layouts, the three expected captions, malformed inputs and unknown layouts. Verify local start/build and keyboard activation in a browser. Inspect live-region announcements and disclose limits of assistive-technology verification.
- **Scope.** No audio transcription, asset transfers, accounts, wallet requirement, general-purpose game, live player tracking, layout guessing or public publish in the private local milestone. Any later Testnet deployment or public submission has a separate approval and must supply its own real evidence.
- **Subsystems.** Keep canonically separable decoder/fixture and interface responsibilities. The initial app is a small single deliverable, so one reviewed plan with staged gates is sufficient unless the written spec identifies a genuinely independent subsystem.

### Current gate

The owner has authorized reopening Step 1. **Next:** get explicit approval of the proposed design, write and commit the approved design spec, get that written spec reviewed, and only then enter executor-ready planning.

## 2026-12-23 · Delegated design decision and written-spec check

The owner delegated the design choice in response to the proposed design. The architect selected explicit layout declarations with the preserved scenario, recorded the written spec, and used the delegated review path. The independent reviewer found one blocking input-contract ambiguity. The corrected spec now states that each topic and the value are separately base64-encoded ScVals, as in Stellar RPC event responses. Re-review follows before plan authoring.

## 2026-12-23 · Reconstructed architecture approved

The corrected written spec passed independent review. The plan review verified all four task boundaries and the README gate, and required the clean-install Chromium keyboard checks now present in the plan. The manifest projected exactly from the reviewed tasks and validated. This supersedes the earlier paused architecture status. Step 2 can dispatch `matinee:1` from the committed plan.

## 2026-12-23 · Private build green

All four manifest tasks landed on `main`. Clean npm install, strict type-check, six tests, Vite production build, README schema and real headless Chromium keyboard/status-region verification passed. The app uses synthetic event fixtures. The project is ready for private local use. Testnet project evidence and contest filing remain separate closing gates.
