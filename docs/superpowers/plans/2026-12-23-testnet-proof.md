# Matinee Captions Testnet Proof Implementation Plan

**Goal:** Prepare independently checkable Stellar Testnet evidence for the existing private app.
**Architecture:** The fixture publishes Blue shell, Amber coin and Green glass in Tide Room under the pickup topic. Blue shell and Green glass put item in topic 1 and room in the value map. Amber coin uses a layout_2 marker in topic 1, room in topic 2 and item in the value map. The read-only verifier reads only the successful invocation receipt and runs the existing caption decoder over events from that contract.
**Tech Stack:** Rust 1.93.0, the wasm32v1-none target, soroban-sdk 30.0.0, Stellar CLI 30.0.1, Stellar JS SDK 17.4.0 and Node 24.
**Source spec:** docs/superpowers/specs/2026-12-23-matinee-captions-design.md

The project burner uses the Stellar CLI secure store. Proof verification accepts public values only. The gate concierge controls account creation, Friendbot and all transaction sends. Publication and organizer filing are held by the owner.

---

### Task 5: Build the local Testnet proof fixture and read-only verifier

**Files:**
- Create: `contracts/testnet-proof/.gitignore`
- Create: `contracts/testnet-proof/Cargo.toml`
- Create: `contracts/testnet-proof/Cargo.lock`
- Create: `contracts/testnet-proof/src/lib.rs`
- Create: `scripts/verify-testnet-proof.mjs`

**Depends on:** Task 1
**Effort:** medium
**Provides:** `Locked Matinee Captions fixture Wasm and read-only verifier`
**Requires:** `decodeCaption(event: PickupEvent): CaptionResult`

- [ ] **Step 1: Add the isolated contract and local fixture assertion**

The fixture publishes Blue shell, Amber coin and Green glass in Tide Room under the pickup topic. Blue shell and Green glass put item in topic 1 and room in the value map. Amber coin uses a layout_2 marker in topic 1, room in topic 2 and item in the value map. The read-only verifier reads only the successful invocation receipt and runs the existing caption decoder over events from that contract.
Use an isolated cdylib crate with a locked dependency graph, pin the Soroban SDK and keep Cargo outputs out of Git. Exercise the emitted event shape or exclusive typed storage in the Soroban test host.

File `contracts/testnet-proof/.gitignore`.

```text
target/
test_snapshots/
```

File `contracts/testnet-proof/Cargo.toml`.

```toml
[package]
name = "matinee-captions-proof"
version = "0.1.0"
edition = "2021"
publish = false

[lib]
crate-type = ["cdylib", "rlib"]

[dependencies]
soroban-sdk = "=30.0.0"

[dev-dependencies]
soroban-sdk = { version = "=30.0.0", features = ["testutils"] }

[profile.release]
opt-level = "z"
overflow-checks = true
strip = "symbols"
lto = true
codegen-units = 1
panic = "abort"
```

File `contracts/testnet-proof/src/lib.rs`.

```rust
#![no_std]

use soroban_sdk::{contract, contractevent, contractimpl, symbol_short, Env, String, Symbol};

#[contractevent(topics = ["pickup"], data_format = "map")]
pub struct TopicItem {
    #[topic]
    pub item: String,
    pub room: String,
}

#[contractevent(topics = ["pickup"], data_format = "map")]
pub struct ValueItem {
    #[topic]
    pub layout: Symbol,
    #[topic]
    pub room: String,
    pub item: String,
}

#[contract]
pub struct MatineeCaptionsProof;

#[contractimpl]
impl MatineeCaptionsProof {
    pub fn play(env: Env) {
        let room = String::from_str(&env, "Tide Room");
        TopicItem {
            item: String::from_str(&env, "Blue shell"),
            room: room.clone(),
        }
        .publish(&env);

        ValueItem {
            layout: symbol_short!("layout_2"),
            room: room.clone(),
            item: String::from_str(&env, "Amber coin"),
        }
        .publish(&env);

        TopicItem {
            item: String::from_str(&env, "Green glass"),
            room,
        }
        .publish(&env);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{testutils::Events, vec, Address, IntoVal, Map, Val, Vec};

    #[test]
    fn play_emits_both_layouts_in_caption_order() {
        let env = Env::default();
        let contract = env.register(MatineeCaptionsProof, ());
        MatineeCaptionsProofClient::new(&env, &contract).play();

        let room = String::from_str(&env, "Tide Room");
        let pickup = symbol_short!("pickup");
        let mut expected: Vec<(Address, Vec<Val>, Val)> = Vec::new(&env);
        for (name, value_item) in [("Blue shell", false), ("Amber coin", true), ("Green glass", false)] {
            let item = String::from_str(&env, name);
            let mut payload = Map::new(&env);
            let topics = if value_item {
                payload.set(symbol_short!("item"), item);
                vec![&env, pickup.into_val(&env), symbol_short!("layout_2").into_val(&env), room.into_val(&env)]
            } else {
                payload.set(symbol_short!("room"), room.clone());
                vec![&env, pickup.into_val(&env), item.into_val(&env)]
            };
            expected.push_back((contract.clone(), topics, payload.into_val(&env)));
        }
        assert_eq!(env.events().all(), expected);
    }
}
```

