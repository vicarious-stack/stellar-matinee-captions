# Matinee Captions Implementation Plan

**Goal:** Deliver a private local museum-game caption demo built on real Stellar XDR decoding.
**Architecture:** A strict decoder reads fields named by the event layout, a prepared sequence supplies sample events, and a native browser panel renders caption or unavailable state. The sample uses two layouts and makes no network calls.
**Tech Stack:** Node 24.19.0 verified, npm 11.17.0, Stellar SDK 17.4.0, TypeScript 5.9.3, Vite 7.3.0, Node test runner.
**Source spec:** docs/superpowers/specs/2026-12-23-matinee-captions-design.md

---
### Task 1: Validate declared Stellar event fields

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `.gitignore`
- Create: `tsconfig.json`
- Create: `src/decoder.ts`
- Test:   `tests/decoder.test.ts`

**Effort:** medium
**Provides:** `decodeCaption(event: PickupEvent): CaptionResult`
**Requires:**

- [ ] **Step 1: Write the failing test and package configuration**

File `package.json`.

```json
{
  "name": "stellar-matinee-captions",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.12.0" },
  "scripts": {
    "dev": "vite --host 127.0.0.1 --strictPort",
    "test": "node --experimental-strip-types --test --test-reporter=tap",
    "test:browser": "node scripts/check-browser.mjs",
    "check": "tsc --noEmit && npm test",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview --host 127.0.0.1 --strictPort"
  },
  "dependencies": { "@stellar/stellar-sdk": "17.4.0" },
  "devDependencies": { "@types/node": "24.10.1", "playwright": "1.66.1", "typescript": "5.9.3", "vite": "7.3.0" }
}
```

File `.gitignore`.

```gitignore
node_modules/
dist/
.env
.env.*
```

