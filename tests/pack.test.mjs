// Run: node --test tests/*.test.mjs
// Every catalogue here is signed with a keypair made for this run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { createHandler, noSuchPack } from '../functions/_lib/handler.js';
import { PRODUCTION_KEYS } from '../functions/_lib/catalogue.js';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const keys = { test: publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('base64') };

const file = (path) => ({ path, byteCount: 100, sha256: 'a'.repeat(64) });
const sounds = (extra = {}) => ({
  id: 'christmas', kind: 'sounds', title: 'Christmas', price: null, cover: { emoji: '🎄', color: 'rose' },
  file: file('packs/christmas.humfut'),
  pads: [{ name: 'Ho ho ho!', emoji: '🎅', color: 'rose', duration: 3 }, { name: 'Naughty list' }], ...extra,
});
const theme = (extra = {}) => ({
  id: 'frost', kind: 'theme', title: 'Frost', cover: { emoji: '❄️', color: 'blue' },
  theme: { backgroundName: 'Lines', tileSizePt: [128, 128], tile2x: file('t/a.png'), tile3x: file('t/b.png'), tapEffect: 'breath', padStyle: 'frosted' },
  ...extra,
});
const catalogue = (packs = [sounds(), theme()], extra = {}) => ({
  catalogVersion: '1.0', serial: 1, store: { enabled: true, minBuild: 26 },
  shelves: [{ id: 's', title: 'S', packIDs: packs.map((p) => p.id) }], packs, ...extra,
});

function envelope(value, { keyID = 'test', tamper = false } = {}) {
  const bytes = Buffer.from(typeof value === 'string' ? value : JSON.stringify(value));
  const signature = sign(null, bytes, privateKey).toString('base64');
  if (tamper) bytes[bytes.length - 2] ^= 1;
  return JSON.stringify({ keyID, signature, payload: bytes.toString('base64') });
}

/** `head` answers the file check: a status, or an Error to reject with. */
async function get(id, body, { status = 200, method = 'GET', fetch, head = 200 } = {}) {
  const calls = [];
  const fake = async (url, init = {}) => {
    calls.push(`${init.method ?? 'GET'} ${url}`);
    if (init.method !== 'HEAD') return new Response(body, { status });
    if (head instanceof Error) throw head;
    return new Response(null, { status: head });
  };
  const handler = createHandler({ keys, fetch: fetch ?? fake });
  const response = await handler({ request: new Request(`https://humfut.nullbytes.app/pack/${id}`, { method }), params: { id } });
  return { response, html: await response.text(), calls };
}
const show = (id, packs, extra, options) => get(id, envelope(catalogue(packs, extra)), options);

const CATALOGUE_CALL = 'GET https://humfut-store.nullbytes.app/v1/catalog.json';

test('the built-in key is the app\'s production key', () => {
  assert.deepEqual(PRODUCTION_KEYS, { '6d7745b3bc510236': '/vhk5KQvkmXQxTe7HvsSt39sbVuPUyqXpPudE0axMow=' });
});

test('a sound pack shows its title, sounds, both buttons and link-preview tags', async () => {
  const { response, html } = await show('christmas');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'public, max-age=120');
  for (const text of ['<h1>Christmas</h1>', 'Ho ho ho!', 'Naughty list', '🎄', '2 sounds to play',
    'href="humfut://pack/christmas"', 'https://apps.apple.com/app/humfut-sounds-for-calls/id6815140274',
    'property="og:title" content="Christmas — HumFut"', 'property="og:description"',
    'property="og:image" content="https://humfut.nullbytes.app/assets/icons/icon-512.png"',
    'name="twitter:card"', 'name="twitter:title"', 'name="twitter:description"', 'name="twitter:image"']) {
    assert.ok(html.includes(text), text);
  }
  assert.ok(!html.includes('packs/christmas.humfut'), 'the pack file is never linked');
  assert.ok(!/(href|src)="(assets\/|\.\/|support|privacy)/.test(html), 'links are root-relative');
});

