<!-- readme-schema: R1-web-app v1 + event-overlay -->
# Matinee Captions

A museum-game caption panel that tells visitors which object they picked up and where.

It is for people who build museum or exhibit games on Stellar and need visitors who cannot rely on the pickup sound to read what happened.

## Demo

[Watch the demo video](https://github.com/vicarious-stack/stellar-matinee-captions/releases/tag/demo-walkthrough) (2:00, captioned MP4).

Start the local demo and press **Next event**. The first three events show the Blue shell, Amber coin and Green glass captions in the Tide Room. The fourth shows how the app handles an unavailable caption.

The project-owned [Stellar Testnet contract](https://lab.stellar.org/r/testnet/contract/CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB) emitted all three pickups in one [transaction](https://stellar.expert/explorer/testnet/tx/a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411).

## What it does

The application decodes the item and room from Stellar event data. Each event layout declares where those two fields live, so the caption reads the same when a contract moves a field between its topics and its value. An event that does not match its declared layout shows "Caption unavailable" and never leaves the previous caption on screen.

## How to run

Use Node 22.12 or later. No environment variables are needed.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173 and activate **Next event**. Windows PowerShell users can use `npm.cmd` if their script settings block the npm shim.

## Verify the Testnet proof

```sh
npm run verify:testnet
```

This needs no wallet. It checks the creation and pickup transactions on Horizon, confirms that the recorded events match the hash in the on-chain result, decodes them with the app's own decoder, and confirms the deployed Wasm. The record is [`docs/gates/testnet-proof.json`](docs/gates/testnet-proof.json). A Testnet reset would remove the on-chain data.

## What is synthetic or unfinished

- The browser demo uses synthetic museum events encoded with the Stellar SDK. It does not connect to the network or follow a live game.
- The Testnet contract emits a fixed sequence of three pickups. It is a proof fixture, not a game.
- There is no live event subscription, and no way to load your own layouts from the interface.
- Keyboard use and the live-region markup are tested in Chromium. Screen-reader speech has not been tested, and no user study was run.

## How it works

A declared layout selects fields from Stellar ScVal topics or the value map ([`src/decoder.ts`](src/decoder.ts)). A strict decoder returns the item and room strings or an unavailable result. The player shows each update in a status region that screen readers can announce. The contract is in [`contracts/testnet-proof`](contracts/testnet-proof/src/lib.rs).

## Development

```sh
npm ci
npm run check
npm run build
npm run test:browser
```

`test:browser` runs after `build` and uses Playwright's Chromium (`npx playwright install chromium`) or an installed Chrome.

Stack: strict TypeScript, Stellar JavaScript SDK 17.4.0, Vite and the native browser DOM.

## Built at Stellar Hacks: Full Orbit

Built for Full Orbit's open prize pool during the submission period. The owner defined the project, and AI assistants (Codex and Claude) helped with design, implementation and verification. [Earlier work records](docs/history/) are kept for history and do not describe the current state.

## License

[MIT](LICENSE)
