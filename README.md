<!-- readme-schema: R1-web-app v1 + event-overlay -->
# Matinee Captions

A museum-game caption panel that tells visitors which object they picked up and where.

## Demo

Open the local demo and press **Next event**. The first three events show the Blue shell, Amber coin and Green glass captions in the Tide Room. The fourth shows how the app handles an unavailable caption. The museum events are synthetic data encoded with the Stellar SDK.

The project-owned [Stellar Testnet contract](https://lab.stellar.org/r/testnet/contract/CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB) emitted all three pickups in one [verified transaction](https://stellar.expert/explorer/testnet/tx/a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411). The app decoder read both layouts from that receipt. [Proof and replay details](docs/gates/submission-draft.md)

[Public source repository](https://github.com/vicarious-stack/stellar-matinee-captions).

## What it does

A player who cannot rely on the pickup sound can read the object and room in a caption. The application decodes the item and location from Stellar event data. Each event layout declares where those two fields live. The caption keeps the same format when an event moves the fields between its topics and value.

## Quickstart

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173 and activate **Next event**.

## Built at Stellar Hacks: Full Orbit

Built for Full Orbit's open prize pool during the submission period. The owner defined the project, and Codex assisted with design, implementation and verification.

## How it works

A declared layout selects fields from Stellar ScVal topics or the value map. A strict decoder returns the safe item and room strings or an unavailable result. The player sees each update in a visible status region.

## Tech stack

Stellar JavaScript SDK 17.4.0, strict TypeScript, Vite and the native browser DOM.

## Run locally

Use Node 22.12 or later and npm. No environment variables are needed.

```sh
npm ci
npm run check
npm run build
```

## How to run

Install with `npm ci` and start the demo with `npm run dev`. No environment variables are needed. Windows PowerShell users can use `npm.cmd` if their script settings block the npm shim.

## License

Source licensing remains undecided.
