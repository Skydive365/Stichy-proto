import { GALLERY, ITEM_COLOURS, styleById } from './data.js';
import { artistOf, cmLabel, designCm, fmtDate, itemLabel, go } from './store.jsx';
import { zoneOf } from './components/Mockup.jsx';

export const styleLabel = (s) => {
  const g = s.flow === 'gallery' && GALLERY.find((x) => x.id === s.galleryId);
  return g && !g.looks ? g.style : styleById(s.style).name;
};
export const designTitle = (s) => (s.flow === 'gallery' ? GALLERY.find((g) => g.id === s.galleryId)?.title : 'My own design');
export const placementLabel = (s) => `${s.pos ? 'Custom spot' : zoneOf(s.item, s.side, s.zone).label}${s.item === 'tshirt' && s.side === 'back' ? ' (back)' : ''} · ${cmLabel(designCm(s))}`;
export const itemLine = (s) => `${itemLabel(s)} · ${colourName(s)}${s.item === 'tshirt' ? ' · ' + s.size : ''}`;
export const colourName = (s) => (ITEM_COLOURS[s.item].find((c) => c.id === s.colour) || ITEM_COLOURS[s.item][0]).label;

// Builds the WhatsApp message, opens the artist's chat and marks the brief as sent.
export function sendBrief(s, set) {
  const a = artistOf(s);
  const lines = [
    `Hi ${a.name}, I found you on Beadwish and would like this embroidered${s.version > 1 ? ` (updated brief, version ${s.version})` : ''}:`,
    `• Design: ${designTitle(s)} (${styleLabel(s)})`,
    `• Item: ${itemLine(s)}`,
    `• Placement: ${placementLabel(s)}`,
    s.content !== 'image' && s.name ? `• Name: ${s.name}` : null,
    `• Occasion: ${s.occasion}`,
    `• Need it by: ${fmtDate(s.date)}`,
    `• Budget: ${s.budget}`,
    `• ${itemLabel(s)}: ${s.supply}`,
    s.notes ? `• Notes: ${s.notes}` : null,
  ].filter(Boolean);
  const url = `https://wa.me/${a.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  // A real link click works on phones, Vercel and inside Claude (window.open is often blocked)
  const link = document.createElement('a');
  link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
  document.body.appendChild(link); link.click(); link.remove();
  const replyKind = s.revising || s.declined.length ? 'accept' : s.settings.reply;
  set({ status: 'sent', sentAt: Date.now(), openedAt: null, repliedAt: null, replyKind });
  go('status');
}