File `tsconfig.json`.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "strict": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "skipLibCheck": true,
    "lib": ["ES2022", "DOM"],
    "types": ["node"]
  },
  "include": ["src/**/*.ts", "tests/**/*.ts"]
}
```

File `tests/decoder.test.ts`.

```ts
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
```

Generate the exhaustive dependency lockfile with `npm.cmd install --ignore-scripts --no-audit --no-fund`.

- [ ] **Step 2: Run to confirm it fails**
  Run: `npm.cmd test`
  Expected: FAIL because `src/decoder.ts` is missing.

- [ ] **Step 3: Minimal implementation**

File `src/decoder.ts`.

```ts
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
```

- [ ] **Step 4: Run to confirm it passes**
  Run: `npm.cmd run check`
  Expected: # pass 5

- [ ] **Step 5: Commit (kernel-performed)**
  Message: `feat: decode declared Stellar caption fields`

---

### Task 2: Play the museum captions with keyboard controls

**Files:**
- Create: `src/sample.ts`
- Create: `index.html`
- Create: `src/style.css`
- Create: `src/main.ts`
- Test:   `tests/sample.test.ts`

**Depends on:** Task 1
**Effort:** medium
**Provides:** `captionAt(index: number): string`, `local browser caption demo at /`
**Requires:** `decodeCaption(event: PickupEvent): CaptionResult`

The decoder accepts `interface PickupEvent { readonly layout: string; readonly topics: readonly string[]; readonly value: string }` and returns `type CaptionResult = { ok: true; item: string; room: string } | { ok: false; reason: 'unknown-layout' | 'invalid-event' }`. Its signature is `decodeCaption(event: PickupEvent): CaptionResult`.

- [ ] **Step 1: Write the failing test**

File `tests/sample.test.ts`.

```ts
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
```

- [ ] **Step 2: Run to confirm it fails**
  Run: `npm.cmd test`
  Expected: FAIL because `src/sample.ts` is missing.

- [ ] **Step 3: Minimal implementation**

File `src/sample.ts`.

```ts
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
```

File `index.html`.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="A silent museum-game caption demo built on Stellar event data.">
    <title>Matinee Captions</title>
    <link rel="stylesheet" href="/src/style.css">
  </head>
  <body>
    <main aria-labelledby="title">
      <header>
        <h1 id="title">Matinee Captions</h1>
        <p>Read what your visitor picked up and where it happened.</p>
      </header>
      <section aria-labelledby="caption-heading">
        <h2 id="caption-heading">Pickup caption</h2>
        <p id="caption" role="status" aria-live="polite" aria-atomic="true">Start the demo to show a pickup caption.</p>
        <p id="position">Event 0 of 4</p>
        <div class="controls">
          <button id="next" type="button">Next event</button>
          <button id="reset" type="button">Reset</button>
        </div>
      </section>
      <p class="disclosure">Demo uses synthetic museum-game events encoded as Stellar XDR.</p>
      <noscript><p>This demo needs JavaScript to decode events.</p></noscript>
    </main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

File `src/style.css`.

```css
:root {
  color-scheme: dark;
  font-family: system-ui, sans-serif;
  background: #111c2b;
  color: #f8f4e8;
}
body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
}
main {
  width: min(100% - 2rem, 40rem);
  padding-block: 2rem;
}
h1 {
  margin: 0;
  font: 650 clamp(2.25rem, 7vw, 4rem)/1.05 Georgia, serif;
}
p { line-height: 1.5; }
section {
  background: #1b2b40;
  border: 1px solid #647897;
  border-radius: 0.8rem;
  margin-block: 1.7rem 1rem;
  padding: clamp(1rem, 4vw, 1.8rem);
}
h2 {
  font-size: 1rem;
  margin: 0;
}
#caption {
  min-height: 3em;
  font: 600 clamp(1.4rem, 5vw, 2.2rem)/1.4 Georgia, serif;
  overflow-wrap: anywhere;
}
#position, .disclosure { color: #c8d4e2; }
.controls { display: flex; flex-wrap: wrap; gap: 0.75rem; }
button {
  padding: 0.7rem 1rem;
  border: 1px solid #f5d895;
  border-radius: 0.35rem;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
#next { background: #f5d895; color: #161c27; }
#reset { background: transparent; color: #f5d895; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
```

File `src/main.ts`.

```ts
import { captionAt, samples } from './sample.ts';

const caption = document.querySelector<HTMLParagraphElement>('#caption');
const position = document.querySelector<HTMLParagraphElement>('#position');
const next = document.querySelector<HTMLButtonElement>('#next');
const reset = document.querySelector<HTMLButtonElement>('#reset');
if (!caption || !position || !next || !reset) throw new Error('Caption controls are missing');

let index = -1;
function render(activeCaption: HTMLParagraphElement, activePosition: HTMLParagraphElement) {
  activeCaption.textContent = captionAt(index);
  activePosition.textContent = 'Event ' + (index + 1) + ' of ' + samples.length;
}

next.addEventListener('click', () => {
  index = (index + 1) % samples.length;
  render(caption, position);
});
reset.addEventListener('click', () => {
  index = -1;
  render(caption, position);
});
```

- [ ] **Step 4: Run to confirm it passes**
  Run: `npm.cmd run check && npm.cmd run build`
  Expected: built in

- [ ] **Step 5: Commit (kernel-performed)**
  Message: `feat: play the accessible museum caption sequence`

---

### Task 3: Document the judge path

**Files:**
- Modify: `README.md`

**Depends on:** Task 2
**Effort:** medium
**Provides:** `R1-web-app v1 + event-overlay README`
**Requires:** `local browser caption demo at /`

The upstream product is the `local browser caption demo at /`. Use the root README schema R1-web-app v1 with the event's literal `How to run` overlay. Stamp and resolved title and headings are exactly as written below. The one deferred release fact is marked as a named TBD.

- [ ] **Step 1: Run the conformance check against the existing README**
  Run: `node -e "const a=require('node:fs').readFileSync('README.md','utf8').split(/\r?\n/);const mark=String.fromCharCode(96).repeat(3);let fence='';const h=[];for(const l of a){const t=l.trimStart();const m=t.startsWith(mark)?mark:t.startsWith('~~~')?'~~~':'';if(m){if(!fence)fence=m;else if(fence===m)fence='';continue;}if(!fence&&/^#{1,2} /.test(l))h.push(l);}const w=['# Matinee Captions','## Demo','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## How it works','## Tech stack','## Run locally','## How to run','## License'];require('node:assert/strict').equal(a[0],'<!-- readme-schema: R1-web-app v1 + event-overlay -->');require('node:assert/strict').deepEqual(h,w);console.log('PASS')"`
  Expected: FAIL on the absent R1 stamp.

- [ ] **Step 2: Write the README**

File `README.md`.

~~~~md
<!-- readme-schema: R1-web-app v1 + event-overlay -->
# Matinee Captions

A museum-game caption panel that tells visitors which object they picked up and where.

## Demo

Open the local demo and press **Next event**. The first three events show the Blue shell, Amber coin and Green glass captions in the Tide Room. The fourth shows how the app handles an unavailable caption. The museum events are synthetic data encoded with the Stellar SDK.

TBD-post-build: public repository URL and project Testnet evidence

## What it does

A player who cannot rely on the pickup sound can read the object and room in a caption. The application decodes the item and location from Stellar event data. Each event layout declares where those two fields live. The caption keeps the same format when an event moves the fields between its topics and value.

## Quickstart

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173 and activate **Next event**.

## Built at Stellar Hacks: Full Orbit

Built for Full Orbit's open prize pool during the submission period. The owner defined the project, and Codex assisted with design, implementation and verification.

## How it works

A declared layout selects fields from Stellar ScVal topics or the value map. A strict decoder returns the safe item and room strings or an unavailable result. The player sees each update in a visible status region.

## Tech stack

Stellar JavaScript SDK 17.4.0, strict TypeScript, Vite and the native browser DOM.

## Run locally

Use Node 22.12 or later and npm. No environment variables are needed.

```sh
npm ci
npm run check
npm run build
```

## How to run

Install with `npm ci` and start the demo with `npm run dev`. No environment variables are needed. Windows PowerShell users can use `npm.cmd` if their script settings block the npm shim.

## License

Private working repository. Public licensing is pending a release decision.
~~~~

- [ ] **Step 3: Run to confirm it passes**
  Run: `node -e "const a=require('node:fs').readFileSync('README.md','utf8').split(/\r?\n/);const mark=String.fromCharCode(96).repeat(3);let fence='';const h=[];for(const l of a){const t=l.trimStart();const m=t.startsWith(mark)?mark:t.startsWith('~~~')?'~~~':'';if(m){if(!fence)fence=m;else if(fence===m)fence='';continue;}if(!fence&&/^#{1,2} /.test(l))h.push(l);}const w=['# Matinee Captions','## Demo','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## How it works','## Tech stack','## Run locally','## How to run','## License'];require('node:assert/strict').equal(a[0],'<!-- readme-schema: R1-web-app v1 + event-overlay -->');require('node:assert/strict').deepEqual(h,w);console.log('PASS')"`
  Expected: PASS

- [ ] **Step 4: Commit (kernel-performed)**
  Message: `docs: describe the Full Orbit caption demo`

---

### Task 4: Verify the built caption sequence in Chromium

**Files:**
- Create: `scripts/check-browser.mjs`

**Depends on:** Task 3
**Effort:** medium
**Provides:** `local browser acceptance result`
**Requires:** `R1-web-app v1 + event-overlay README`

The required root README is stamped `<!-- readme-schema: R1-web-app v1 + event-overlay -->`. Follow its installation information. The test launches a fresh headless browser, binds preview to loopback, stops both at exit, and tests the real production bundle. It uses the cached Playwright Chromium when present, or installed Chrome. If neither exists, the reproducible bootstrap is `npm.cmd exec -- playwright install chromium` before repeating the gate.

- [ ] **Step 1: Confirm the acceptance script is absent**
  Run: `npm.cmd run test:browser`
  Expected: FAIL because `scripts/check-browser.mjs` is missing.

- [ ] **Step 2: Write the terminating browser acceptance test**

File `scripts/check-browser.mjs`.

```mjs
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { preview } from 'vite';
import { chromium } from 'playwright';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true } });
let browser;
try {
  const address = server.httpServer.address();
  assert.ok(address && typeof address === 'object');
  const channel = existsSync(chromium.executablePath()) ? undefined : 'chrome';
  browser = await chromium.launch({ headless: true, channel });
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const response = await page.goto('http://127.0.0.1:' + address.port, { waitUntil: 'load' });
  assert.equal(response?.status(), 200);
  const caption = page.getByRole('status');
  const next = page.getByRole('button', { name: 'Next event' });
  const reset = page.getByRole('button', { name: 'Reset' });
  assert.equal(await caption.getAttribute('aria-live'), 'polite');
  assert.equal(await caption.getAttribute('aria-atomic'), 'true');
  assert.equal(await caption.textContent(), 'Start the demo to show a pickup caption.');

  await page.keyboard.press('Tab');
  assert.equal(await next.evaluate((button) => button.matches(':focus-visible')), true);
  const expected = [
    'Blue shell picked up in the Tide Room.',
    'Amber coin picked up in the Tide Room.',
    'Green glass picked up in the Tide Room.',
    'Caption unavailable for this event.',
  ];
  for (const message of expected) {
    await page.keyboard.press('Enter');
    assert.equal(await caption.textContent(), message);
    assert.equal(await next.evaluate((button) => button.matches(':focus')), true);
  }
  await page.keyboard.press('Tab');
  assert.equal(await reset.evaluate((button) => button.matches(':focus-visible')), true);
  await page.keyboard.press('Space');
  assert.equal(await caption.textContent(), 'Start the demo to show a pickup caption.');
  assert.equal(await page.getByText('Event 0 of 4', { exact: true }).count(), 1);
  assert.equal(await page.evaluate(() =>
    document.documentElement.scrollWidth <= window.innerWidth), true);
  assert.deepEqual(errors, []);
  console.log('PASS Browser keyboard captions and status region');
  console.log('Chromium verified the DOM status contract. Screen-reader speech was not tested.');
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close((error) =>
    error ? reject(error) : resolve()));
}
```

- [ ] **Step 3: Run the clean-install gate**
  Run: `npm.cmd ci --ignore-scripts --no-audit --no-fund && npm.cmd run check && npm.cmd run build && npm.cmd run test:browser`
  Expected: PASS Browser keyboard captions and status region

- [ ] **Step 4: Commit (kernel-performed)**
  Message: `test: verify the Matinee caption flow in Chromium`
