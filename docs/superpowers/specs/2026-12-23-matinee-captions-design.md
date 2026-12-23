# Matinee Captions design

## Goal and authority

A Deaf visitor playing a museum game can read which object their avatar picked up and the room where it happened. Matinee decodes declared Stellar event fields into that caption. The owner reopened Step 1, preserved the concept, and delegated the design decision after reviewing the proposal summary. The original approval and six-task plan were unavailable. This is a new decision on the surviving scope.

Event: Stellar Hacks Full Orbit, one open pool, deadline 2026-12-29 20:00 UTC. The private milestone runs locally. Stellar JS SDK 17.4.0, Node 24.19.0 verified against the event baseline of Node ≥22.12.0, TypeScript 5.9.3 strict ESM, Vite 7.3.0, native DOM and the Node test runner.

## Design decisions

| Question | Decision | Source |
| --- | --- | --- |
| What authorizes the work? | Current owner direction reopens Step 1 in this session and delegates the design choice. The original authority question is preserved as a dated historical note. | Current conversation and the [runsheet](../../guide/2026-12-23-stellar-hacks-full-orbit-runsheet.md) |
| How are layout changes handled? | Use explicit declarations. Fixed handlers duplicate parsing and automatic location inference can show a wrong caption. | Owner-approved concept scope, [stop report](../../history/STOP-REPORT.md), and the SDK probe |
| What does this build demonstrate? | Three synthetic pickup events run locally in a prepared sequence, across two declared layouts. | Stop report and recovered concept |
| What is required for contest filing? | The event requires public source and genuine on-chain proof. Testnet writes and outward actions remain separately gated. | [Official rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules) and private resume scope |

## Components and data flow

1. **Decoder.** Given a layout identifier, `topics: readonly string[]` and `value: string`, select a declaration. Each topic is one independently base64-encoded ScVal XDR. The value is one independently base64-encoded ScVal XDR. A declaration uses either a zero-based topic position or a named field of the value map. Validate the ScVal types before converting values. Accept valid, nonempty symbol and string text. Read the selected fields explicitly and reject duplicate applicable map keys. Return the item and room together, or a typed reason with no caption.
2. **Prepared sample.** Three events carry Stellar SDK-encoded fields. Layout A reads item from topic 1 and room from value field `room`. Layout B reads item from value field `item` and room from topic 2. Sequence: Blue shell in the Tide Room using A, Amber coin in the Tide Room using B, and Green glass in the Tide Room returning to A. A fourth deliberately invalid sample demonstrates the unavailable state. All samples are disclosed as synthetic.
3. **Caption panel.** The visitor activates a native button to advance a sample and reads its caption in a status region. The fourth sample presents an unavailable message without retaining the preceding caption. A reset returns to the starting state. The sequence counter identifies where the visitor is. The panel uses semantic markup, a visible focus indicator and responsive text. Update the live region without moving focus. Treat decoded content as text.

Data flows from the fixture and its declaration through validation into the visitor caption. No remote read, persistent store, sign-in, wallet or sound is needed for this local build.

## Error behavior and limits

An unknown layout, absent topic, malformed base64/XDR, missing map field, duplicate matching map field, unsupported ScVal or blank text yields an explicit error result. Render a general unavailable message to the visitor. Reject malformed text instead of silently substituting a label. No audio transcription, translation, layout inference, complete game, account tracking or persistence.

## Verification and release

- Test both known layouts with the pinned SDK, successful item and room decode, invalid layout/topic/field/value, and all three printable captions. Confirm a fourth failed sample never reuses an earlier result.
- A clean install must type-check, pass the tests and build. Serve locally and verify the sequence, keyboard focus, native button activation and the status region in Chromium. Record which accessibility properties were inspected and whether a screen reader was used.
- The README must use R1 with the event's `How to run` overlay, describe the sample evidence and identify the limits of the local build. Optional video remains omitted.
- A future on-chain display can consume actual Stellar events through the same decoder. This milestone includes labeled synthetic samples. The submission draft records missing project deployment, public repo and platform consent.
