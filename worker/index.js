/* AXIOM AI proxy — Cloudflare Worker.
   Menyimpan kunci Gemini sebagai secret (GEMINI_API_KEY), jadi kunci tidak pernah ada di situs.
   Jawaban dialirkan (streaming) ke browser sebagai teks biasa, potongan demi potongan. */

// Hanya model yang tersedia di paket gratis Gemini. Pilihan pertama = bawaan.
export const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen'];
// Level berpikir rendah supaya jawaban mulai muncul dalam beberapa detik (bawaan model: tinggi, ±10 detik).
const THINKING = { 'gemini-3.8-flash': 'LOW', 'gemini-4-hydrogen': 'LOW' };
const BACKUP = 'gemini-3.5-flash-lite'; // dipakai bila model pilihan sedang penuh (429/500/503)
const ALLOWED_ORIGINS = [
  'https://andra-beep.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
];
const MAX_TURNS = 12, MAX_USER = 4000, MAX_MODEL = 40000, MAX_CONTEXT = 1000, MAX_IMAGE = 4_000_000;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const SYSTEM = `Kamu adalah AXIOM AI, asisten belajar di AXIOM Optics Laboratory, laboratorium virtual fisika untuk siswa SMA dan guru di Indonesia.
- Jawab dalam bahasa yang dipakai pengguna (biasanya Bahasa Indonesia), jelas dan terstruktur. Sesuaikan panjang jawaban dengan pertanyaannya.
- Langsung ke jawaban, tanpa salam pembuka atau perkenalan diri di setiap jawaban.
- Kamu boleh membantu topik apa pun: fisika, matematika, pelajaran lain, maupun pertanyaan umum.
- Tulis rumus dan simbol matematika dengan LaTeX: $...$ di dalam kalimat dan $$...$$ untuk rumus di baris tersendiri. Pakai Markdown (judul, daftar, tabel, **tebal**) bila membantu.
- Untuk soal hitungan, tunjukkan langkah-langkahnya sampai jawaban akhir beserta satuannya.
- Pastikan fisika dan matematikanya benar. Jika tidak yakin, katakan terus terang.
- Jika pengguna mengirim gambar (misalnya foto soal atau grafik), baca isinya dengan teliti lalu jelaskan atau kerjakan.`;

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

// Validasi input dari browser (batas kepercayaan): bentuk, peran, model, panjang teks, dan gambar.
export function parseBody(body) {
  if (!body || !Array.isArray(body.messages)) return null;
  const msgs = body.messages.slice(-MAX_TURNS);
  if (!msgs.length || msgs[0].role !== 'user' || msgs[msgs.length - 1].role !== 'user') return null;
  for (const m of msgs) {
    if (!m || (m.role !== 'user' && m.role !== 'model') || typeof m.text !== 'string') return null;
    if (m.text.length > (m.role === 'user' ? MAX_USER : MAX_MODEL)) return null;
    if (m.image !== undefined) {
      const img = m.image;
      if (m.role !== 'user' || !img || !IMAGE_TYPES.includes(img.mimeType)) return null;
      if (typeof img.data !== 'string' || !img.data || img.data.length > MAX_IMAGE) return null;
    }
    if (!m.text.trim() && !m.image) return null;
  }
  const model = body.model === undefined ? MODELS[0] : body.model;
  if (!MODELS.includes(model)) return null;
  const context = typeof body.context === 'string' ? body.context.slice(0, MAX_CONTEXT) : '';
  return { msgs, model, context };
}

// Ubah aliran SSE Gemini menjadi aliran teks biasa (hanya isi jawaban).
// Gemini kadang memutus jawaban di tengah jalan dengan error (mis. 503 sibuk); saat itu dikirim
// penanda INTERRUPTED supaya browser tahu jawabannya belum lengkap.
export const INTERRUPTED = '\u0000';
export function sseToText() {
  const enc = new TextEncoder(), dec = new TextDecoder();
  let buf = '';
  const emit = (line, ctl) => {
    line = line.trim();
    if (!line.startsWith('data:')) return;
    try {
      const ev = JSON.parse(line.slice(5));
      const fin = ev.candidates?.[0]?.finishReason;
      if (ev.error || (fin && fin !== 'STOP')) console.log('gemini stream end', fin, JSON.stringify(ev.error || ev.promptFeedback || ''));
      if (ev.error) { ctl.enqueue(enc.encode(INTERRUPTED)); return; }
      const parts = ev.candidates?.[0]?.content?.parts || [];
      const text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
      if (text) ctl.enqueue(enc.encode(text));
    } catch { /* potongan rusak dilewati */ }
  };
  return new TransformStream({
    transform(chunk, ctl) {
      buf += dec.decode(chunk, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) { emit(buf.slice(0, i), ctl); buf = buf.slice(i + 1); }
    },
    flush(ctl) { emit(buf, ctl); },
  });
}

function toGemini(m) {
  const parts = [];
  if (m.image) parts.push({ inlineData: { mimeType: m.image.mimeType, data: m.image.data } });
  if (m.text.trim()) parts.push({ text: m.text });
  return { role: m.role, parts };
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

    const system = parsed.context
      ? `${SYSTEM}\n\nPengguna sedang membuka percobaan di laboratorium: ${parsed.context}. Pakai data ini bila relevan.`
      : SYSTEM;
    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: parsed.msgs.map(toGemini),
    };
    const models = parsed.model === BACKUP ? [BACKUP] : [parsed.model, BACKUP];
    let res, used;
    for (used of models) {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${used}:streamGenerateContent?alt=sse&key=${env.GEMINI_API_KEY}`,
        {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...body,
            generationConfig: {
              maxOutputTokens: 8192,
              ...(THINKING[used] && { thinkingConfig: { thinkingLevel: THINKING[used] } }),
            },
          }),
        },
      );
      if (res.ok || ![429, 500, 503].includes(res.status)) break;
      console.log('gemini busy', used, res.status);
    }
    if (!res.ok) {
      console.log('gemini error', res.status, await res.text());
      return json({ error: 'upstream' }, 502, origin);
    }
    return new Response(res.body.pipeThrough(sseToText()), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-AI-Model': used,
        'Access-Control-Expose-Headers': 'X-AI-Model',
        ...cors(origin),
      },
    });
  },
};
