import { useState } from 'react';
import { ARTISTS, GALLERY, GALLERY_FILTERS } from '../data.js';
import { go, useStore } from '../store.jsx';
import { GalleryArt } from '../components/Art.jsx';
import { Drawer, Icon, Chips } from '../components/ui.jsx';

const artistName = (id) => ARTISTS.find((a) => a.id === id).name;

// Every path follows the canvas order: What are you making? -> What goes on it? -> Add your image
// -> Choose a style -> See it on your T-shirt -> Order details -> Review -> Choose your artist -> ...
export const startFlow = (set) => {
  set({ flow: 'create', galleryId: null, status: 'draft', version: 1, revising: false, nameBig: false, declined: [],
    item: 'tshirt', content: 'both', photo: 'none', photoUrl: null, check: null, photoRetaken: false, name: 'Aai', style: 'cartoon', colour: 'white', size: 'M',
    side: 'front', zone: 'left', cm: null, stylesReady: false, history: [] });
  go('item');
};

function Card({ g }) {
  const { set } = useStore();
  return (
    <button type="button" onClick={() => startFlow(set)} style={{ all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ height: g.h, background: g.bg, border: g.border ? '1px solid #ECEBF1' : 'none', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <GalleryArt id={g.id} width={g.id === 'wave' ? '100%' : '80%'} height={g.id === 'wave' ? '100%' : '80%'} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 2px' }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{g.title}</span>
        <span style={{ fontSize: 12, color: '#5D5D6B' }}>{artistName(g.artist)} · {g.style}</span>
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
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontFamily: 'var(--head)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Stichy</span>
          <span style={{ fontSize: 13, color: '#5D5D6B' }}>Hand embroidery, designed by you</span>
        </div>
        <button type="button" className="icon-btn ring" aria-label="Search designs" onClick={() => setPanel('search')}><Icon name="search" /></button>
        <button type="button" className="icon-btn ring" aria-label="Profile and prototype settings" onClick={() => setPanel('settings')}><Icon name="user" /></button>
      </header>

      <div className="hs" style={{ display: 'flex', gap: 8, padding: '10px 20px 14px', overflowX: 'auto', flex: 'none' }}>
        {GALLERY_FILTERS.map((l) => (
          <button key={l} type="button" aria-pressed={l === filter} onClick={() => setFilter(l)}
            style={{ flex: 'none', height: 36, padding: '0 16px', borderRadius: 18, fontSize: 14, fontWeight: 500, ...(l === filter ? { background: '#16161D', color: '#FFFFFF', border: '1px solid #16161D' } : { background: '#FFFFFF', color: '#16161D', border: '1px solid #E4E3EA' }) }}>{l}</button>
        ))}
      </div>

      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '0 20px 120px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '2px 0 12px' }}>
          <h1 style={{ fontFamily: 'var(--head)', margin: 0, fontSize: 18, fontWeight: 700 }}>From our artists</h1>
          {list.length > 0 && <span style={{ fontSize: 12, color: '#5D5D6B' }}>Tap to send to the artist</span>}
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

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: 'linear-gradient(rgba(255,255,255,0),#FFFFFF 55%)', pointerEvents: 'none' }} />
      <button type="button" className="btn" onClick={startOwn}
        style={{ position: 'absolute', left: 20, right: 20, bottom: 28, width: 'auto', boxShadow: '0 10px 24px rgba(15,94,99,.32)' }}>
        <Icon name="plus" sw={2.4} />Create my own design
      </button>

      {panel === 'search' && (
        <Drawer title="Search designs" onClose={() => { setPanel(null); setQ(''); }} top={64}>
          <div style={{ padding: '14px 20px 0' }}>
            <input className="input" autoFocus placeholder="Try rose, name, sashiko" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search designs" />
          </div>
          <div className="hs" style={{ flex: 1, overflowY: 'auto', padding: '12px 20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.trim() && found.length === 0 && (
              <div className="empty"><span className="h-lg">Nothing matches “{q}”</span><span>Try another word, or create your own design.</span></div>
            )}
            {found.map((g) => (
              <button key={g.id} type="button" onClick={() => startFlow(set)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 8, borderRadius: 16, border: '1.5px solid #ECEBF1', background: '#FFFFFF', textAlign: 'left' }}>
                <span style={{ width: 56, height: 56, borderRadius: 12, background: g.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flex: 'none' }}><GalleryArt id={g.id} width="80%" height="80%" /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 15, fontWeight: 600 }}>{g.title}</span><span style={{ fontSize: 13, color: '#5D5D6B' }}>{artistName(g.artist)} · {g.style}</span></span>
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