test('the main file is checked with HEAD only', async () => {
  const sound = await show('christmas');
  assert.deepEqual(sound.calls, [CATALOGUE_CALL, 'HEAD https://humfut-store.nullbytes.app/v1/packs/christmas.humfut']);
  const set = await show('frost');
  assert.deepEqual(set.calls, [CATALOGUE_CALL, 'HEAD https://humfut-store.nullbytes.app/v1/t/b.png']);
});

test('a pack whose file is deleted (404 or 410) is no longer in the store', async () => {
  for (const head of [404, 410]) {
    for (const id of ['christmas', 'frost']) {
      const { response, html } = await show(id, undefined, undefined, { head });
      assert.equal(response.status, 404);
      assert.ok(html.includes('no longer in the store'));
    }
  }
});

test('a file check that times out still shows the verified pack', async () => {
  const { response } = await show('christmas', undefined, undefined, { head: new DOMException('timed out', 'TimeoutError') });
  assert.equal(response.status, 200);
});

test('a file check answered with a server error still shows the verified pack', async () => {
  for (const head of [500, 503]) {
    assert.equal((await show('christmas', undefined, undefined, { head })).response.status, 200);
  }
});

test('a theme set has a page without a sound list', async () => {
  const { response, html } = await show('frost');
  assert.equal(response.status, 200);
  assert.ok(html.includes('Theme set') && !html.includes('Sounds in this pack'));
});

test('new optional catalogue fields are ignored', async () => {
  const { response } = await show('christmas', [sounds({ category: 'x', tags: ['a'], languages: [], addedAt: '2026-12-21' })], { categories: [{ id: 'x', title: 'X' }] });
  assert.equal(response.status, 200);
});

test('a cover picture is shown and used in the link preview', async () => {
  const coverImage = { ...file('covers/x "1".png'), pixelSize: [600, 600] };
  const { html } = await show('christmas', [sounds({ coverImage })]);
  const url = 'https://humfut-store.nullbytes.app/v1/covers/x%20%221%22.png';
  assert.ok(html.includes(`og:image" content="${url}"`) && html.includes(`src="${url}"`));
});

test('a broken cover picture falls back to the emoji', async () => {
  for (const coverImage of [{ ...file('https://evil.example/x.png'), pixelSize: [600, 600] }, { ...file('c.png'), pixelSize: [10, 10] }, 7]) {
    const { response, html } = await show('christmas', [sounds({ coverImage })]);
    assert.equal(response.status, 200);
    assert.ok(!html.includes('<img class="pack-cover"'));
  }
});

test('everything from the catalogue is escaped', async () => {
  const evil = '"><script>alert(1)</script>\'&';
  const { html } = await show('christmas', [sounds({ title: evil, cover: { emoji: evil, color: 'rose' }, pads: [{ name: evil, emoji: evil }] })]);
  assert.ok(!html.includes('<script>alert'));
  assert.ok(html.includes('content="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;&#39;&amp; — HumFut"'));
});

test('unknown pack is a 404 with the App Store button', async () => {
  const { response, html } = await show('nope');
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('cache-control'), 'public, max-age=60');
  assert.ok(html.includes('no longer in the store') && html.includes('id6815140274'));
});

test('bad ids are 404 without a fetch', async () => {
  for (const id of ['BAD', 'a_b', '../x', 'a b', '<x>', '']) {
    const { response, calls, html } = await get(id, envelope(catalogue()));
    assert.equal(response.status, 404, id);
    assert.equal(calls.length, 0, id);
    assert.ok(!html.includes('<x>'));
  }
  const response = noSuchPack({ request: new Request('https://humfut.nullbytes.app/pack/a/b') });
  assert.equal(response.status, 404);
});

