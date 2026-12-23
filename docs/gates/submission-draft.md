# Matinee Captions: Full Orbit submission draft

Paste into DoraHacks. The entrant reviews team details and presses Submit.

| Field | Value |
| --- | --- |
| Project | Matinee Captions |
| One-line summary | Accessible captions for museum-game pickups, decoded from declared Stellar event layouts. |
| Event and track | Stellar Hacks: Full Orbit, open pool |
| Source | https://github.com/vicarious-stack/stellar-matinee-captions |
| Stack | TypeScript, Stellar JavaScript SDK 17.4.0, Soroban, Vite, native browser DOM |
| Run instructions | Node 22.12+. `npm ci` then `npm run dev`, open http://127.0.0.1:5173. Live check: `npm run verify:testnet`. No environment variables needed. |
| Demo video | [Captioned demo video](https://github.com/vicarious-stack/stellar-matinee-captions/releases/tag/demo-walkthrough) |

## Description

A museum-game visitor who misses a pickup sound can read what their avatar collected and where. Matinee Captions reads the item and room from Stellar event data using declared layouts, so the caption stays the same when a contract moves a field between event topics and value. If an event does not match its layout, it says the caption is unavailable instead of showing a stale or guessed one.

The keyboard-operable web demo shows three pickups and the unavailable state. A project-owned Testnet contract emits the same three pickups across both layouts in one transaction, and `npm run verify:testnet` re-checks them with the app's decoder.

Limits: the browser demo uses synthetic events and does not follow a live game. Screen-reader speech has not been tested.

## Links

- Contract: https://lab.stellar.org/r/testnet/contract/CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB
- Creation transaction: https://stellar.expert/explorer/testnet/tx/9fd937de5d4776615e2ba94ea265203b9d68382497d404608093e009db77e26b
- Pickup transaction: https://stellar.expert/explorer/testnet/tx/a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411