File `scripts/verify-testnet-proof.mjs`.

```js
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Address, Networks, rpc, StrKey, TransactionBuilder, xdr } from '@stellar/stellar-sdk';
import { decodeCaption } from '../src/decoder.ts';

const [mode, contract, hash, burner, wasmHash] = process.argv.slice(2);
assert(['deploy', 'events'].includes(mode), 'Choose deploy or events');
const endpoint = 'https://soroban-testnet.stellar.org';
const server = new rpc.Server(endpoint, { timeout: 8000 });

assert(StrKey.isValidContract(contract), 'Expected a Stellar contract ID');
assert(StrKey.isValidEd25519PublicKey(burner), 'Expected the public burner address');
assert.match(hash ?? '', /^[a-f0-9]{64}$/, 'Expected a transaction hash');

const receipt = await server.getTransaction(hash);
assert.equal(receipt.status, rpc.Api.GetTransactionStatus.SUCCESS);
assert.equal(receipt.txHash, hash);
const envelope = TransactionBuilder.fromXDR(receipt.envelopeXdr.toXDR('base64'), Networks.TESTNET);
assert.equal(envelope.source, burner);
assert.equal(Buffer.from(envelope.hash()).toString('hex'), hash);

const proof = {
  network: 'Stellar Testnet',
  contract,
  sourceAccount: burner,
  transactionHash: hash,
  transactionLedger: receipt.ledger,
  closedAt: new Date(Number(receipt.createdAt) * 1000).toISOString(),
  status: receipt.status,
  envelopeXdr: receipt.envelopeXdr.toXDR('base64'),
  resultXdr: receipt.resultXdr.toXDR('base64'),
};

if (mode === 'deploy') {
  assert.match(wasmHash ?? '', /^[a-f0-9]{64}$/, 'Expected a Wasm SHA-256');
  assert.equal(receipt.returnValue?.type, 'scvAddress', 'Expected a contract creation receipt');
  assert.equal(Address.fromScAddress(receipt.returnValue.address).toString(), contract);
  const wasm = await server.getContractWasmByContractId(contract);
  assert.equal(createHash('sha256').update(wasm).digest('hex'), wasmHash);
  proof.wasmSha256 = wasmHash;
} else {
  const events = receipt.events.contractEventsXdr.flat()
    .filter(event => event.type.name === 'contract'
      && event.contractId
      && StrKey.encodeContract(event.contractId.toBytes()) === contract);
  assert.equal(events.length, 3);
  const items = ['Blue shell', 'Amber coin', 'Green glass'];
  const tag = xdr.ScVal.scvSymbol('pickup').toXDR('base64');
  const marker = xdr.ScVal.scvSymbol('layout_2').toXDR('base64');
  proof.pickups = events.map((event, index) => {
    const { topics: scTopics, data } = event.body.v0;
    const topics = scTopics.map(topic => topic.toXDR('base64'));
    const value = data.toXDR('base64');
    const layout = index === 1 ? 'value-item' : 'topic-item';
    assert.equal(topics[0], tag);
    assert.equal(topics.length, index === 1 ? 3 : 2);
    if (index === 1) assert.equal(topics[1], marker);
    const caption = decodeCaption({ layout, topics, value });
    assert.deepEqual(caption, { ok: true, item: items[index], room: 'Tide Room' });
    return { layout, topics, value, caption, eventXdr: event.toXDR('base64') };
  });
}

process.stdout.write(JSON.stringify(proof, null, 2) + '\n');
```


