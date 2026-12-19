// Vercel serverless function: turns the customer's photo into one embroidery style with Gemini.
// The key lives only in Vercel (Settings > Environment Variables > GEMINI_API_KEY), never in the app.
import { GoogleGenAI } from '@google/genai';

// Fast, low-cost image editing model ("Nano Banana 2 Lite"). Swap for 'gemini-3.1-flash-image' for higher quality.
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-lite-image';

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

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'GEMINI_API_KEY is not set in Vercel' });
  try {
    const { image, style } = req.body || {};
    const m = /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(image || '');
    if (!m || !STYLE_PROMPTS[style]) return res.status(400).json({ error: 'Send image (data URL) and a known style' });
    if (m[2].length > 3_000_000) return res.status(413).json({ error: 'Image too large' });

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const out = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: [{ text: `${BASE} ${STYLE_PROMPTS[style]}` }, { inlineData: { mimeType: m[1], data: m[2] } }] }],
      config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1' } },
    });
    const part = out.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part) return res.status(502).json({ error: 'No image came back' });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ image: `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}` });
  } catch (e) {
    return res.status(502).json({ error: String(e?.message || e).slice(0, 300) });
  }
}
