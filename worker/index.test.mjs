// Jalankan: node --test worker/
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parseBody } from './index.js';

const ORIGIN = 'https://andra-beep.github.io';
const env = (ok = true) => ({ GEMINI_API_KEY: 'k', LIMITER: { limit: async () => ({ success: ok }) } });
const req = (body, origin = ORIGIN) => new Request('https://x/', {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const user = text => ({ role: 'user', text });
// Respons SSE tiruan seperti dari Gemini, dipecah di tengah baris untuk menguji penyangga.
const sse = (...texts) => {
  const raw = texts.map(t => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })}\r\n\r\n`).join('');
  const mid = Math.floor(raw.length / 2);
  return new Response(new ReadableStream({
    start(c) { const e = new TextEncoder(); c.enqueue(e.encode(raw.slice(0, mid))); c.enqueue(e.encode(raw.slice(mid))); c.close(); },
  }));
};

test('parseBody menolak input tidak valid', () => {
  assert.equal(parseBody({}), null);
  assert.equal(parseBody({ messages: [] }), null);
  assert.equal(parseBody({ messages: [{ role: 'system', text: 'x' }] }), null);
  assert.equal(parseBody({ messages: [user('x'.repeat(4001))] }), null);
  assert.equal(parseBody({ messages: [user('a'), { role: 'model', text: 'b' }] }), null);
  assert.equal(parseBody({ messages: [{ role: 'model', text: 'b' }, user('a')] }), null);
  assert.equal(parseBody({ model: 'gemini-4-carbon', messages: [user('a')] }), null);
  assert.equal(parseBody({ messages: [{ role: 'user', text: '', image: { mimeType: 'image/gif', data: 'x' } }] }), null);
  assert.equal(parseBody({ messages: [{ role: 'user', text: '', image: { mimeType: 'image/jpeg', data: 'x'.repeat(4_000_001) } }] }), null);
  assert.equal(parseBody({ messages: [user('a')] }).model, 'gemini-3.5-flash-lite');
  assert.ok(parseBody({ messages: [{ role: 'user', text: '', image: { mimeType: 'image/png', data: 'AAAA' } }] }));
});

test('origin asing ditolak, rate limit menghasilkan 429', async () => {
  assert.equal((await worker.fetch(req({}, 'https://evil.example'), env())).status, 403);
  assert.equal((await worker.fetch(req({ messages: [user('a')] }), env(false))).status, 429);
});

test('mengalirkan teks jawaban dan meneruskan model, konteks, dan gambar', async () => {
  let sent;
  globalThis.fetch = async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return sse('Halo ', '$f=R/2$'); };
  const res = await worker.fetch(req({
    model: 'gemini-4-hydrogen', context: 'CEKUNG R=8',
    messages: [{ role: 'user', text: 'lihat', image: { mimeType: 'image/png', data: 'AAAA' } }],
  }), env());
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'Halo $f=R/2$');
  assert.equal(res.headers.get('X-AI-Model'), 'gemini-4-hydrogen');
  assert.match(sent.url, /gemini-4-hydrogen:streamGenerateContent\?alt=sse&key=k$/);
  assert.match(sent.body.systemInstruction.parts[0].text, /percobaan di laboratorium: CEKUNG R=8/);
  assert.deepEqual(sent.body.generationConfig.thinkingConfig, { thinkingLevel: 'LOW' });
  assert.deepEqual(sent.body.contents[0].parts, [{ inlineData: { mimeType: 'image/png', data: 'AAAA' } }, { text: 'lihat' }]);
});

test('error di tengah aliran dikirim sebagai penanda terputus', async () => {
  globalThis.fetch = async () => new Response(
    'data: {"candidates":[{"content":{"parts":[{"text":"Sebagian"}]}}]}\r\n\r\ndata: {"error":{"code":503}}\r\n\r\n');
  const res = await worker.fetch(req({ messages: [user('a')] }), env());
  assert.equal(await res.text(), 'Sebagian\u0000');
});

test('pindah ke model cadangan saat model pilihan penuh', async () => {
  const urls = [];
  globalThis.fetch = async url => { urls.push(url); return urls.length === 1 ? new Response('busy', { status: 503 }) : sse('ok'); };
  const res = await worker.fetch(req({ model: 'gemini-3.8-flash', messages: [user('a')] }), env());
  assert.equal(await res.text(), 'ok');
  assert.equal(res.headers.get('X-AI-Model'), 'gemini-3.5-flash-lite');
  assert.match(urls[1], /gemini-3\.5-flash-lite/);
});
