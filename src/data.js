// All the prototype's content lives here, so you can change words, prices,
// artists and phone numbers without touching the screens.

export const COLORS = {
  peacock: '#0F5E63',
  marigold: '#E8A33D',
  ivory: '#FFFDF7',
  ink: '#16161D',
  muted: '#5D5D6B',
  line: '#D9D8E2',
  soft: '#F6F3EB',
};

// Artists. `whatsapp` is a placeholder number in international format
// with no + or spaces (e.g. 919812345678). Replace with real numbers.
export const ARTISTS = [
  { id: 'meena', name: 'Meena', city: 'Pune', styles: 'Flat colour, Outline', price: 'from ₹1,200', bg: '#E3F0EF', fg: '#0F5E63', whatsapp: '910000000001' },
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
      { id: 'left', label: 'Left chest', cx: 194, cy: 110 },
      { id: 'centre', label: 'Centre', cx: 150, cy: 160 },
      { id: 'right', label: 'Right chest', cx: 106, cy: 110 },
      { id: 'sleeve', label: 'Sleeve', cx: 246, cy: 118 },
    ],
    back: [
      { id: 'neck', label: 'Below collar', cx: 150, cy: 70 },
      { id: 'upper', label: 'Upper back', cx: 150, cy: 120 },
      { id: 'centreb', label: 'Centre back', cx: 150, cy: 190 },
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
export const CM_RANGE = { tshirt: [5, 24], hanky: [3, 14] };
export const HANKY_BEST_CM = 5;

// Gallery designs on the home screen
export const GALLERY = [
  { id: 'rose', title: 'Rose for Aai', artist: 'meena', style: 'Flat colour', tag: 'Florals', bg: '#FFFFFF', h: 206, border: true, price: '₹1,400', hasName: true, name: 'Aai' },
  { id: 'riya', title: 'Your name, hand-written', artist: 'kavita', style: 'Outline', tag: 'Names', bg: '#FFFFFF', h: 132, border: true, price: '₹900', hasName: true, name: 'Riya' },
  { id: 'wave', title: 'Wave sleeve', artist: 'farah', style: 'Sashiko', tag: 'Florals', bg: '#22305E', h: 150, price: '₹1,100' },
  { id: 'cat', title: 'Pet portrait', artist: 'meena', style: 'One colour', tag: 'Pet portraits', bg: '#FFF7F5', h: 196, border: true, price: '₹1,500' },
  { id: 'heart', title: 'Pearl heart', artist: 'kavita', style: 'Outline + pearls', tag: 'Florals', bg: '#F3F2FA', h: 170, border: true, price: '₹1,300' },
  { id: 'chikan', title: 'Chikan rose', artist: 'lakshmi', style: 'Chikankari', tag: 'Florals', bg: '#D8D2C6', h: 190, price: '₹2,400' },
];

export const GALLERY_FILTERS = ['All', 'Names', 'Pet portraits', 'Florals', 'Wedding', 'Baby'];

export const OCCASIONS = ['Birthday', 'Wedding', 'Festival', 'Gift', 'Just for me'];
export const BUDGETS = ['Under ₹1,000', '₹1,000–2,000', '₹2,000+'];
export const SUPPLY = { tshirt: ["I'll send mine", 'Artist provides'], hanky: ["I'll send mine", 'Artist provides'] };

// What each artist replies with, per test scenario (set in Prototype settings)
export const REPLIES = {
  change: { tag: 'Suggested a change', tagBg: '#FFF4E5', tagFg: '#8A4B00', price: '₹1,400', date: '6 Jan 2027', note: 'Make the name a little bigger so the letters stitch cleanly.' },
  accept: { tag: 'Accepted', tagBg: '#E8F3EC', tagFg: '#1E6B3E', price: '₹1,300', date: '4 Jan 2027', note: 'Lovely design, happy to stitch it as it is.' },
  decline: { tag: "Can't take this one", tagBg: '#FBEDEA', tagFg: '#9E2A2B', note: 'Sorry, I am fully booked until February. Please try another artist.' },
};
