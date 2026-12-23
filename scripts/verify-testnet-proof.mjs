/**
 * Re-checks docs/gates/testnet-proof.json against public Testnet. Needs no wallet or key.
 * Transactions are read from Horizon, which keeps them long after RPC drops their receipts.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Address, Networks, rpc, StrKey, TransactionBuilder, xdr } from '@stellar/stellar-sdk';
import { decodeCaption } from '../src/decoder.ts';

const HORIZON_URL = 'https://horizon-testnet.stellar.org';
const RPC_URL = 'https://soroban-testnet.stellar.org';
const proof = JSON.parse(await readFile(new URL('../docs/gates/testnet-proof.json', import.meta.url), 'utf8'));
const { deploy, invocation } = proof;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const pass = (message) => console.log(`PASS  ${message}`);

/** Confirms a recorded transaction, its signer, and the return value and events it produced. */
async function checkTransaction(record, returnValue, events) {
  const hash = record.transactionHash;
  const response = await fetch(`${HORIZON_URL}/transactions/${hash}`, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, `Horizon has no transaction ${hash} (was Testnet reset?)`);
  const found = await response.json();
  assert.equal(found.successful, true);
  const envelope = TransactionBuilder.fromXDR(found.envelope_xdr, Networks.TESTNET);
  assert.equal(Buffer.from(envelope.hash()).toString('hex'), hash);
  assert.equal(envelope.source, record.sourceAccount);
  // The on-chain result commits to sha256(return value + events).
  const expected = sha256(new xdr.InvokeHostFunctionSuccessPreImage({ returnValue, events }).toXDR());
  const result = xdr.TransactionResult.fromXDR(found.result_xdr, 'base64').toJSON();
  assert.equal(result.result.tx_success[0].op_inner.invoke_host_function.success, expected);
}

await checkTransaction(deploy, xdr.ScVal.scvAddress(new Address(deploy.contract).toScAddress()), []);
pass(`creation transaction made ${deploy.contract}`);

assert.equal(invocation.contract, deploy.contract);
const events = invocation.pickups.map((pickup) => xdr.ContractEvent.fromXDR(pickup.eventXdr, 'base64'));
await checkTransaction(invocation, xdr.ScVal.scvVoid(), events);
pass(`pickup transaction ${invocation.transactionHash} emitted exactly the recorded events`);

const items = ['Blue shell', 'Amber coin', 'Green glass'];
assert.equal(events.length, items.length);
events.forEach((event, index) => {
  assert.equal(StrKey.encodeContract(event.contractId.toBytes()), deploy.contract);
  const { topics, data } = event.body.v0;
  const caption = decodeCaption({
    layout: invocation.pickups[index].layout,
    topics: topics.map((topic) => topic.toXDR('base64')),
    value: data.toXDR('base64'),
  });
  assert.deepEqual(caption, { ok: true, item: items[index], room: 'Tide Room' });
  pass(`event ${index + 1} decodes to "${caption.item} picked up in the ${caption.room}."`);
});

const server = new rpc.Server(RPC_URL, { timeout: 15_000 });
const wasm = await server.getContractWasmByContractId(deploy.contract);
assert.equal(sha256(wasm), deploy.wasmSha256);
pass('deployed contract still runs the recorded Wasm');
console.log('All Testnet evidence verified.');
