import { useEffect } from 'react';
import { ARTISTS, BEST_SPOT, GALLERY, ITEM_COLOURS, SHIRT_SIZES } from '../data.js';
import { go, useStore } from '../store.jsx';
import { OrderMockup } from '../components/Mockup.jsx';
import { Avatar, Chips, Header } from '../components/ui.jsx';

// Order an artist-made design straight from the home gallery
export default function GalleryDesign({ id }) {
  const { s, set } = useStore();
  const g = GALLERY.find((x) => x.id === id) || GALLERY[0];
  const artist = ARTISTS.find((a) => a.id === g.artist);

  useEffect(() => {
    if (s.flow !== 'gallery' || s.galleryId !== g.id) {
      set({
        flow: 'gallery', galleryId: g.id, artistId: g.artist, declined: [], content: g.hasName ? 'both' : 'image',
        name: g.name || '', colour: g.id === 'wave' ? 'navy' : 'white', side: 'front', zone: BEST_SPOT[s.item].zone, cm: null,
        status: 'draft', version: 1, revising: false, nameBig: false,
      });
    }
  }, [g.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const setItem = (item) => set({ item, side: 'front', zone: BEST_SPOT[item].zone, cm: null, colour: g.id === 'wave' ? (item === 'tshirt' ? 'navy' : 'sky') : 'white' });
  const ready = s.flow === 'gallery' && s.galleryId === g.id;

  return (
    <div className="screen">
      <Header title={g.title} back="home" />
      <div className="tile" style={{ flex: 1, minHeight: 220, margin: '14px 16px 0' }}>
        {ready && <OrderMockup s={s} />}
      </div>
      <div style={{ padding: '14px 20px 0', display: 'flex', alignItems: 'center', gap: 12, flex: 'none' }}>
        <Avatar artist={artist} size={40} />
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>{artist.name} · {g.style}</span>
          <span style={{ fontSize: 13, color: '#5D5D6B' }}>{artist.city}</span>
        </span>
        <span style={{ fontSize: 15, fontWeight: 600 }}>{g.price}</span>
      </div>
      <div style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 14, flex: 'none' }}>
        <Chips wide label="Item" value={s.item} onChange={setItem} options={[{ id: 'tshirt', label: 'T-shirt' }, { id: 'hanky', label: 'Handkerchief' }]} />
        <div role="radiogroup" aria-label="Colour" style={{ display: 'flex', gap: 14 }}>
          {ITEM_COLOURS[s.item].map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={s.colour === c.id} aria-label={c.label} className={'swatch' + (s.colour === c.id ? ' on' : '')} style={{ background: c.fill }} onClick={() => set({ colour: c.id })} />
          ))}
        </div>
        {s.item === 'tshirt' && (
          <Chips wide label="T-shirt size" value={s.size} onChange={(v) => set({ size: v })} options={Object.keys(SHIRT_SIZES)} />
        )}
        {g.hasName && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="label" style={{ flex: 'none' }}>Name</span>
            <input className="input" value={s.name} maxLength={14} onChange={(e) => set({ name: e.target.value })} style={{ height: 44 }} />
          </label>
        )}
      </div>
      <div style={{ margin: '28px 16px 24px', display: 'flex', gap: 10, flex: 'none' }}>
        <button type="button" className="btn outline" style={{ flex: 1 }} onClick={() => go('garment')}>Change placement</button>
        <button type="button" className="btn sm" style={{ flex: 1 }} disabled={g.hasName && !s.name.trim()} onClick={() => go('details')}>Order from {artist.name}</button>
      </div>
    </div>
  );
}
