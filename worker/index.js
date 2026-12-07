/* AXIOM AI proxy — Cloudflare Worker.
   Menyimpan kunci Gemini sebagai secret (GEMINI_API_KEY), jadi kunci tidak pernah ada di situs. */

// Model utama, lalu cadangan bila model utama sedang penuh (503/429/500).
const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
const ALLOWED_ORIGINS = [
  'https://andra-beep.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
];
const MAX_TURNS = 12, MAX_TEXT = 1500, MAX_CONTEXT = 1000;

const SYSTEM = `Kamu adalah AXIOM AI, asisten di laboratorium optik virtual AXIOM untuk siswa SMA di Indonesia.
- Jawab dalam Bahasa Indonesia yang jelas, ramah, dan ringkas (sekitar 150 kata, kecuali siswa meminta penjelasan panjang).
- Fokus pada fisika optik: pemantulan, cermin, pembiasan, lensa, prisma, difraksi, dan interferensi cahaya.
- Bagian "Percobaan aktif" berisi percobaan dan nilai parameter yang sedang dibuka siswa; pakai bila relevan, misalnya untuk menghitung dengan angka tersebut.
- Tulis rumus dengan teks dan simbol Unicode biasa (contoh: 1/f = 1/s + 1/s′, θ₁, λ), jangan LaTeX. Boleh memakai **tebal** dan daftar bernomor.
- Fisika harus benar dan sesuai kurikulum SMA. Jika tidak yakin, katakan terus terang.
- Jika pertanyaan di luar pelajaran, arahkan kembali dengan sopan ke topik optik.`;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(origin) },
  });
}

// Validasi input dari browser (batas kepercayaan): bentuk, peran, dan panjang teks.
export function parseBody(body) {
  if (!body || !Array.isArray(body.messages)) return null;
  const msgs = body.messages.slice(-MAX_TURNS);
  if (!msgs.length) return null;
  for (const m of msgs) {
    if (!m || (m.role !== 'user' && m.role !== 'model')) return null;
    if (typeof m.text !== 'string' || !m.text.trim() || m.text.length > MAX_TEXT) return null;
  }
  if (msgs[msgs.length - 1].role !== 'user') return null;
  const context = typeof body.context === 'string' ? body.context.slice(0, MAX_CONTEXT) : '';
  return { msgs, context };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (!ALLOWED_ORIGINS.includes(origin)) return new Response('Forbidden', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST') return json({ error: 'method' }, 405, origin);

    const ip = request.headers.get('CF-Connecting-IP') || 'anon';
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'rate_limited' }, 429, origin);

    let parsed;
    try { parsed = parseBody(await request.json()); } catch { parsed = null; }
    if (!parsed) return json({ error: 'bad_request' }, 400, origin);

    const system = parsed.context ? `${SYSTEM}\n\nPercobaan aktif: ${parsed.context}` : SYSTEM;
    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: parsed.msgs.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
      generationConfig: { maxOutputTokens: 1024 },
    });
    let res;
    for (const model of MODELS) {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload },
      );
      if (res.ok || ![429, 500, 503].includes(res.status)) break;
      console.log('gemini busy', model, res.status);
    }
    if (!res.ok) {
      console.log('gemini error', res.status, await res.text());
      return json({ error: 'upstream' }, 502, origin);
    }
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!text) return json({ error: 'empty' }, 502, origin);
    return json({ text }, 200, origin);
  },
};
