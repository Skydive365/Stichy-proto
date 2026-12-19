import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ARTISTS, BEST_SPOT, HANKY_BEST_CM, SIZE_PRESETS, ZONES } from './data.js';

// ---------- State shared across every screen ----------
export const INITIAL = {
  flow: 'create', // 'create' (own design) or 'gallery' (artist-made design)
  galleryId: null,
  item: 'tshirt', // 'tshirt' | 'hanky'
  content: 'both', // 'both' | 'name' | 'image'
  photo: 'none', // 'none' | 'checking' | 'bad' | 'good'
  photoUrl: null, // the person's own photo, shrunk
  photoRetaken: false,
  name: 'Aai',
  style: 'cartoon',
  colour: 'white',
  size: 'M',
  side: 'front',
  zone: 'left',
  cm: null, // null = automatic (best size for the garment)
  pos: null, // {cx, cy} when the design was dragged to its own spot
  stylesReady: false,
  occasion: 'Birthday',
  date: '2027-01-10',
  budget: '₹1,000–2,000',
  supply: "I'll send mine",
  notes: '',
  artistId: 'meena',
  declined: [],
  version: 1,
  revising: false,
  replyKind: null, // 'change' | 'accept' | 'decline'
  nameBig: false,
  status: 'draft', // 'draft' | 'sent' | 'opened' | 'replied' | 'locked'
  sentAt: null,
  openedAt: null,
  repliedAt: null,
  lockedAt: null,
  history: [],
  ai: {}, // style id -> generated image (data URL), 'loading' or 'failed'. Not saved between visits.
  // Test scenarios for the person running a session (Prototype settings on Home)
  check: null, // Claude's stitchability verdict on the photo: null | 'checking' | { ok, issues }
  settings: { reply: 'change', photo: 'auto' },
};

const KEY = 'stichy-proto-v3';
const load = () => {
  try { const s = JSON.parse(sessionStorage.getItem(KEY)); return s ? { ...INITIAL, ...s, ai: {}, history: [], check: s.check === 'checking' ? null : s.check } : INITIAL; } catch { return INITIAL; }
};

const Ctx = createContext(null);

const DESIGN_KEYS = ['style', 'name', 'colour', 'size', 'side', 'zone', 'cm', 'content', 'pos'];

export function StoreProvider({ children }) {
  const [s, setS] = useState(load);
  useEffect(() => {
    const { ai, history, ...keep } = s; // generated images are too big to keep
    try { sessionStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* storage blocked or full */ }
  }, [s]);

  const set = useCallback((patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) })), []);

  // Design edits keep an undo history
  const setDesign = useCallback((patch) => setS((p) => {
    const snap = {}; DESIGN_KEYS.forEach((k) => { snap[k] = p[k]; });
    return { ...p, ...patch, history: [...p.history.slice(-30), snap] };
  }), []);
  const undo = useCallback(() => setS((p) => {
    if (!p.history.length) return p;
    const last = p.history[p.history.length - 1];
    return { ...p, ...last, history: p.history.slice(0, -1) };
  }), []);
  const reset = useCallback(() => setS((p) => ({ ...INITIAL, settings: p.settings })), []);

  return <Ctx.Provider value={{ s, set, setDesign, undo, reset }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

// ---------- Derived values ----------
export const artistOf = (s) => ARTISTS.find((a) => a.id === s.artistId) || ARTISTS[0];
// Best design size for a spot (the M preset); the customer's T-shirt size no longer changes the art
export const bestCm = (item, side, zone) => {
  const z = (ZONES[item][side] || ZONES[item].front).find((x) => x.id === zone);
  return z?.best ?? (item === 'tshirt' ? 8 : HANKY_BEST_CM);
};
export const autoCm = (s) => bestCm(s.item, s.side, s.zone);
export const presetCm = (best, f) => Math.max(2, Math.min(28, Math.round(best * f)));
// Which preset (XS..XL) the current design size matches, or null for a custom size
export const presetOf = (s) => {
  if (s.cm == null) return 'M';
  const best = autoCm(s);
  return SIZE_PRESETS.find(([, f]) => presetCm(best, f) === s.cm)?.[0] || null;
};
// cm for the same preset at another spot (keeps XS..XL when the spot changes)
export const cmForSpot = (s, side, zone) => {
  const key = presetOf(s);
  if (!key || key === 'M') return null;
  return presetCm(bestCm(s.item, side, zone), SIZE_PRESETS.find(([k]) => k === key)[1]);
};
export const designCm = (s) => s.cm ?? autoCm(s);
export const cmLabel = (cm) => `${cm} × ${Math.round(cm * 0.75)} cm`;
export const itemLabel = (s) => (s.item === 'tshirt' ? 'T-shirt' : 'Handkerchief');
export const isBestSpot = (s) => !s.pos && s.side === BEST_SPOT[s.item].side && s.zone === BEST_SPOT[s.item].zone && s.cm == null;
export const fmtDate = (iso) => {
  if (!iso) return 'Pick a date';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const fmtTime = (ts) => (ts ? new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) : '');

// ---------- Tiny hash router: #/home, #/item, ... ----------
const readRoute = () => {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [path, q] = h.split('?');
  return { path: path || 'landing', query: Object.fromEntries(new URLSearchParams(q || '')) };
};

export function useRoute() {
  const [r, setR] = useState(readRoute);
  useEffect(() => {
    const on = () => { setR(readRoute()); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

export const go = (path) => { window.location.hash = '/' + path; };
