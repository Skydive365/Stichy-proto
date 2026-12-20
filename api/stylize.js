// Vercel serverless function: turns the customer's photo into one embroidery style.
// Providers, in this order by default: OpenAI image edit (OPENAI_API_KEY), then Cloudflare Workers AI
// FLUX.2 (CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN), then Gemini (GEMINI_API_KEY). Each one is used only
// if its keys are set, and the next one is tried when a call fails. Set IMAGE_PROVIDER=cloudflare in Vercel
// to try Cloudflare first (cheaper). Keys live only in Vercel, never in the app.
// It only runs when AI_STYLES_ENABLED=true is set in Vercel (default: off, no image API calls).
import OpenAI, { toFile } from 'openai';
import { GoogleGenAI } from '@google/genai';

// OpenAI: "flare" is the fast model for quick iterations; low quality keeps each image cheap.
// Override with OPENAI_IMAGE_MODEL (e.g. 'gpt-image-2.6-sunburst') and OPENAI_IMAGE_QUALITY ('medium').
const OPENAI_MODEL = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare';
const OPENAI_QUALITY = process.env.OPENAI_IMAGE_QUALITY || 'low';
// Gemini backup ("Nano Banana 2 Lite")
const GEMINI_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-lite-image';
// Cloudflare Workers AI: FLUX.2 [klein] 4B takes up to 4 reference images (each under 512x512) plus a prompt.
// Fast and cheap; for more detail try CLOUDFLARE_IMAGE_MODEL='@cf/black-forest-labs/flux-2-dev'.
const CF_MODEL = process.env.CLOUDFLARE_IMAGE_MODEL || '@cf/black-forest-labs/flux-2-klein-4b';

const BASE = 'Redraw the main subject of this photo as a hand embroidery design, as if photographed flat and straight-on. '
  + 'Keep the subject recognisable and simple enough to stitch by hand. Show only the embroidered design, centred, '
  + 'on a plain pure white background with nothing else: no hoop, no fabric texture, no hands, no text, no watermark. Square image.';

// One prompt per style variant, written from Dan's 15 reference photos. Keep ids in step with STYLES in src/data.js.
const LINE = 'Line art embroidery: outline only, thin thread lines on plain fabric, no filled areas unless stated, lots of empty space.';
const BEAD = 'Bead embroidery: the design is made of tiny glass seed beads and pearls sewn on fabric, raised, glossy and textured like a small handmade brooch.';
export const STYLE_PROMPTS = {
  'line-doodle': `${LINE} Doodle sketch: a playful hand-drawn look in black back stitch, slightly wobbly lines, with only a few small areas filled solid black (like a cafe doodle). Black thread only.`,
  'line-single': `${LINE} Single line: the whole subject drawn as one continuous, unbroken thin dark line in fine stem stitch, minimal and elegant, no inner detail, no fills.`,
  'line-brush': `${LINE} Brush stroke: the subject built from short, tapered straight stitches like quick brush marks, in one dark forest-green thread, simple and graphic.`,
  'line-accent': `${LINE} Minimal with one accent: a fine dark grey outline of the subject, plus exactly one small detail stitched in a single warm accent colour (copper, gold or a soft colour that suits the subject). Everything else is outline.`,
  cartoon: 'Cartoon fill embroidery: bold flat blocks of solid satin-stitch colour with a thick dark outline, playful and cute like a children\'s sticker or patch. 2 to 4 bright colours, no shading or gradients, simplified shapes.',
  paint: 'Thread painting: realistic, finely shaded embroidery in long-and-short stitch with 4 to 8 thread shades blending smoothly, visible silky stitch direction, a fine outline in places. Rich and detailed like a painting made of silk thread.',
  'bead-fill': `${BEAD} Full fill: seed beads cover every part of the shape in rows, in colours true to the subject, with a darker bead outline and a few gold bugle beads or pearls as accents.`,
  'bead-rings': `${BEAD} Outline rings: the subject's outline repeated as 3 or 4 concentric rings of beads, alternating dark, light and accent colours, with the centre left mostly open.`,
  'bead-motif': `${BEAD} Motif: an open, airy version of the subject made from lines and small clusters of beads in one main colour with pearl highlights, fabric visible between the beads, like a beaded snowflake.`,
};

