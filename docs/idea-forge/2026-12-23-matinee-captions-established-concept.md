# Matinee Captions — established concept handoff

This recovery note records the concept supported by the stopped project's README and stop report. It does not recreate Dot's missing accepted brief or attest to its gate evidence. The live guide allows optional ideation to be skipped when the project idea is already established.

## Problem

Deaf museum-game visitors can miss information conveyed by the pickup cue, including the identity of the object and which room their avatar found it in.

## Solution

Convert the item and room in a Stellar contract event into a short caption using the event-field locations declared for that layout.

## Must-have demo features

- Decode real Stellar ScVal XDR from clearly labeled synthetic game events.
- Apply each event layout's declared item and room locations, including an example where fields move between topics and the value.
- Show the pickup information as a readable caption and surface an unsupported or malformed event without inventing any text.

## Target track

Stellar Hacks Full Orbit's single open prize pool. The concept applies Stellar contract events to museum-game accessibility.

## Judging criteria

Working product 30, Innovation 25, Market fit 25, Code quality 20. [Official rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Differentiation to verify

A generic RPC/XDR inspector shows event fields. Matinee's proposed player-facing workflow turns a declared item and room into a caption even when a new layout moves the fields. This is the preserved concept, with no claim that Dot's comparative evidence has been recovered.

## Demo money shot

Play the blue-shell, amber-coin and green-glass pickup examples. Each caption names the appropriate item and the Tide Room across both layouts.

## Out of scope

Audio transcription, wallets, payments, a complete game, and inference when an event layout has not been declared.

## Feasibility notes

Public Stellar RPC `getEvents` supports base64 XDR topics and values. The event lists JavaScript SDK 17.4.0 on Node ≥22.12.0. A current offline synthetic check reproduced the three item/room pairs with two field layouts and rejected a missing declared topic. The original six tasks and layout declarations are missing. [Stellar RPC getEvents](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getEvents) · [Event resources](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/resources)
