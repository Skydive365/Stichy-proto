// All the prototype's content lives here, so you can change words, prices,
// artists and phone numbers without touching the screens.

export const COLORS = {
  // Beadwish "Peach Pop" (Dan, 2026-12-19, mood board 03A)
  pink: '#D12F7A', // primary buttons, links, selected states (white text)
  peach: '#FFB38A', // hero, stickers, backgrounds (never under white text)
  cobalt: '#2747C9', // small pops only
  night: '#1A1033', // ink
  cream: '#FFF4EC', // page ground
  lightPeach: '#FFD9C4', // image and hero tiles
  muted: '#4E4566',
};

// Artists. `whatsapp` is a placeholder number in international format
// with no + or spaces (e.g. 919812345678). Replace with real numbers.
export const ARTISTS = [
  { id: 'meena', name: 'Meena', city: 'Pune', styles: 'Flat colour, Outline', price: 'from ₹1,200', bg: '#FCE1EC', fg: '#D12F7A', whatsapp: '910000000001' },
  { id: 'kavita', name: 'Kavita', city: 'Jaipur', styles: 'Thread painting', price: 'from ₹1,800', bg: '#FBEDEA', fg: '#9E2A2B', whatsapp: '910000000002' },
  { id: 'farah', name: 'Farah', city: 'Hyderabad', styles: 'Sashiko', price: 'from ₹1,000', bg: '#E8F3EC', fg: '#1E6B3E', whatsapp: '910000000003' },
  { id: 'lakshmi', name: 'Lakshmi', city: 'Lucknow', styles: 'Chikankari', price: 'from ₹2,200', bg: '#FFF4E5', fg: '#8A4B00', whatsapp: '910000000004' },
];

// Embroidery styles: [id, label, background, stroke, petal, leaf, dash, strokeWidth, textColour, textDash]
// Style library, built from Dan's 15 reference photos (2026-12-19).
// 4 style groups (Line art, Cartoon fill, Thread painting, Beadwork); all 9 looks sit in one scrolling row (Dan, 2026-12-19: no filter chips).
// Each variant is one "style" the app stores (s.style) and sends to the AI. Keep ids in step with api/stylize.js.
export const STYLE_FAMILIES = [
  { id: 'line', name: 'Line art', variants: ['line-doodle', 'line-single', 'line-brush', 'line-accent'] },
  { id: 'cartoon', name: 'Cartoon fill', variants: ['cartoon'] },
  { id: 'paint', name: 'Thread painting', variants: ['paint'] },
  { id: 'bead', name: 'Beadwork', variants: ['bead-fill', 'bead-rings', 'bead-motif'] },
];
// Label under each tile in the one style carousel (kept short so it fits on one line)
const SHORT = { 'line-doodle': 'Doodle', 'line-single': 'Single line', 'line-brush': 'Brush stroke', 'line-accent': 'Line + accent', cartoon: 'Cartoon fill', paint: 'Thread painting', 'bead-fill': 'Bead fill', 'bead-rings': 'Bead rings', 'bead-motif': 'Bead motif' };
// id, family, variant label, tile background, name thread colour, name stitch (dash)
export const STYLES = [
  ['line-doodle', 'line', 'Doodle sketch', '#FFFFFF', '#1B1B1F', 'none'],
  ['line-single', 'line', 'Single line', '#FFFFFF', '#2A2A30', 'none'],
  ['line-brush', 'line', 'Brush stroke', '#FFFFFF', '#24372C', '5 2'],
  ['line-accent', 'line', 'Minimal + accent', '#FFFFFF', '#3A3A40', 'none'],
  ['cartoon', 'cartoon', '', '#FFFFFF', '#2A1F1A', 'none'],
  ['paint', 'paint', '', '#FBF8F3', '#8E2C2C', 'none'],
  ['bead-fill', 'bead', 'Full fill', '#FFFFFF', '#C2364A', 'none'],
  ['bead-rings', 'bead', 'Outline rings', '#FFFFFF', '#3B2A2E', 'none'],
  ['bead-motif', 'bead', 'Motif', '#FFFFFF', '#2F5FA8', 'none'],
].map((r) => {
  const fam = r[1];
  const famName = { line: 'Line art', cartoon: 'Cartoon fill', paint: 'Thread painting', bead: 'Beadwork' }[fam];
  return { id: r[0], family: fam, variant: r[2], short: SHORT[r[0]], name: r[2] ? `${famName} · ${r[2]}` : famName, familyName: famName, bg: r[3], text: r[4], tdash: r[5] };
});

