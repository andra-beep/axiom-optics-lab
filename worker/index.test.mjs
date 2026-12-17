// Jalankan: node --test worker/
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parseBody, parseFeedback, cleanFeedback } from './index.js';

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

const fbItem = (id = 'post.A') => ({ id, q: 'Simpulkan', rubric: '1. Klaim', answer: 'Cermin setengah tinggi badan', data: 'No 1' });
const gem = obj => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }] }));

test('parseFeedback menolak input tidak valid', () => {
  assert.equal(parseFeedback({ items: [] }), null);
  assert.equal(parseFeedback({ items: Array(7).fill(fbItem()) }), null);
  assert.equal(parseFeedback({ items: [{ ...fbItem(), id: 'a b' }] }), null);
  assert.equal(parseFeedback({ items: [{ ...fbItem(), answer: ' ' }] }), null);
  assert.equal(parseFeedback({ items: [{ ...fbItem(), answer: 'x'.repeat(3001) }] }), null);
  assert.equal(parseFeedback({ items: [{ ...fbItem(), data: 5 }] }), null);
  assert.equal(parseFeedback({ model: 'gemini-x', items: [fbItem()] }), null);
  assert.equal(parseFeedback({ items: [fbItem()] }).model, 'gemini-3.5-flash-lite');
});

test('mode feedback mengirim skema JSON dan mengembalikan hasil yang sudah dibersihkan', async () => {
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = { url, body: JSON.parse(init.body) };
    return gem({ hasil: [{ id: 'post.A', tingkat: 'Berkembang', kriteria: [true, 0], baik: 'Klaim jelas.', perbaiki: ['a', 'b', 'c'], pertanyaan: 'Data mana?' }] });
  };
  const res = await worker.fetch(req({ mode: 'feedback', model: 'gemini-3.8-flash', lang: 'en', items: [fbItem()] }), env());
  assert.equal(res.status, 200);
  const out = await res.json();
  assert.equal(out.model, 'gemini-3.8-flash');
  assert.deepEqual(out.hasil[0].kriteria, [true, false]);
  assert.equal(out.hasil[0].perbaiki.length, 2);
  assert.match(sent.url, /gemini-3\.8-flash:generateContent\?key=k$/);
  assert.equal(sent.body.generationConfig.responseMimeType, 'application/json');
  assert.match(sent.body.systemInstruction.parts[0].text, /bahasa Inggris/);
  assert.match(sent.body.contents[0].parts[0].text, /### ITEM post\.A[\s\S]*DATA PERCOBAAN SISWA:\nNo 1[\s\S]*<<<\nCermin setengah tinggi badan\n>>>/);
});

test('mode feedback menolak keluaran model yang tidak lengkap', async () => {
  globalThis.fetch = async () => gem({ hasil: [{ id: 'post.A', tingkat: 'Hebat', pertanyaan: '?' }] });
  assert.equal((await worker.fetch(req({ mode: 'feedback', items: [fbItem()] }), env())).status, 502);
  assert.equal(cleanFeedback({ hasil: [] }, ['x']), null);
});

test('model yang menggantung (fetch dibatalkan) pindah ke model cadangan', async () => {
  const urls = [];
  globalThis.fetch = async (url, init) => {
    urls.push(url);
    assert.ok(init.signal, 'fetch harus membawa signal batas waktu');
    if (urls.length === 1) throw new DOMException('aborted', 'AbortError');
    return gem({ hasil: [{ id: 'post.A', tingkat: 'Mahir', kriteria: [true], baik: 'ok', perbaiki: [], pertanyaan: '?' }] });
  };
  const res = await worker.fetch(req({ mode: 'feedback', model: 'gemini-3.8-flash', items: [fbItem()] }), env());
  assert.equal(res.status, 200);
  assert.equal((await res.json()).model, 'gemini-3.5-flash-lite');
  assert.match(urls[1], /gemini-3\.5-flash-lite:generateContent/);
});

test('semua model menggantung menghasilkan 502, bukan crash', async () => {
  globalThis.fetch = async () => { throw new DOMException('aborted', 'AbortError'); };
  assert.equal((await worker.fetch(req({ messages: [user('a')] }), env())).status, 502);
});

test('model cadangan dicoba ulang sekali saat ditolak sesaat', async () => {
  let n = 0;
  globalThis.fetch = async () => (++n === 1 ? new Response('busy', { status: 503 }) : sse('ok'));
  const res = await worker.fetch(req({ messages: [user('a')] }), env());
  assert.equal(await res.text(), 'ok');
  assert.equal(n, 2);
});