test('packs the app hides are 404', async () => {
  const cases = {
    'off every shelf': [[sounds()], { shelves: [{ id: 's', title: 'S', packIDs: [] }] }],
    'store off': [[sounds()], { store: { enabled: false, minBuild: 26 } }],
    priced: [[sounds({ price: '1.99' })]],
    'unknown kind': [[sounds({ kind: 'video' })]],
    'no file': [[sounds({ file: undefined })]],
    'unsafe file path': [[sounds({ file: file('../x') })]],
    'wrong block': [[sounds({ theme: {} })]],
  };
  for (const [name, [packs, extra]] of Object.entries(cases)) {
    assert.equal((await show('christmas', packs, extra)).response.status, 404, name);
  }
  const block = theme().theme;
  for (const change of [{ overlay: {} }, { tile3x: null }]) {
    assert.equal((await show('frost', [theme({ theme: { ...block, ...change } })])).response.status, 404, JSON.stringify(change));
  }
});

test('a theme set with an unknown tap effect is still shown', async () => {
  const { response } = await show('frost', [theme({ theme: { ...theme().theme, tapEffect: 'lasers' } })]);
  assert.equal(response.status, 200);
});

test('a theme set with an unknown Pad style is still shown', async () => {
  const { response } = await show('frost', [theme({ theme: { ...theme().theme, padStyle: 'velvet' } })]);
  assert.equal(response.status, 200);
});

test('an unknown cover colour is drawn neutral and never reaches the page', async () => {
  for (const color of ['plum', 'constructor', '"><script>']) {
    const { response, html } = await show('christmas', [sounds({ cover: { emoji: '🎄', color } })]);
    assert.equal(response.status, 200);
    assert.ok(html.includes('class="pack-cover pack-neutral"'));
    assert.ok(!html.includes(`pack-${color}`));
  }
});

test('the first good pack with a repeated id wins', async () => {
  const { html } = await show('christmas', [sounds({ price: '1', title: 'Priced' }), sounds({ title: 'First' }), sounds({ title: 'Second' })]);
  assert.ok(html.includes('<h1>First</h1>'));
});

test('unreachable, unverifiable or unreadable store is a 503 that shows nothing', async () => {
  const good = catalogue();
  const results = {
    'fetch rejects': await get('christmas', null, { fetch: async () => { throw new Error('offline'); } }),
    'upstream 500': await get('christmas', envelope(good), { status: 500 }),
    'tampered payload': await get('christmas', envelope(good, { tamper: true })),
    'unknown key': await get('christmas', envelope(good, { keyID: 'other' })),
    'prototype key name': await get('christmas', envelope(good, { keyID: 'constructor' })),
    'not json': await get('christmas', '<html>'),
    'too large': await get('christmas', envelope(catalogue([sounds({ title: 'x'.repeat(600000) })]))),
    'payload not json': await get('christmas', envelope('nonsense')),
    'major version 2': await get('christmas', envelope({ ...good, catalogVersion: '2.0' })),
    'missing store': await get('christmas', envelope({ ...good, store: undefined })),
  };
  for (const [name, { response, html }] of Object.entries(results)) {
    assert.equal(response.status, 503, name);
    assert.equal(response.headers.get('cache-control'), 'no-store', name);
    assert.ok(!html.includes('Christmas') && html.includes('id6815140274'), name);
  }
});

test('HEAD answers without a body; other methods are refused', async () => {
  const head = await get('christmas', envelope(catalogue()), { method: 'HEAD' });
  assert.equal(head.response.status, 200);
  assert.equal(head.html, '');
  assert.equal((await get('christmas', '', { method: 'POST' })).response.status, 405);
});

test('the production key rejects a catalogue signed by another key', async () => {
  const handler = createHandler({ fetch: async () => new Response(envelope(catalogue(), { keyID: '6d7745b3bc510236' })) });
  const response = await handler({ request: new Request('https://x/pack/christmas'), params: { id: 'christmas' } });
  assert.equal(response.status, 503);
});