- [ ] **Step 2: Build and check the unsigned proof artifacts**

Generate the dependency lockfile with `cargo generate-lockfile --manifest-path contracts/testnet-proof/Cargo.toml`, then run the locked native test and wasm32v1-none release build. Add a read-only check using Testnet RPC and the shipped application path. The verifier must reject a failed receipt, hash mismatch or signer mismatch before it records any project result. Check its local invalid-input behavior, then run the app check and build.

- [ ] **Step 3: Run the verification gate**
      Run: `cargo test --locked --manifest-path contracts/testnet-proof/Cargo.toml && stellar contract build --locked --optimize=false --manifest-path contracts/testnet-proof/Cargo.toml && npm.cmd run check && npm.cmd run build`
      Expected: PASS — test result: ok

- [ ] **Step 4: Commit (kernel-performed — no agent runs this)**
      The kernel verifies and scopes the commit to the declared files.
      Message: `feat: prepare the project Testnet proof fixture`

### Task 6: Deploy and verify the owned Testnet contract

**Files:**
- Modify: `docs/gates/2026-12-23-gate-ledger.md`
- Modify: `PROGRESS.md`

**Depends on:** Task 5
**Effort:** high
**Model tier:** top
**Provides:** `Successful deployment receipt and project contract ID`
**Requires:** `Locked Matinee Captions fixture Wasm and read-only verifier`

- [ ] **Step 1: Deploy under the consented project account**

After the recorded wallet and faucet gates both pass, use `stellar contract deploy --wasm <verified-wasm> --source-account <project-burner-alias> --network testnet`. Cross-check the printed contract ID and deployment hash against RPC, the transaction source, the on-chain instance Wasm hash and the local release digest.

- [ ] **Step 2: Persist and push the public receipt facts**

Record the contract ID, signer, deployment transaction and verification in the ledger and progress file. Keep the pickup proof pending until invocation.

- [ ] **Step 3: Run the verification gate**
      Run: `node scripts/verify-testnet-proof.mjs deploy $env:PROOF_CONTRACT_ID $env:PROOF_DEPLOY_TX $env:PROOF_BURNER_ADDRESS $env:PROOF_WASM_SHA256`
      Expected: PASS — wasmSha256

- [ ] **Step 4: Commit (kernel-performed — no agent runs this)**
      The kernel verifies and scopes the commit to the declared files.
      Message: `Step 3: Record verified owned Testnet deployment`

### Task 7: Emit and verify the three caption events

**Files:**
- Create: `docs/gates/testnet-proof.json`
- Modify: `docs/gates/2026-12-23-gate-ledger.md`
- Modify: `docs/gates/submission-draft.md`
- Modify: `README.md`
- Modify: `PROGRESS.md`

**Depends on:** Task 6
**Effort:** high
**Model tier:** top
**Provides:** `Verified project pickup receipt and decoded captions`
**Requires:** `Successful deployment receipt and project contract ID`

- [ ] **Step 1: Emit the synthetic pickups once**

After the named gate is approved, invoke `stellar contract invoke --id <project-contract-id> --source-account <project-burner-alias> --network testnet --send=yes -- play`. Record the hash immediately. If the outcome is unknown, poll that hash before considering a retry.

- [ ] **Step 2: Link the verified captions**

Verify the successful receipt, source, contract ID, order, marker and both payload layouts through the app decoder. Store the public event proof, then update the draft, README, ledger and progress file.

- [ ] **Step 3: Run the verification gate**
      Run: `node scripts/verify-testnet-proof.mjs events $env:PROOF_CONTRACT_ID $env:PROOF_EVENT_TX $env:PROOF_BURNER_ADDRESS`
      Expected: PASS — pickups

- [ ] **Step 4: Commit (kernel-performed — no agent runs this)**
      The kernel verifies and scopes the commit to the declared files.
      Message: `Step 3: Record verified owned caption events`
