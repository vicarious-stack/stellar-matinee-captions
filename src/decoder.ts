import { xdr } from '@stellar/stellar-sdk';

export interface PickupEvent {
  readonly layout: string;
  readonly topics: readonly string[];
  readonly value: string;
}

export type CaptionResult =
  | { ok: true; item: string; room: string }
  | { ok: false; reason: 'unknown-layout' | 'invalid-event' };

type Field = { topic: number } | { valueKey: string };

const layouts: ReadonlyMap<string, { item: Field; room: Field }> = new Map([
  ['topic-item', { item: { topic: 1 }, room: { valueKey: 'room' } }],
  ['value-item', { item: { valueKey: 'item' }, room: { topic: 2 } }],
]);

const utf8 = new TextDecoder('utf-8', { fatal: true });

function parse(encoded: string): xdr.ScVal {
  const decoded = xdr.ScVal.fromXDR(encoded, 'base64');
  if (decoded.toXDR('base64') !== encoded) {
    throw new Error('Invalid ScVal encoding');
  }
  return decoded;
}

function text(value: xdr.ScVal | undefined): string | null {
  if (value?.type === 'scvString') return utf8.decode(value.str.bytes);
  if (value?.type === 'scvSymbol') return utf8.decode(value.sym.bytes);
  return null;
}

function read(field: Field, topics: readonly xdr.ScVal[], value: xdr.ScVal): string | null {
  if ('topic' in field) return text(topics[field.topic]);
  if (value.type !== 'scvMap') return null;

  const matches = value.map?.filter(({ key }) => text(key) === field.valueKey);
  return matches?.length === 1 ? text(matches[0].val) : null;
}

export function decodeCaption(event: PickupEvent): CaptionResult {
  const layout = layouts.get(event.layout);
  if (!layout) return { ok: false, reason: 'unknown-layout' };

  try {
    const topics = event.topics.map(parse);
    const value = parse(event.value);
    const item = read(layout.item, topics, value)?.trim();
    const room = read(layout.room, topics, value)?.trim();
    if (item && room) return { ok: true, item, room };
  } catch {
    return { ok: false, reason: 'invalid-event' };
  }
  return { ok: false, reason: 'invalid-event' };
}