export const DEFAULT_STYLE = 'cartoon';
export const styleById = (id) => STYLES.find((s) => s.id === id) || STYLES.find((s) => s.id === DEFAULT_STYLE);
export const familyById = (id) => STYLE_FAMILIES.find((f) => f.id === id);

// Garment colours per item
export const ITEM_COLOURS = {
  tshirt: [
    { id: 'white', label: 'White', fill: '#FFFFFF' },
    { id: 'black', label: 'Black', fill: '#1F1F24' },
    { id: 'navy', label: 'Navy', fill: '#22305E' },
    { id: 'mustard', label: 'Mustard', fill: '#D9A43A' },
  ],
  hanky: [
    { id: 'white', label: 'White', fill: '#FFFFFF' },
    { id: 'cream', label: 'Cream', fill: '#F1E6CF' },
    { id: 'sky', label: 'Sky blue', fill: '#CFE0F2' },
    { id: 'blush', label: 'Blush', fill: '#F4D3D3' },
  ],
};

// T-shirt sizes and the auto design size for each
export const SHIRT_SIZES = { S: 7, M: 8, L: 9, XL: 10, XXL: 11 };

// Placement zones. cx/cy are in the mockup's own coordinates.
export const ZONES = {
  tshirt: {
    front: [
      { id: 'left', label: 'Left chest', cx: 194, cy: 110, best: 8 },
      { id: 'centre', label: 'Centre', cx: 150, cy: 160, best: 18 },
      { id: 'right', label: 'Right chest', cx: 106, cy: 110, best: 8 },
      { id: 'sleeve', label: 'Sleeve', cx: 246, cy: 118, best: 4 },
    ],
    back: [
      { id: 'neck', label: 'Below collar', cx: 150, cy: 70, best: 6 },
      { id: 'upper', label: 'Upper back', cx: 150, cy: 120, best: 14 },
      { id: 'centreb', label: 'Centre back', cx: 150, cy: 190, best: 20 },
    ],
  },
  hanky: {
    front: [
      { id: 'corner', label: 'Corner', cx: 222, cy: 205 },
      { id: 'centre', label: 'Centre', cx: 150, cy: 132 },
      { id: 'leftcorner', label: 'Other corner', cx: 78, cy: 205 },
      { id: 'top', label: 'Top edge', cx: 150, cy: 52 },
    ],
  },
};

export const BEST_SPOT = { tshirt: { side: 'front', zone: 'left' }, hanky: { side: 'front', zone: 'corner' } };
export const PX_PER_CM = { tshirt: 7, hanky: 7.4 };
// Design size presets on the T-shirt step: factor of the spot's best size (M = best)
export const SIZE_PRESETS = [['XS', 0.5], ['S', 0.75], ['M', 1], ['L', 1.5], ['XL', 2]];
export const CM_RANGE = { tshirt: [4, 24], hanky: [3, 14] };
export const HANKY_BEST_CM = 5;

