// Jalankan: node --test worker/
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parseBody } from './index.js';

const ORIGIN = 'https://andra-beep.github.io';
const env = (ok = true) => ({ GEMINI_API_KEY: 'k', LIMITER: { limit: async () => ({ success: ok }) } });
const req = (body, origin = ORIGIN) => new Request('https://x/', {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

test('parseBody menolak input tidak valid', () => {
  assert.equal(parseBody({}), null);
  assert.equal(parseBody({ messages: [] }), null);
  assert.equal(parseBody({ messages: [{ role: 'system', text: 'x' }] }), null);
  assert.equal(parseBody({ messages: [{ role: 'user', text: 'x'.repeat(1501) }] }), null);
  assert.equal(parseBody({ messages: [{ role: 'user', text: 'a' }, { role: 'model', text: 'b' }] }), null);
  assert.equal(parseBody({ messages: Array(20).fill({ role: 'user', text: 'a' }) }).msgs.length, 12);
});

test('origin asing ditolak, rate limit menghasilkan 429', async () => {
  assert.equal((await worker.fetch(req({}, 'https://evil.example'), env())).status, 403);
  assert.equal((await worker.fetch(req({ messages: [{ role: 'user', text: 'a' }] }), env(false))).status, 429);
});

test('pindah ke model cadangan saat model utama penuh', async () => {
  const urls = [];
  globalThis.fetch = async url => {
    urls.push(url);
    return urls.length === 1 ? new Response('busy', { status: 503 })
      : new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }));
  };
  const res = await worker.fetch(req({ messages: [{ role: 'user', text: 'a' }] }), env());
  assert.deepEqual(await res.json(), { text: 'ok' });
  assert.match(urls[1], /gemini-3\.5-flash-lite/);
});

test('meneruskan percakapan ke Gemini dan mengembalikan teks', async () => {
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = { url, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Halo' }] } }] }));
  };
  const res = await worker.fetch(req({ context: 'CEKUNG R=8', messages: [{ role: 'user', text: 'apa itu fokus?' }] }), env());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { text: 'Halo' });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.match(sent.url, /gemini-3\.8-flash:generateContent\?key=k$/);
  assert.match(sent.body.systemInstruction.parts[0].text, /Percobaan aktif: CEKUNG R=8/);
  assert.deepEqual(sent.body.contents, [{ role: 'user', parts: [{ text: 'apa itu fokus?' }] }]);
});
