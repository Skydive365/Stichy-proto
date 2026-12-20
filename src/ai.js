import { STYLES } from './data.js';

// Asks our Vercel function (api/stylize.js) to turn the photo into an embroidery style.
// Inside Claude, or if the key is missing, it fails and the app shows the sample art instead.
let off = false;
// A copy of the photo under 512 px for Cloudflare FLUX (its reference images must be smaller than 512x512)
const smallCache = new Map();
function smallCopy(url) {
  if (!smallCache.has(url)) smallCache.set(url, new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 500 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = c.getContext('2d'); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      try { resolve(c.toDataURL('image/jpeg', 0.88)); } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  }));
  return smallCache.get(url);
}
export async function stylize(photoUrl, style) {
  if (off) throw new Error('AI is not available here');
  let r;
  try {
    const small = await smallCopy(photoUrl);
    r = await fetch('api/stylize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: photoUrl, small, style }) });
  } catch (e) { off = true; throw e; } // no server here (e.g. inside Claude)
  if (r.status === 404 || r.status === 405) { off = true; throw new Error('No AI server'); }
  const j = await r.json().catch(() => ({}));
  if (j.disabled) { off = true; throw new Error('AI styles are switched off'); } // AI_STYLES_ENABLED not "true"
  if (!r.ok || !j.image) throw new Error(j.error || 'Styling failed');
  return j.image;
}

// Styles one variant (skips it if it is already done or under way).
export function stylizeOne(s, set, id) {
  if (!s.photoUrl || s.content === 'name' || s.ai?.[id]) return;
  set((p) => ({ ai: { ...p.ai, [id]: 'loading' } }));
  stylize(s.photoUrl, id)
    .then((url) => set((p) => ({ ai: { ...p.ai, [id]: url } })))
    .catch(() => set((p) => ({ ai: { ...p.ai, [id]: 'failed' } })));
}

// After an upload: one image per style (9), so the whole style row fills in with real previews.
export function stylizeAll(s, set) {
  STYLES.forEach(({ id }) => stylizeOne(s, set, id));
}

export const aiImage = (s, style = s.style) => {
  const v = s.flow === 'create' && s.content !== 'name' && s.ai?.[style];
  return v && v.startsWith('data:') ? v : null;
};

// Claude's stitchability check (api/stitchcheck.js). Resolves to { ok, issues } or null when it can't run.
let checkOff = false;
export async function checkStitch(photoUrl) {
  if (checkOff || !photoUrl) return null;
  try {
    const r = await fetch('api/stitchcheck', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: photoUrl }) });
    if (r.status === 404 || r.status === 405) { checkOff = true; return null; }
    const j = await r.json().catch(() => null);
    return r.ok && j && typeof j.ok === 'boolean' ? j : null;
  } catch { checkOff = true; return null; } // no server here (e.g. inside Claude): skip quietly
}