// Gallery designs on the home screen: cut out of Dan's 15 reference photos (public/designs/).
// Tapping one puts it straight on the T-shirt (no upload or style step). tag = style family filter.
// Bump IMG_V whenever design images change, so browsers and the Claude preview don't show cached old ones.
const IMG_V = 3;
export const GALLERY = [
  { id: 'cocktails', title: 'Cocktail trio', artist: 'meena', style: 'Thread painting', tag: 'Thread painting', img: `designs/cocktails.webp?v=${IMG_V}`, w: 448, h: 480, looks: 'paint' },
  { id: 'giraffe', title: 'Peeking giraffe', artist: 'meena', style: 'Cartoon fill', tag: 'Cartoon fill', img: `designs/giraffe.webp?v=${IMG_V}`, w: 456, h: 480 },
  { id: 'mountains', title: 'Mountains and moon', artist: 'farah', style: 'Line art · Minimal + accent', tag: 'Line art', img: `designs/mountains.webp?v=${IMG_V}`, w: 480, h: 344, looks: 'line-accent' },
  { id: 'shell', title: 'Beaded seashell', artist: 'lakshmi', style: 'Beadwork · Full fill', tag: 'Beadwork', img: `designs/shell.webp?v=${IMG_V}`, w: 480, h: 420 },
  { id: 'am-pm', title: 'AM / PM', artist: 'farah', style: 'Line art · Doodle sketch', tag: 'Line art', img: `designs/am-pm.webp?v=${IMG_V}`, w: 477, h: 480, looks: 'line-doodle' },
  { id: 'birds', title: 'Birds on a branch', artist: 'lakshmi', style: 'Thread painting', tag: 'Thread painting', img: `designs/birds.webp?v=${IMG_V}`, w: 254, h: 480 },
  { id: 'pines', title: 'Three pines', artist: 'lakshmi', style: 'Line art · Brush stroke', tag: 'Line art', img: `designs/pines.webp?v=${IMG_V}`, w: 480, h: 354, looks: 'line-doodle' },
  { id: 'world-map', title: 'World map, one line', artist: 'kavita', style: 'Line art · Single line', tag: 'Line art', img: `designs/world-map.webp?v=${IMG_V}`, w: 480, h: 360 },
  { id: 'coffee-drip', title: 'Coffee drip', artist: 'kavita', style: 'Line art · Doodle sketch', tag: 'Line art', img: `designs/coffee-drip.webp?v=${IMG_V}`, w: 300, h: 480, looks: 'line-doodle' },
  { id: 'dove', title: 'Dove of peace', artist: 'lakshmi', style: 'Line art · Single line', tag: 'Line art', img: `designs/dove.webp?v=${IMG_V}`, w: 455, h: 480 },
  { id: 'flamingo', title: 'Beaded flamingo', artist: 'meena', style: 'Beadwork · Full fill', tag: 'Beadwork', img: `designs/flamingo.webp?v=${IMG_V}`, w: 338, h: 480 },
  { id: 'heart', title: 'Heart rings', artist: 'farah', style: 'Beadwork · Outline rings', tag: 'Beadwork', img: `designs/heart.webp?v=${IMG_V}`, w: 480, h: 470 },
  { id: 'snowflake', title: 'Beaded snowflake', artist: 'kavita', style: 'Beadwork · Motif', tag: 'Beadwork', img: `designs/snowflake.webp?v=${IMG_V}`, w: 437, h: 480 },
  { id: 'evil-eye', title: 'Evil eye with flowers', artist: 'meena', style: 'Beadwork · Full fill', tag: 'Beadwork', img: `designs/evil-eye.webp?v=${IMG_V}`, w: 480, h: 456 },
  { id: 'pink-cocktail', title: 'Beaded cocktail patch', artist: 'meena', style: 'Beadwork · Full fill', tag: 'Beadwork', img: `designs/pink-cocktail.webp?v=${IMG_V}`, w: 418, h: 480 },
];

// Designs with "looks" have one picture per style (designs/<id>/<style id>.webp, made by Dan in Gemini).
// Tapping them opens the Style screen on that look; the others go straight to the T-shirt.
export const galleryLook = (g, style) => (g?.looks && STYLES.some((x) => x.id === style) ? `designs/${g.id}/${style}.webp?v=${IMG_V}` : g?.img);

export const GALLERY_FILTERS = ['All', 'Line art', 'Cartoon fill', 'Thread painting', 'Beadwork'];

export const OCCASIONS = ['Birthday', 'Wedding', 'Festival', 'Gift', 'Just because'];
export const BUDGETS = ['Under ₹1,000', '₹1,000–2,000', '₹2,000+'];
export const SUPPLY = { tshirt: ["I'll send mine", 'Artist provides'], hanky: ["I'll send mine", 'Artist provides'] };

// What each artist replies with, per test scenario (set in Prototype settings)
export const REPLIES = {
  change: { tag: 'Suggested a change', tagBg: '#FFF4E5', tagFg: '#8A4B00', price: '₹1,400', date: '6 Jan 2027', note: 'Make the name a little bigger so the letters stitch cleanly.', noteGallery: 'Make the design 2 cm bigger so the details stitch cleanly.' },
  accept: { tag: 'Accepted', tagBg: '#E8F3EC', tagFg: '#1E6B3E', price: '₹1,300', date: '4 Jan 2027', note: 'Lovely design, happy to stitch it as it is.' },
  decline: { tag: "Can't take this one", tagBg: '#FBEDEA', tagFg: '#9E2A2B', note: 'Sorry, I am fully booked until February. Please try another artist.' },
};
