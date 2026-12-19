// Vercel serverless function: Claude looks at the customer's photo and says whether it can be
// hand-embroidered as it is. The key lives only in Vercel (ANTHROPIC_API_KEY), never in the app.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

const PROMPT = `You check photos for a hand-embroidery app. A customer uploaded this photo to turn its main subject into a small embroidered design (about 8 x 8 cm) on a T-shirt or handkerchief, stitched by hand by a home-based artist.
Decide if the main subject can be stitched by hand as it is. Flag a problem only when it would really hurt the result:
- too_detailed: lots of fine detail or many small elements that would turn to mush at 8 cm
- small_text: lettering or writing that would be too small to stitch
- low_contrast: the subject blends into the background, so its outline is unclear
- busy_background: no clear single subject, or a cluttered scene
- blurry: the subject is out of focus or too dark to trace
- too_many_colours: needs far more thread colours than a hand piece can carry
If it is fine, return ok true and no issues. Otherwise return ok false with at most 2 issues, most important first.
For each issue, write "note" as a short, friendly phrase of at most 6 words that a customer sees on a small tag, for example "Too detailed for hand stitching" or "Writing too small to stitch". No full stops.`;

const SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          code: { type: 'string', enum: ['too_detailed', 'small_text', 'low_contrast', 'busy_background', 'blurry', 'too_many_colours'] },
          note: { type: 'string' },
        },
        required: ['code', 'note'],
        additionalProperties: false,
      },
    },
  },
  required: ['ok', 'issues'],
  additionalProperties: false,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not set in Vercel' });
  const m = /^data:(image\/(?:jpeg|png|gif|webp));base64,(.+)$/i.exec(req.body?.image || '');
  if (!m) return res.status(400).json({ error: 'Send image as a JPEG, PNG, GIF or WebP data URL' });
  if (m[2].length > 3_000_000) return res.status(413).json({ error: 'Image too large' });

  const client = new Anthropic();
  try {
    const msg = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default', // if the model declines, the API retries on a fallback model in the same call
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: m[1].toLowerCase(), data: m[2] } },
          { type: 'text', text: PROMPT },
        ],
      }],
    });
    if (msg.stop_reason === 'refusal') return res.status(502).json({ error: 'Check declined' });
    const text = msg.content.find((b) => b.type === 'text')?.text;
    let out;
    try { out = JSON.parse(text); } catch { return res.status(502).json({ error: 'Unreadable answer' }); }
    const issues = (out.issues || []).slice(0, 2).map((i) => ({ code: i.code, note: String(i.note).slice(0, 48) }));
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ ok: Boolean(out.ok) && issues.length === 0, issues });
  } catch (e) {
    if (e instanceof Anthropic.APIError) return res.status(502).json({ error: `Claude API error ${e.status ?? ''}`.trim() });
    return res.status(502).json({ error: 'Check failed' });
  }
}
