import { nativeToScVal } from '@stellar/stellar-sdk';
import { decodeCaption } from './decoder.ts';
import type { PickupEvent } from './decoder.ts';

const encode = (value: string | Record<string, string>) => nativeToScVal(value).toXDR('base64');

function event(layout: string, topics: readonly string[], value: Record<string, string>): PickupEvent {
  return { layout, topics: topics.map(encode), value: encode(value) };
}

export const samples: readonly PickupEvent[] = [
  event('topic-item', ['pickup', 'Blue shell'], { room: 'Tide Room' }),
  event('value-item', ['pickup', 'layout_2', 'Tide Room'], { item: 'Amber coin' }),
  event('topic-item', ['pickup', 'Green glass'], { room: 'Tide Room' }),
  event('unknown', ['pickup'], { item: 'Unknown object' }),
];

export function captionAt(index: number): string {
  const sample = samples[index];
  if (!sample) return 'Start the demo to show a pickup caption.';
  const result = decodeCaption(sample);
  return result.ok ? result.item + ' picked up in the ' + result.room + '.'
    : 'Caption unavailable for this event.';
}
