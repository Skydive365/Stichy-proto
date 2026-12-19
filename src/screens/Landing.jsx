import { go } from '../store.jsx';
import { Art } from '../components/Art.jsx';

// Landing page: a minimal poster (Dan, 2026-12-19). One illustration, one line, one button.
// Pattern from current welcome screens on Mobbin: centred illustration, short headline, single pill CTA.

// An embroidery hoop with the sample rose stitched in it, and a needle trailing marigold thread
function Hoop() {
  return (
    <svg className="poster-hoop" viewBox="0 0 400 400" role="img" aria-label="Embroidery hoop with a hand-stitched rose">
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E7BE86" /><stop offset="1" stopColor="#B98446" /></linearGradient>
        <pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h6M3 0v6" stroke="#EFE8DA" strokeWidth=".6" /></pattern>
      </defs>
      {/* thread: running stitches curling out of the hoop */}
      <path d="M318 300C372 340 380 380 330 392C280 404 250 360 200 384C160 403 110 398 70 380" fill="none" stroke="#E8A33D" strokeWidth="3.2" strokeDasharray="10 7" strokeLinecap="round" />
      {/* clamp at the top */}
      <rect x="186" y="22" width="28" height="22" rx="5" fill="#B98446" /><rect x="180" y="14" width="40" height="10" rx="5" fill="#8A5E2E" />
      {/* hoop + fabric */}
      <circle cx="200" cy="200" r="160" fill="#FFFFFF" />
      <circle cx="200" cy="200" r="160" fill="url(#weave)" />
      <circle cx="200" cy="200" r="164" fill="none" stroke="url(#wood)" strokeWidth="16" />
      <circle cx="200" cy="200" r="152" fill="none" stroke="#000" strokeOpacity=".06" strokeWidth="6" />
      <Art style="paint" name="Aai" content="both" x="105" y="92" width="190" height="200" />
      {/* needle, resting on the hoop where the thread comes out */}
      <g transform="rotate(38 336 318)"><rect x="333" y="282" width="6" height="74" rx="3" fill="#A7B0B3" /><ellipse cx="336" cy="291" rx="1.4" ry="4.5" fill="#FFFDF7" /></g>
    </svg>
  );
}

// Little style "swatches" floating around the hoop, like stickers
const STICKERS = [
  ['line-doodle', 'poster-sticker s1'],
  ['bead-fill', 'poster-sticker s2'],
  ['cartoon', 'poster-sticker s3'],
];

export default function Landing() {
  return (
    <div className="poster">
      <header className="poster-top">
        <span className="poster-logo">Stichy</span>
      </header>
      <main className="poster-main">
        <div className="poster-art">
          <Hoop />
          {STICKERS.map(([st, cls]) => (
            <span key={st} className={cls} aria-hidden="true"><Art style={st} name="" content="image" width="100%" height="100%" /></span>
          ))}
        </div>
        <h1 className="poster-title">Design it.<br /><em>We'll stitch it.</em></h1>
        <p className="poster-sub">Create your own design and get it hand-made by your favourite embroidery artist.</p>
        <button type="button" className="poster-cta" onClick={() => go('home')}>Start creating</button>
      </main>
    </div>
  );
}
