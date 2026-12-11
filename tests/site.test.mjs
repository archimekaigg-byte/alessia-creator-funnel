import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import handler from '../api/events.js';
import site from '../config/site.config.json' with { type: 'json' };

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

function fakeResponse() {
  return {
    code: 0, headers: {}, body: '',
    setHeader(k, v) { this.headers[k] = v; return this; },
    status(c) { this.code = c; return this; },
    send(b) { this.body = b; return this; },
    end() { return this; }
  };
}

test('events endpoint records nothing while tracking is off', async (t) => {
  assert.equal(site.tracking_attivo, false);
  const log = t.mock.method(console, 'info', () => {});
  const res = fakeResponse();
  await handler({ method: 'POST', headers: {}, body: '{"event":"page_two"}' }, res);
  assert.equal(res.code, 204);
  assert.equal(log.mock.callCount(), 0);
});

test('events endpoint rejects other methods', async () => {
  const res = fakeResponse();
  await handler({ method: 'GET', headers: {} }, res);
  assert.equal(res.code, 405);
});

test('browser card never filters or redirects visitors on its own', () => {
  const code = read('public/inapp.js');
  assert.doesNotMatch(code, /location\.(replace|assign)\(|location(\.href)?\s*=[^=]/);
  assert.doesNotMatch(code, /fetch\(|sendBeacon|XMLHttpRequest/);
});

test('browser card offers no way to stay in the in-app browser', () => {
  const code = read('public/inapp.js');
  assert.doesNotMatch(code, /Continue here|inapp-continue|Escape|sessionStorage|\.remove\(\);\s*blocked/);
});

test('inline scripts stay disabled in the build', () => {
  assert.match(read('astro.config.mjs'), /assetsInlineLimit:\s*0/);
});

const pageOf = (name) => read(`src/pages/${name}.astro`);

test('bio pages /hi -> /here and stories page /now are wired correctly', () => {
  assert.match(pageOf('hi'), /href="\/here"/);
  assert.match(pageOf('hi'), /canonicalPath="\/hi"/);
  assert.match(pageOf('hi'), /privacyHref="\/policy"/);
  assert.match(pageOf('here'), /canonicalPath="\/here"/);
  assert.match(pageOf('here'), /privacyHref="\/policy"/);
  assert.match(pageOf('here'), /const destination = 'https:\/\/bouncy\.ai\/Ale';/);
  assert.match(pageOf('now'), /canonicalPath="\/now"/);
  assert.match(pageOf('now'), /data-target=\{next\}/);
  assert.match(pageOf('now'), /'\/view'/);
  assert.doesNotMatch(pageOf('now'), /bouncy|ProfileCard|destination/i);
  assert.match(pageOf('view'), /canonicalPath="\/view"/);
  assert.match(pageOf('view'), /privacyHref="\/info"/);
  assert.match(pageOf('view'), /const destination = 'https:\/\/bouncy\.ai\/Ale';/);
  assert.match(read('public/bridge.js'), /location\.replace\(target\)/);
  assert.match(pageOf('policy'), /canonicalPath="\/policy" backHref="\/hi"/);
  assert.match(pageOf('info'), /canonicalPath="\/info" backHref="\/view"/);
});

test('Instagram pages and their privacy pages name no platform', () => {
  const text = ['hi', 'here', 'now', 'view', 'policy', 'info'].map(pageOf).join('\n') + read('src/components/NeutralPrivacy.astro');
  const cleaned = text.replaceAll('https://bouncy.ai/Ale', '').replaceAll('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '');
  assert.doesNotMatch(cleaned, /SocialIcons|instagram|tiktok|snapchat|bouncy|fanvue|vercel|youtube|url_destinazione|\/alessia\b|\/go\//i);
});

test('stylesheet keeps a fixed name', () => {
  assert.match(read('astro.config.mjs'), /_astro\/_slug_\.\[hash\]\[extname\]/);
});
