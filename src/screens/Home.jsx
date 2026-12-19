import { useState } from 'react';
import { GALLERY, GALLERY_FILTERS } from '../data.js';
import { go, useStore } from '../store.jsx';
import { Drawer, Icon, Chips } from '../components/ui.jsx';
import { Logo } from '../components/Logo.jsx';


// Every path follows the canvas order: What are you making? -> What goes on it? -> Add your image
// -> Choose a style -> See it on your T-shirt -> Order details -> Review -> Choose your artist -> ...
export const startFlow = (set) => {
  set({ flow: 'create', galleryId: null, status: 'draft', version: 1, revising: false, nameBig: false, declined: [],
    item: 'tshirt', content: 'both', photo: 'none', photoUrl: null, check: null, photoRetaken: false, name: 'Aai', style: 'cartoon', colour: 'white', size: 'M',
    side: 'front', zone: 'left', cm: null, stylesReady: false, history: [] });
  go('item');
};

// A gallery design goes straight onto the T-shirt: no upload or style step (Dan, 2026-12-19)
export const startGallery = (set, g) => {
  set({ flow: 'gallery', galleryId: g.id, status: 'draft', version: 1, revising: false, nameBig: false, declined: [],
    item: 'tshirt', content: 'image', photo: 'none', photoUrl: null, check: null, photoRetaken: false, style: g.looks || 'cartoon', colour: 'white', size: 'M',
    side: 'front', zone: 'left', cm: null, pos: null, stylesReady: true, history: [] });
  go(g.looks ? 'style' : 'garment'); // designs with a look per style open the Style screen first
};

// Where each design sits on the card's tee (viewBox units; default = 104 wide, centre chest).
// Dan 2026-12-19: these were too big, so 40% smaller; small motifs moved to the left chest.
const SPOT = {
  shell: { s: 62, cx: 194, cy: 112 },
  cocktails: { s: 62, cx: 150, cy: 120 },
  'am-pm': { s: 62, cx: 150, cy: 120 },
  heart: { s: 62, cx: 194, cy: 110 },
  flamingo: { s: 62, cx: 194, cy: 116 },
  snowflake: { s: 62, cx: 194, cy: 110 },
  'evil-eye': { s: 62, cx: 194, cy: 108 },
  'pink-cocktail': { s: 62, cx: 194, cy: 114 },
};

function Card({ g }) {
  const sp = SPOT[g.id] || { s: 104, cx: 150, cy: 144 };
  const { set } = useStore();
  return (
    <button type="button" onClick={() => startGallery(set, g)} style={{ all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Each design shown on Dan's white tee photo (Dan, 2026-12-19) */}
      <div style={{ aspectRatio: '4 / 5', borderRadius: 18, overflow: 'hidden', background: '#E9E4DC' }}>
        <svg viewBox="22 10 256 320" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: '100%' }} role="img" aria-label={`${g.title} on a T-shirt`}>
          <image href="images/tshirt.jpg" x="0" y="-2.3" width="300" height="335.2" preserveAspectRatio="none" />
          <image href={g.img} x={sp.cx - sp.s / 2} y={sp.cy - sp.s / 2} width={sp.s} height={sp.s} preserveAspectRatio="xMidYMid meet" />
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 2px' }}>
        <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.016em' }}>{g.title}</span>
        <span style={{ fontSize: 13, color: '#4E4566' }}>{g.style}</span>
      </div>
    </button>
  );
}

