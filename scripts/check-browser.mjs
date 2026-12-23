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
