import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captionAt, samples } from '../src/sample.ts';

test('plays the declared layouts in order and never repeats a stale caption on failure', () => {
  assert.equal(captionAt(-1), 'Start the demo to show a pickup caption.');
  assert.deepEqual(samples.map((_, index) => captionAt(index)), [
    'Blue shell picked up in the Tide Room.',
    'Amber coin picked up in the Tide Room.',
    'Green glass picked up in the Tide Room.',
    'Caption unavailable for this event.',
  ]);
});
