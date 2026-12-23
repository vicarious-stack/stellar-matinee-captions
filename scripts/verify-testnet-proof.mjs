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