async function withOpenAI(prompt, mime, data) {
  const client = new OpenAI(); // reads OPENAI_API_KEY
  const ext = mime.split('/')[1].replace('jpeg', 'jpg');
  const out = await client.images.edit({
    model: OPENAI_MODEL,
    image: await toFile(Buffer.from(data, 'base64'), `photo.${ext}`, { type: mime }),
    prompt,
    size: '1024x1024',
    quality: OPENAI_QUALITY,
    output_format: 'jpeg',
    n: 1,
  });
  const b64 = out.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image came back from OpenAI');
  return `data:image/jpeg;base64,${b64}`;
}

// FLUX edits by referring to the input as "image 0". `small` is a copy of the photo under 512 px (made in the app).
async function withCloudflare(prompt, mime, data, small) {
  const src = small || { mime, data };
  const form = new FormData();
  form.append('prompt', `Using image 0 as the reference: ${prompt}`);
  form.append('input_image_0', new Blob([Buffer.from(src.data, 'base64')], { type: src.mime }), 'photo.jpg');
  form.append('width', '1024');
  form.append('height', '1024');
  const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${CF_MODEL}`;
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` }, body: form });
  const type = r.headers.get('content-type') || '';
  if (!r.ok) throw Object.assign(new Error((await r.text()).slice(0, 160)), { status: r.status });
  if (type.startsWith('image/')) return `data:${type.split(';')[0]};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  const j = await r.json();
  const b64 = j?.result?.image || j?.image;
  if (!b64) throw new Error('No image came back from Cloudflare');
  return b64.startsWith('data:') ? b64 : `data:image/png;base64,${b64}`;
}

async function withGemini(prompt, mime, data) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const out = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: mime, data } }] }],
    config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1' } },
  });
  const part = out.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part) throw new Error('No image came back from Gemini');
  return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  // Off switch (Dan, 2026-12-19): no OpenAI or Gemini calls unless AI_STYLES_ENABLED is exactly "true" in Vercel.
  // While off, the app shows the sample art instead.
  if (process.env.AI_STYLES_ENABLED !== 'true') return res.status(503).json({ error: 'AI styles are switched off', disabled: true });
  const openai = process.env.OPENAI_API_KEY && withOpenAI;
  const cloudflare = process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN && withCloudflare;
  const gemini = process.env.GEMINI_API_KEY && withGemini;
  const order = process.env.IMAGE_PROVIDER === 'cloudflare' ? [cloudflare, openai, gemini] : [openai, cloudflare, gemini];
  const engines = order.filter(Boolean);
  if (!engines.length) return res.status(500).json({ error: 'Set OPENAI_API_KEY, the Cloudflare keys or GEMINI_API_KEY in Vercel' });
  const { image, style, small: smallUrl } = req.body || {};
  const sm = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i.exec(smallUrl || '');
  const small = sm && sm[2].length < 1_000_000 ? { mime: sm[1].toLowerCase(), data: sm[2] } : null;
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i.exec(image || '');
  if (!m || !STYLE_PROMPTS[style]) return res.status(400).json({ error: 'Send image (JPEG, PNG or WebP data URL) and a known style' });
  if (m[2].length > 3_000_000) return res.status(413).json({ error: 'Image too large' });

  const prompt = `${BASE} ${STYLE_PROMPTS[style]}`;
  const errors = [];
  for (const run of engines) {
    try {
      const url = await run(prompt, m[1].toLowerCase(), m[2], small);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ image: url });
    } catch (e) {
      errors.push(String(e?.status ? `${e.status} ${e.message}` : e?.message || e).slice(0, 200));
    }
  }
  return res.status(502).json({ error: errors.join(' | ') });
}
