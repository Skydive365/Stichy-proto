import { go } from '../store.jsx';
import { Logo } from '../components/Logo.jsx';

// Landing / hero (Dan, 2026-12-19), from /mnt/project-files/brand/screens/Hero.dc.html.
// Dan's 5 stills of the same model in 5 beaded outfits, with the baked-in title cropped off (top 230 px of 828 x 1794).
// Outfits switch INSTANTLY every 2.2 s (Dan: no crossfade). Pure CSS, no image APIs.
const LOOKS = ['look-1', 'look-2', 'look-3', 'look-4', 'look-5'];

export default function Landing() {
  return (
    <div className="poster">
      <div className="poster-stage">
        <div className="poster-looks" role="img" aria-label="A smiling woman wearing five hand-beaded outfits, one after another">
          {LOOKS.map((id, i) => (
            <img key={id} src={`landing/${id}.webp?v=2`} alt="" className="poster-look" style={{ animationDelay: `${(i * 2.2).toFixed(1)}s` }} decoding="async" />
          ))}
        </div>
        <div className="poster-fade-top" aria-hidden="true" />
        <div className="poster-fade-bottom" aria-hidden="true" />
        <header className="poster-top"><Logo height={56} gap={14} /></header>
        <main className="poster-copy">
          <h1 className="poster-title">Make it. Stitch it.<br /><em>Wear it!</em></h1>
          <p className="poster-sub">Turn any photo into real embroidery.</p>
          <button type="button" className="poster-cta" onClick={() => go('home')}>Let's make one</button>
        </main>
      </div>
    </div>
  );
}
