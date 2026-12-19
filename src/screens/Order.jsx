import { StitchLoader } from '../components/StitchLoader.jsx';
import { useEffect, useRef, useState } from 'react';
import { ARTISTS, GALLERY, ITEM_COLOURS, OCCASIONS, REPLIES } from '../data.js';
import { artistOf, autoCm, designCm, fmtDate, fmtTime, go, itemLabel, useStore } from '../store.jsx';
import { OrderMockup } from '../components/Mockup.jsx';
import { Art, GalleryArt } from '../components/Art.jsx';
import { Avatar, Chips, Drawer, Header, Icon, WhatsAppIcon } from '../components/ui.jsx';
import { colourName, itemLine, placementLabel, sendBrief, styleLabel } from '../send.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const CARD = { background: '#FFFFFF', border: '1px solid rgba(0,0,0,.06)', borderRadius: 20, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' };
const SUB = { fontSize: 14, color: '#4E4566' };
const CARD_ICONS = {
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  tee: 'M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 01-8 0z',
  note: 'M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h5',
};
function CardHead({ icon, bg, fg, title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 12, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={CARD_ICONS[icon]} /></svg>
      </span>
      <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, letterSpacing: '-0.01em' }}>{title}</h2>
    </div>
  );
}
const sizeStyle = (on) => ({
  flex: 1, minWidth: 0, height: 48, borderRadius: 14, background: '#FFFFFF', fontSize: 15,
  ...(on ? { fontWeight: 600, color: '#D12F7A', border: '2px solid #D12F7A' } : { fontWeight: 400, color: '#1A1033', border: '1px solid #EBD5C8' }),
});

