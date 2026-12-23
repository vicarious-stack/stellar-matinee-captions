import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nativeToScVal, xdr } from '@stellar/stellar-sdk';
import { decodeCaption } from '../src/decoder.ts';

const encode = (value: string | Record<string, string>) => nativeToScVal(value).toXDR('base64');
const original = {
  layout: 'topic-item',
  topics: [encode('pickup'), encode('Blue shell')],
  value: encode({ room: 'Tide Room' }),
};
const invalid = { ok: false, reason: 'invalid-event' };

test('reads an item from a topic and the room from the value map', () => {
  assert.deepEqual(decodeCaption(original), { ok: true, item: 'Blue shell', room: 'Tide Room' });
});

test('reads the moved fields from an explicit second layout', () => {
  const relocated = {
    layout: 'value-item',
    topics: [encode('pickup'), encode('layout_2'), encode('Tide Room')],
    value: encode({ item: 'Amber coin' }),
  };
  assert.deepEqual(decodeCaption(relocated), { ok: true, item: 'Amber coin', room: 'Tide Room' });
});

test('rejects unknown layouts without inferring positions', () => {
  assert.deepEqual(decodeCaption({ ...original, layout: 'unknown' }), {
    ok: false, reason: 'unknown-layout',
  });
});

test('rejects missing, invalid and blank fields', () => {
  assert.deepEqual(decodeCaption({ ...original, topics: [] }), invalid);
  assert.deepEqual(decodeCaption({ ...original, value: 'bad data' }), invalid);
  assert.deepEqual(decodeCaption({ ...original, topics: [encode('pickup'), encode(' ')] }), invalid);
  assert.deepEqual(decodeCaption({ ...original, value: encode({ object: 'Shell' }) }), invalid);
  assert.deepEqual(decodeCaption({ ...original, value: encode('Wrong shape') }), invalid);
});

test('rejects duplicate map fields, nontext ScVals and invalid UTF-8', () => {
  const name = nativeToScVal('room');
  const value = xdr.ScVal.scvMap([
    new xdr.ScMapEntry({ key: name, val: nativeToScVal('First room') }),
    new xdr.ScMapEntry({ key: name, val: nativeToScVal('Second room') }),
  ]).toXDR('base64');
  assert.deepEqual(decodeCaption({ ...original, value }), invalid);
  assert.deepEqual(decodeCaption({
    ...original, topics: [original.topics[0], xdr.ScVal.scvU32(5).toXDR('base64')],
  }), invalid);
  assert.deepEqual(decodeCaption({
    ...original, topics: [original.topics[0], xdr.ScVal.scvString(Uint8Array.of(255)).toXDR('base64')],
  }), invalid);
});