export default function Home() {
  const { s, set, reset } = useStore();
  const [filter, setFilter] = useState('All');
  const [panel, setPanel] = useState(null); // 'settings' | 'search'
  const [q, setQ] = useState('');
  const list = GALLERY.filter((g) => filter === 'All' || g.tag === filter);
  const left = list.filter((_, i) => i % 2 === 0), right = list.filter((_, i) => i % 2 === 1);
  const found = GALLERY.filter((g) => q.trim() && (g.title + ' ' + g.style + ' ' + g.tag).toLowerCase().includes(q.trim().toLowerCase()));
  const startOwn = () => startFlow(set);

  return (
    <div className="screen">
      <header style={{ padding: '20px 20px 8px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Logo height={40} style={{ alignSelf: 'flex-start' }} />
        </div>
        <button type="button" className="icon-btn ring" aria-label="Search designs" onClick={() => setPanel('search')}><Icon name="search" /></button>
        <button type="button" className="icon-btn ring" aria-label="Profile and prototype settings" onClick={() => setPanel('settings')}><Icon name="user" /></button>
      </header>

      <div className="hs" style={{ display: 'flex', gap: 8, padding: '10px 20px 14px', overflowX: 'auto', flex: 'none' }}>
        {GALLERY_FILTERS.map((l) => (
          <button key={l} type="button" aria-pressed={l === filter} onClick={() => setFilter(l)} className={`chip${l === filter ? ' on' : ''}`}>{l}</button>
        ))}
      </div>

      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '0 20px 120px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '2px 0 12px' }}>
          <h1 style={{ fontFamily: 'var(--head)', margin: 0, fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em' }}>From our artists</h1>
          {list.length > 0 && <span style={{ fontSize: 13, color: '#4E4566' }}>Tap to try it on</span>}
        </div>
        {list.length === 0 ? (
          <div className="empty">
            <span className="h-lg">No {filter.toLowerCase()} designs yet</span>
            <span>Create your own and an artist will stitch it.</span>
            <button type="button" className="chip on" onClick={() => setFilter('All')}>See all designs</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>{left.map((g) => <Card key={g.id} g={g} />)}</div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>{right.map((g) => <Card key={g.id} g={g} />)}</div>
          </div>
        )}
      </div>

      <div className="frost-bar">
        <button type="button" className="btn" onClick={startOwn}><Icon name="plus" sw={2} />Create my own design</button>
      </div>

      {panel === 'search' && (
        <Drawer title="Search designs" onClose={() => { setPanel(null); setQ(''); }} top={64}>
          <div style={{ padding: '14px 20px 0' }}>
            <input className="input" autoFocus placeholder="Try flamingo, beadwork, line art" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search designs" />
          </div>
          <div className="hs" style={{ flex: 1, overflowY: 'auto', padding: '12px 20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.trim() && found.length === 0 && (
              <div className="empty"><span className="h-lg">Nothing matches “{q}”</span><span>Try another word, or create your own design.</span></div>
            )}
            {found.map((g) => (
              <button key={g.id} type="button" onClick={() => startGallery(set, g)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 8, borderRadius: 18, border: '1px solid #F5E3D8', background: '#FFFFFF', textAlign: 'left' }}>
                <span style={{ width: 56, height: 56, borderRadius: 12, background: '#FFE6D8', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flex: 'none', padding: 6, boxSizing: 'border-box' }}><img src={g.img} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 15, fontWeight: 600 }}>{g.title}</span><span style={{ fontSize: 13, color: '#4E4566' }}>{g.style}</span></span>
              </button>
            ))}
          </div>
        </Drawer>
      )}

      {panel === 'settings' && (
        <Drawer title="Prototype settings" onClose={() => setPanel(null)} closeIcon="check">
          <div style={{ padding: '16px 20px 24px', display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="label">First artist reply</span>
              <Chips label="First artist reply" value={s.settings.reply} onChange={(v) => set({ settings: { ...s.settings, reply: v } })}
                options={[{ id: 'change', label: 'Suggests a change' }, { id: 'accept', label: 'Accepts' }, { id: 'decline', label: 'Declines' }]} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="label">Photo check</span>
              <Chips label="Photo check" value={s.settings.photo} onChange={(v) => set({ settings: { ...s.settings, photo: v } })}
                options={[{ id: 'auto', label: 'Real brightness check' }, { id: 'dark', label: 'First photo too dark' }]} />
            </div>
            <button type="button" className="btn ghost" onClick={() => { reset(); setPanel(null); go('home'); }}>Start over</button>
          </div>
        </Drawer>
      )}
    </div>
  );
}