// iOS-style month grid, shown inside the "Need it by" bottom drawer
function DateGrid({ value, onPick }) {
  const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const base = 12 * today.getFullYear() + today.getMonth();
  const [sy, sm, sd] = (value || iso(today.getFullYear(), today.getMonth(), today.getDate())).split('-').map(Number);
  const [view, setView] = useState(Math.max(base, 12 * sy + (sm - 1)));
  const vy = Math.floor(view / 12), vm = view % 12;
  const first = new Date(vy, vm, 1).getDay(), days = new Date(vy, vm + 1, 0).getDate();
  const canPrev = view > base;
  const navBtn = { width: 44, height: 44, border: 'none', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 };
  return (
    <div style={{ padding: '0 12px', fontFamily: "-apple-system, 'SF Pro Text', system-ui, sans-serif" }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 6px 10px' }}>
          <span style={{ flex: 1, fontSize: 17, fontWeight: 600, color: '#1A1033', display: 'flex', alignItems: 'center', gap: 4 }}>
            {MONTHS[vm]} {vy}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D12F7A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </span>
          <button type="button" aria-label="Previous month" disabled={!canPrev} onClick={() => canPrev && setView(view - 1)} style={{ ...navBtn, color: canPrev ? '#D12F7A' : 'rgba(60,60,67,.3)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" aria-label="Next month" onClick={() => setView(view + 1)} style={{ ...navBtn, color: '#D12F7A' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
        <div aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', fontSize: 13, fontWeight: 600, color: 'rgba(60,60,67,.3)', paddingBottom: 6 }}>
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div role="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', rowGap: 2 }}>
          {Array.from({ length: first }, (_, i) => <span key={'e' + i} style={{ height: 44 }} />)}
          {Array.from({ length: days }, (_, i) => {
            const d = i + 1, dt = new Date(vy, vm, d);
            const past = dt < today, isToday = dt.getTime() === today.getTime(), on = sy === vy && sm - 1 === vm && sd === d;
            return (
              <button key={d} type="button" aria-label={`${d} ${MONTHS[vm]} ${vy}`} aria-pressed={on} disabled={past}
                onClick={() => onPick(iso(vy, vm, d))}
                style={{ height: 44, width: 44, justifySelf: 'center', border: 'none', borderRadius: 22, padding: 0, fontSize: 20,
                  ...(on ? { background: 'rgba(209,47,122,.14)', color: '#D12F7A', fontWeight: 600 }
                    : { background: 'transparent', fontWeight: 400, color: past ? 'rgba(60,60,67,.3)' : isToday ? '#D12F7A' : '#1A1033', cursor: past ? 'default' : 'pointer' }) }}>
                {d}
              </button>
            );
          })}
        </div>
    </div>
  );
}

// Bottom drawer used by the date and occasion fields (canvas OrderDetails-A)
function BottomSheet({ title, label, onClose, children }) {
  return (
    <>
      <div onClick={onClose} aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(26,16,51,.4)', zIndex: 20, animation: 'fadein .2s' }} />
      <div role="dialog" aria-modal="true" aria-label={label} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 21, background: '#FFFFFF', borderRadius: '28px 28px 0 0', boxShadow: '0 -8px 24px rgba(26,16,51,.12)', padding: '8px 0 56px', display: 'flex', flexDirection: 'column', animation: 'slideup .32s cubic-bezier(.32,.72,0,1)' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}><span style={{ width: 40, height: 4, borderRadius: 2, background: '#E5D9D1' }} /></div>
        <div style={{ display: 'flex', alignItems: 'center', padding: '8px 16px 8px 20px' }}>
          <h2 style={{ flex: 1, margin: 0, fontSize: 19, fontWeight: 800, letterSpacing: '-0.02em' }}>{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} style={{ width: 44, height: 44, borderRadius: 22, border: 'none', background: 'rgba(255,217,196,.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, color: '#1A1033' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
const GIFT = 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0';
const selectStyle = (open) => ({ height: 52, borderRadius: 14, border: open ? '2px solid #D12F7A' : '1px solid #EBD5C8', background: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', fontSize: 16, textAlign: 'left', color: '#1A1033', flex: 'none' });
const Down = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4E4566" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>;

// 8 · Order details (canvas version A: three cards)
export function Details() {
  const { s, set } = useStore();
  const [open, setOpen] = useState(null); // 'date' | 'occasion' | null
  const pickSize = (v) => set({ size: v, cm: s.cm ?? autoCm(s) }); // keep the design size the customer approved
  return (
    <div className="screen">
      <Header title="Order details" back="garment" />
      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '16px 20px 8px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <section style={CARD}>
          <CardHead icon="calendar" bg="#FFE3EE" fg="#D12F7A" title="When do you need it?" />
          <span style={SUB}>Need it by</span>
          <button type="button" onClick={() => setOpen('date')} aria-haspopup="dialog" aria-expanded={open === 'date'} style={selectStyle(open === 'date')}>
            <Icon name="calendar" color="#4E4566" />
            <span style={{ flex: 1 }}>{s.date ? fmtDate(s.date) : 'Pick a date'}</span>
            <Down />
          </button>
          <span style={SUB}>Occasion</span>
          <button type="button" onClick={() => setOpen('occasion')} aria-haspopup="dialog" aria-expanded={open === 'occasion'} aria-label={`Occasion: ${s.occasion}`} style={selectStyle(open === 'occasion')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4E4566" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={GIFT} /></svg>
            <span style={{ flex: 1 }}>{s.occasion}</span>
            <Down />
          </button>
        </section>
        {s.item === 'tshirt' && (
          <section style={CARD}>
            <CardHead icon="tee" bg="#E4E9FF" fg="#2747C9" title="Your T-shirt size" />
            <div role="radiogroup" aria-label="T-shirt size" style={{ display: 'flex', gap: 8 }}>
              {SIZES.map((z) => (
                <button key={z} type="button" role="radio" aria-checked={s.size === z} onClick={() => pickSize(z)} style={sizeStyle(s.size === z)}>{z}</button>
              ))}
            </div>
          </section>
        )}
        <section style={CARD}>
          <CardHead icon="note" bg="#FFE9DC" fg="#B4532A" title="Note for the artist" />
          <textarea aria-label="Note for the artist" placeholder="Anything the artist should know (optional)" value={s.notes} onChange={(e) => set({ notes: e.target.value })}
            style={{ height: 88, resize: 'none', borderRadius: 14, border: '1px solid #EBD5C8', background: '#FFFFFF', padding: '14px 16px', fontSize: 15, color: '#1A1033', boxSizing: 'border-box', width: '100%', fontFamily: 'inherit' }} />
        </section>
      </div>
      <button type="button" className="btn cta" disabled={!s.date} onClick={() => go('review')}>Review order</button>
      {open === 'date' && (
        <BottomSheet title="Need it by" label="Choose a date" onClose={() => setOpen(null)}>
          <DateGrid value={s.date} onPick={(v) => { set({ date: v }); setOpen(null); }} />
        </BottomSheet>
      )}
      {open === 'occasion' && (
        <BottomSheet title="Occasion" label="Choose an occasion" onClose={() => setOpen(null)}>
          <div role="radiogroup" aria-label="Occasion" style={{ display: 'flex', flexDirection: 'column', padding: '0 8px' }}>
            {OCCASIONS.map((o) => {
              const on = s.occasion === o;
              return (
                <button key={o} type="button" role="radio" aria-checked={on} onClick={() => { set({ occasion: o }); setOpen(null); }}
                  style={{ height: 56, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', border: 'none', borderRadius: 14, textAlign: 'left', fontSize: 16, flex: 'none', ...(on ? { background: '#FFF1F6', color: '#D12F7A', fontWeight: 600 } : { background: 'transparent', color: '#1A1033', fontWeight: 400 }) }}>
                  <span style={{ flex: 1 }}>{o}</span>
                  {on && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D12F7A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                </button>
              );
            })}
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

function BriefPreview({ s, height = 250, radius = 24 }) {
  return (
    <div className="tile" style={{ height, borderRadius: radius, flex: 'none' }}>
      <OrderMockup s={s} />
      <span className="tag" style={{ position: 'absolute', left: 12, bottom: 12, height: 26, fontSize: 12, fontWeight: 400, color: '#4E4566' }}>Concept preview, not finished work</span>
    </div>
  );
}


const ROW_ICONS = {
  brush: 'M18 3l3 3-9 9-4 1 1-4zM7 17c-1.5 0-3 1-3 3 1.5 0 4 0 5-1.5',
  tee: 'M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 01-8 0z',
  target: 'M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 2v3M12 19v3M2 12h3M19 12h3',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  note: 'M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h5',
};
const colourFill = (s) => (ITEM_COLOURS[s.item].find((c) => c.id === s.colour) || ITEM_COLOURS[s.item][0]).fill;
// "Your design" Edit: back to the Style step, or the T-shirt step for gallery designs without style looks
const designEditRoute = (s) => (s.flow === 'gallery' && !GALLERY.find((g) => g.id === s.galleryId)?.looks ? 'garment' : 'style');
function RowIcon({ icon }) {
  return (
    <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 10, background: '#F7F4F6', color: '#4E4566', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      {typeof icon === 'string'
        ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={ROW_ICONS[icon]} /></svg>
        : icon}
    </span>
  );
}
function ReviewRow({ icon, label, value, last }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 52 }}>
        <RowIcon icon={icon} />
        <span style={{ flex: 1, fontSize: 15, color: '#4E4566' }}>{label}</span>
        <span style={{ fontSize: 15, fontWeight: 600, textAlign: 'right', color: '#1A1033' }}>{value}</span>
      </div>
      {!last && <div style={{ height: 1, background: '#F5E3D8', marginLeft: 44 }} />}
    </>
  );
}
function ReviewCard({ title, onEdit, children }) {
  return (
    <section style={{ background: '#FFFFFF', border: '1px solid rgba(0,0,0,.06)', borderRadius: 20, padding: '12px 16px 4px', display: 'flex', flexDirection: 'column', flex: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', minHeight: 28 }}>
        <h2 style={{ flex: 1, margin: 0, fontSize: 15, fontWeight: 800, letterSpacing: '-0.01em' }}>{title}</h2>
        <button type="button" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}
          style={{ height: 44, margin: '-8px -8px -8px 0', padding: '0 8px', display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 600, color: '#D12F7A', background: 'none', border: 'none' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 4l4 4L9 19H5v-4z" /></svg>Edit
        </button>
      </div>
      {children}
    </section>
  );
}

// 9 · Review your brief (+ 10 · Choose your artist drawer)
export function Review({ query }) {
  const { s, set } = useStore();
  const [share, setShare] = useState(query.share === '1');
  const artist = artistOf(s);
  const presetArtist = s.revising;
  const available = ARTISTS.filter((a) => !s.declined.includes(a.id));
  useEffect(() => { // after a decline, preselect the first artist who is still available
    if (share && s.declined.includes(s.artistId) && available[0]) set({ artistId: available[0].id });
  }, [share]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen">
      <Header title={s.revising ? `Review version ${s.version}` : 'Review your order'} back={s.revising ? 'garment' : 'details'} />
      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '14px 16px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="tile" style={{ height: 176, borderRadius: 24, flex: 'none' }}>
          <OrderMockup s={s} crop />
          <span style={{ position: 'absolute', left: 12, bottom: 12, height: 28, padding: '0 12px', borderRadius: 9999, background: 'rgba(255,255,255,.85)', display: 'flex', alignItems: 'center', fontSize: 12, color: '#4E4566' }}>Concept preview, not finished work</span>
        </div>
        <ReviewCard title="Your design" onEdit={() => go(designEditRoute(s))}>
          <ReviewRow icon="brush" label="Style" value={styleLabel(s)} />
          <ReviewRow icon={<span style={{ width: 18, height: 18, borderRadius: 9, background: colourFill(s), boxShadow: 'inset 0 0 0 1.5px #D9C9BE' }} />} label={`${itemLabel(s)} colour`} value={colourName(s)} />
          {s.item === 'tshirt' && <ReviewRow icon="tee" label="Size" value={s.size} />}
          <ReviewRow icon="target" label="Placement" value={placementLabel(s)} last />
        </ReviewCard>
        <ReviewCard title="When" onEdit={() => go('details')}>
          <ReviewRow icon="calendar" label="Need it by" value={`${fmtDate(s.date)} · ${s.occasion}`} last />
        </ReviewCard>
        <ReviewCard title="Note for the artist" onEdit={() => go('details')}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '4px 0 10px' }}>
            <RowIcon icon="note" />
            <span style={{ flex: 1, fontSize: 15, lineHeight: 1.35, paddingTop: 6, color: s.notes ? '#1A1033' : '#4E4566', overflowWrap: 'anywhere' }}>{s.notes || 'No note'}</span>
          </div>
        </ReviewCard>
      </div>
      {presetArtist ? (
        <button type="button" className="btn cta" onClick={() => sendBrief(s, set)}><WhatsAppIcon />{s.revising ? `Send update to ${artist.name}` : `Send to ${artist.name} on WhatsApp`}</button>
      ) : (
        <button type="button" className="btn cta" onClick={() => setShare(true)}>Choose an artist</button>
      )}

      {share && (
        <Drawer title="Choose your artist" onClose={() => setShare(false)} maxHeight={640}>
          {s.declined.length > 0 && (
            <div style={{ margin: '12px 20px 0', padding: '10px 12px', borderRadius: 12, background: '#FFF4E5', color: '#8A4B00', fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}>
              <Icon name="info" size={16} color="#8A4B00" />{ARTISTS.find((a) => a.id === s.declined[s.declined.length - 1]).name} can’t take this one. Your brief is saved.
            </div>
          )}
          <div role="radiogroup" aria-label="Artists" className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 20px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ARTISTS.map((a) => {
              const off = s.declined.includes(a.id);
              const on = a.id === s.artistId && !off;
              return (
                <button key={a.id} type="button" role="radio" aria-checked={on} disabled={off} onClick={() => set({ artistId: a.id })}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 18, background: '#FFFFFF', textAlign: 'left', border: on ? '2px solid #D12F7A' : '1px solid #EBD5C8', opacity: off ? 0.5 : 1, cursor: off ? 'default' : 'pointer' }}>
                  <Avatar artist={a} />
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 16, fontWeight: on ? 700 : 500, color: on ? '#D12F7A' : '#1A1033' }}>{a.name}</span>
                    <span style={{ fontSize: 13, color: '#4E4566' }}>{a.city} · {a.styles}</span>
                  </span>
                  <span style={{ fontSize: 14, flex: 'none' }}>{off ? 'Not available' : a.price}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className="btn" disabled={!available.length} style={{ margin: '32px 20px 24px', width: 'auto' }} onClick={() => sendBrief(s, set)}>
            <WhatsAppIcon /><span>Chat with {artist.name} on WhatsApp</span>
          </button>
        </Drawer>
      )}
    </div>
  );
}

// 11 · Your order (timeline; the artist's side is simulated)
export function Status() {
  const { s, set } = useStore();
  const artist = artistOf(s);
  useEffect(() => {
    const ts = [];
    if (s.status === 'sent') ts.push(setTimeout(() => set({ status: 'opened', openedAt: Date.now() }), 2500));
    if (s.status === 'opened') ts.push(setTimeout(() => set({ status: 'replied', repliedAt: Date.now() }), 3000));
    return () => ts.forEach(clearTimeout);
  }, [s.status, set]);

  if (s.status === 'draft') {
    return (
      <div className="screen">
        <Header title="Your order" back="home" />
        <div className="empty" style={{ flex: 1 }}>
          <span className="h-lg">No order yet</span><span>Pick a design or create your own to send to an artist.</span>
          <button type="button" className="chip on" onClick={() => go('home')}>Go to designs</button>
        </div>
      </div>
    );
  }

  const order = ['sent', 'opened', 'replied', 'final', 'locked'];
  const at = s.status === 'locked' ? 4 : order.indexOf(s.status);
  const steps = [
    ['Brief sent' + (s.version > 1 ? ` · version ${s.version}` : ''), fmtTime(s.sentAt)],
    [`Opened by ${artist.name}`, fmtTime(s.openedAt)],
    [`${artist.name} replied`, fmtTime(s.repliedAt)],
    ['Final check', ''],
    ['Brief locked', ''],
  ];
  return (
    <div className="screen">
      <Header title="Your order" back="home" />
      <ol style={{ listStyle: 'none', margin: '28px 24px 0', padding: 0, position: 'relative', flex: 'none' }}>
        <span aria-hidden="true" style={{ position: 'absolute', left: 13, top: 14, bottom: 40, width: 2, background: '#F5E3D8' }} />
        {steps.map(([label, time], i) => {
          const done = i < at || (i === at && i === 4);
          const current = i === at && !done;
          const waiting = current && i < 2;
          return (
            <li key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', position: 'relative', paddingBottom: 26 }}>
              {done ? (
                <span style={{ width: 28, height: 28, borderRadius: 14, background: '#D12F7A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={16} sw={2.6} /></span>
              ) : current ? (
                <span style={{ width: 28, height: 28, borderRadius: 14, border: '2px solid #D12F7A', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><span style={{ width: 10, height: 10, borderRadius: 5, background: '#D12F7A' }} /></span>
              ) : (
                <span style={{ width: 28, height: 28, borderRadius: 14, border: '1px solid #EBD5C8', background: '#FFFFFF', flex: 'none' }} />
              )}
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 4 }}>
                <span style={{ fontSize: 15, fontWeight: current ? 700 : 400, color: i > at ? '#7A6F8C' : '#1A1033' }}>{label}</span>
                {(done || current) && time && <span style={{ fontSize: 13, color: '#4E4566' }}>{time}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      {(s.status === 'sent' || s.status === 'opened') && (
        <div style={{ margin: '0 24px', display: 'flex', alignItems: 'center', gap: 12, color: '#4E4566', fontSize: 14 }} aria-live="polite">
          <StitchLoader size={30} />
          <span>{s.status === 'sent' ? `Waiting for ${artist.name} to open your brief` : `${artist.name} is looking at your brief`}<span className="dots" /></span>
        </div>
      )}
      <div style={{ flex: 1 }} />
      {s.status === 'replied' && <button type="button" className="btn cta" onClick={() => go('reply')}>See reply</button>}
      {s.status === 'locked' && <button type="button" className="btn cta" onClick={() => go('locked')}>See locked brief</button>}
    </div>
  );
}

// 12 · Artist reply: suggests a change (compare), accepts, or declines
export function Reply() {
  const { s, set } = useStore();
  const artist = artistOf(s);
  const kind = s.replyKind || 'change';
  const r = REPLIES[kind];
  const [v, setV] = useState('artist');

  const decline = () => { set({ declined: [...new Set([...s.declined, s.artistId])], status: 'draft' }); go('review?share=1'); };
  const next = () => {
    // The artist's suggestion: a bigger name (own design) or a bigger design (gallery design)
    if (kind === 'change' && v === 'artist') set(s.flow === 'gallery' ? { cm: designCm(s) + 2, version: s.version + 1 } : { nameBig: true, version: s.version + 1 });
    go('final');
  };
  const compare = (id, label, big) => {
    const on = v === id;
    return (
      <button type="button" role="radio" aria-checked={on} onClick={() => setV(id)}
        style={{ flex: 1, padding: '8px 8px 10px', borderRadius: 20, background: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: 8, border: on ? '2px solid #D12F7A' : '1px solid #EBD5C8' }}>
        <span style={{ height: 150, borderRadius: 14, background: '#FFE6D8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {s.flow === 'gallery'
            ? <GalleryArt id={s.galleryId} style={s.style} width={big ? 130 : 96} height={big ? 136 : 100} />
            : <Art style={s.style} name={s.name} content={s.content} nameBig={big} viewBox="40 40 120 185" width="110" height="140" />}
        </span>
        <span style={{ fontSize: 14, fontWeight: on ? 700 : 400, color: on ? '#D12F7A' : '#1A1033' }}>{label}</span>
      </button>
    );
  };

  return (
    <div className="screen">
      <Header title={`${artist.name}’s reply`} back="status" />
      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 20px 0', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar artist={artist} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}><span style={{ fontSize: 16, fontWeight: 600 }}>{artist.name}</span><span style={{ fontSize: 13, color: '#4E4566' }}>{artist.city}</span></span>
          <span className="pill" style={{ background: r.tagBg, color: r.tagFg }}>{r.tag}</span>
        </div>
        {kind !== 'decline' && (
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="card" style={{ flex: 1 }}><span style={{ fontSize: 13, color: '#4E4566' }}>Price</span><span style={{ fontFamily: 'var(--head)', fontSize: 20, fontWeight: 800 }}>{r.price}</span></div>
            <div className="card" style={{ flex: 1 }}><span style={{ fontSize: 13, color: '#4E4566' }}>Ready by</span><span style={{ fontFamily: 'var(--head)', fontSize: 20, fontWeight: 800 }}>{r.date}</span></div>
          </div>
        )}
        <p style={{ margin: 0, padding: '14px 16px', borderRadius: 18, border: '1px solid #F5E3D8', fontSize: 15, lineHeight: 1.45 }}>“{kind === 'change' && s.flow === 'gallery' ? r.noteGallery : r.note}”</p>
        {kind === 'change' && s.content !== 'image' && (
          <div role="radiogroup" aria-label="Which version" style={{ display: 'flex', gap: 12 }}>
            {compare('mine', 'Your version', false)}
            {compare('artist', `${artist.name}’s change`, true)}
          </div>
        )}
        {kind === 'accept' && <BriefPreview s={s} height={200} radius={18} />}
      </div>
      {kind === 'decline' ? (
        <button type="button" className="btn cta" onClick={decline}>Choose another artist</button>
      ) : (
        <button type="button" className="btn cta" onClick={next}>{kind === 'accept' ? 'Continue to final check' : v === 'artist' ? 'Accept change' : 'Keep my version'}</button>
      )}
    </div>
  );
}

// 13 · Final check: tick every line before locking
export function Final() {
  const { s, set } = useStore();
  const [done, setDone] = useState({});
  const checks = [
    s.content !== 'image' && s.name ? ['spell', 'Name spelling', s.name] : null,
    ['colour', 'Colours', styleLabel(s)],
    ['place', 'Placement', placementLabel(s)],
    s.item === 'tshirt' ? ['size', 'T-shirt size', s.size] : ['item', 'Handkerchief', itemLine(s).split(' · ')[1]],
  ].filter(Boolean);
  const all = checks.every(([k]) => done[k]);
  const lock = () => { set({ status: 'locked', revising: false, lockedAt: Date.now() }); go('locked'); };
  return (
    <div className="screen">
      <Header title="Final check" back="reply" />
      <div className="tile" style={{ flex: 1, minHeight: 0, margin: '12px 16px 0', borderRadius: 24 }}><OrderMockup s={s} /></div>
      <div role="group" aria-label="Check before locking" style={{ margin: '16px 20px 0', display: 'flex', flexDirection: 'column', flex: 'none' }}>
        {checks.map(([k, label, value]) => {
          const on = !!done[k];
          return (
            <button key={k} type="button" role="checkbox" aria-checked={on} onClick={() => setDone({ ...done, [k]: !on })}
              style={{ minHeight: 52, border: 'none', borderTop: '1px solid #F5E3D8', background: '#FFFFFF', padding: '0 4px', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', ...(on ? { background: '#D12F7A', border: '1px solid #D12F7A' } : { background: '#FFFFFF', border: '1px solid #C9C8D3' }) }}>
                <Icon name="check" size={16} sw={2.6} color="#FFFFFF" />
              </span>
              <span style={{ flex: 1, fontSize: 15 }}>{label}</span>
              <span style={{ fontSize: 14, color: '#4E4566', textAlign: 'right' }}>{value}</span>
            </button>
          );
        })}
      </div>
      <button type="button" className="btn cta" style={{ marginTop: 24 }} disabled={!all} onClick={lock}><Icon name="lock" />Lock my brief</button>
    </div>
  );
}

// 14 · Brief locked (+ change after lock -> new version)
export function Locked() {
  const { s, set } = useStore();
  const artist = artistOf(s);
  const r = REPLIES[s.replyKind === 'accept' ? 'accept' : 'change'];
  const [ask, setAsk] = useState(false);
  const change = () => { set({ revising: true, version: s.version + 1, status: 'draft', nameBig: s.nameBig }); go('garment'); };
  return (
    <div className="screen">
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '56px 20px 0', gap: 14, overflowY: 'auto' }} className="hs">
        <span style={{ width: 72, height: 72, borderRadius: 36, background: '#FCE1EC', color: '#D12F7A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="lockBig" size={34} sw={1.8} /></span>
        <span style={{ fontFamily: 'var(--head)', fontSize: 24, fontWeight: 800 }}>Brief locked</span>
        <span style={{ fontSize: 14, color: '#4E4566' }}>Version {s.version} · {fmtTime(s.lockedAt).split(',')[0]} {new Date(s.lockedAt || Date.now()).getFullYear()}</span>
        <div style={{ marginTop: 14, width: '100%', padding: 12, borderRadius: 20, border: '1px solid #F5E3D8', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="tile" style={{ height: 220, borderRadius: 14 }}><OrderMockup s={s} /></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px', fontSize: 14 }}><span style={{ color: '#4E4566' }}>{artist.name} · {r.price}</span><span>Ready by {r.date}</span></div>
        </div>
        <button type="button" className="textlink" onClick={() => setAsk(true)}>Need a change?</button>
      </div>
      <a className="btn" style={{ margin: '12px 20px 0', width: 'auto' }} href={`https://wa.me/${artist.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Message {artist.name}</a>
      <button type="button" className="btn ghost" style={{ margin: '12px 20px 24px', width: 'auto' }} onClick={() => go('home')}>Back to home</button>
      {ask && (
        <Drawer title="Change a locked brief?" onClose={() => setAsk(false)}>
          <div style={{ padding: '14px 20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, textAlign: 'center' }}>Your change becomes version {s.version + 1}. {artist.name} confirms it again before stitching. Version {s.version} stays saved.</p>
            <button type="button" className="btn" onClick={change}>Make version {s.version + 1}</button>
            <button type="button" className="btn ghost" onClick={() => setAsk(false)}>Keep version {s.version}</button>
          </div>
        </Drawer>
      )}
    </div>
  );
}
