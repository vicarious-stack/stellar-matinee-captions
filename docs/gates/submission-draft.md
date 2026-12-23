# Matinee Captions — Full Orbit submission draft

| Field | Draft value |
| --- | --- |
| Project | Matinee Captions |
| One-line summary | Declared Stellar event layouts drive accessible captions for museum-game pickups. |
| Description | Visitors can read the object their avatar picked up and the room where it happened. The demonstrator decodes base64 ScVal fields from two declared layouts and displays the result in a keyboard-operable caption panel. The local demo uses synthetic game events. The Matinee Testnet contract emits all three pickups for receipt verification. |
| Event and track | Stellar Hacks Full Orbit, open pool |
| Stack | Stellar JavaScript SDK 17.4.0, strict TypeScript, Vite, Node and native browser DOM |
| Team and contribution | Project owner, with AI-assisted architecture and implementation. The authorized entrant confirms their platform team details at filing. |
| Run instructions | Install with `npm ci`, start the local demo with `npm run dev` and open http://127.0.0.1:5173. No environment variables are needed. |
| Demo video | Optional under event rules. Omitted for this project. |

Public source repository [Matinee Captions](https://github.com/vicarious-stack/stellar-matinee-captions).

### Project-owned Stellar Testnet evidence

- Contract [`CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB`](https://lab.stellar.org/r/testnet/contract/CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB).
- Successful creation [`9fd937de5d4776615e2ba94ea265203b9d68382497d404608093e009db77e26b`](https://stellar.expert/explorer/testnet/tx/9fd937de5d4776615e2ba94ea265203b9d68382497d404608093e009db77e26b) at ledger 6402497.
- The project burner signed the creation transaction. RPC confirmed the contract's Wasm matched the reviewed build.
- Successful pickup invocation [`a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411`](https://stellar.expert/explorer/testnet/tx/a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411) at ledger 6402512. The app decoder verified Blue shell, Amber coin and Green glass in Tide Room across both declared layouts. The [verification record](testnet-proof.json) retains the receipts and raw event XDR.

### DoraHacks description

A museum-game visitor who misses a pickup sound can read what the avatar collected and where. Matinee Captions uses two declared Stellar event layouts to read item and room fields. Its local keyboard-operable demo displays three synthetic pickups and an unavailable state for invalid data.

The project-owned Testnet contract emitted Blue shell, Amber coin and Green glass in Tide Room in one transaction. The shipped decoder verified both event layouts against that receipt. The public repository includes the contract, test suite and proof verification instructions.

- [Public source and run instructions](https://github.com/vicarious-stack/stellar-matinee-captions)
- [Stellar Testnet contract](https://lab.stellar.org/r/testnet/contract/CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB)
- [Verified Testnet transaction](https://stellar.expert/explorer/testnet/tx/a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411)

Use the verified public repository URL for the required source link. The event lists a demo video as optional. Entrant and team fields depend on the authorized profile. [Full Orbit requirements](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail), [DoraHacks Build documentation](https://hellodorahacks.github.io/dorahacks-wiki/features/build/)

### Replay the Testnet check

Run from the repository root using Node 24 after `npm ci`. The command reads public data through Stellar RPC and needs no wallet. Testnet resets and RPC history retention can limit later replay. The recorded proof remains in this repository. [Stellar RPC retention](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getTransaction)

```sh
node scripts/verify-testnet-proof.mjs events CC424HS4UY3Z4F5IEQLTJZNXGT5VNI22JNQX5SWEKUJPPMSKZ7733KFB a6778fc3ed36ca5f3c2e0d78b4ffb9867d42cc95cb3d7ba3412d393908947411 GCQ7W63ENVRWQRSJWLOXFFGOERWLA3LFRZE2FGNJML5LVOJQ6T2VMOZZ
```

The final Submit action is held by the owner. Source licensing remains undecided. [Official submission details](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail)
