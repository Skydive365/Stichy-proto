import { StitchLoader } from '../components/StitchLoader.jsx';
import { useEffect, useRef, useState } from 'react';
import { ARTISTS, BUDGETS, OCCASIONS, REPLIES, SUPPLY } from '../data.js';
import { artistOf, designCm, fmtDate, fmtTime, go, itemLabel, useStore } from '../store.jsx';
import { OrderMockup } from '../components/Mockup.jsx';
import { Art, GalleryArt } from '../components/Art.jsx';
import { Avatar, Chips, Drawer, Header, Icon, WhatsAppIcon } from '../components/ui.jsx';
import { itemLine, placementLabel, sendBrief, styleLabel } from '../send.js';

const Field = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><span className="label">{label}</span>{children}</div>
);

// 8 · Order details
export function Details() {
  const { s, set } = useStore();
  const dateRef = useRef();
  return (
    <div className="screen">
      <Header title="Order details" back="garment" />
      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '8px 20px 0', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <Field label="Occasion"><Chips label="Occasion" options={OCCASIONS} value={s.occasion} onChange={(v) => set({ occasion: v })} /></Field>
        <Field label="Need it by">
          <label style={{ position: 'relative', height: 52, borderRadius: 16, border: '1px solid #EBD5C8', background: '#FFFFFF', padding: '0 16px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, cursor: 'pointer' }}>
            <Icon name="calendar" color="#4E4566" />
            <span style={{ flex: 1 }}>{fmtDate(s.date)}</span>
            <Icon name="chevron" size={18} color="#4E4566" />
            <input ref={dateRef} type="date" aria-label="Need it by" value={s.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ date: e.target.value })}
              onClick={() => dateRef.current?.showPicker?.()}
              style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
          </label>
        </Field>
        <Field label="Budget"><Chips label="Budget" options={BUDGETS} value={s.budget} onChange={(v) => set({ budget: v })} /></Field>
        <Field label={itemLabel(s)}><Chips label={`Who supplies the ${itemLabel(s)}`} options={SUPPLY[s.item]} value={s.supply} onChange={(v) => set({ supply: v })} /></Field>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="label">Notes for the artist</span>
          <textarea className="input" rows="3" placeholder="Optional" value={s.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
      </div>
      <button type="button" className="btn cta" disabled={!s.date} onClick={() => go('review')}>Review brief</button>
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

const briefRows = (s) => [
  ['Style', styleLabel(s)],
  ['Item', itemLine(s)],
  ['Placement', placementLabel(s)],
  s.content !== 'image' && s.name ? ['Name', s.name] : null,
  ['Occasion', s.occasion],
  ['Need it by', fmtDate(s.date)],
  ['Budget', s.budget],
  [itemLabel(s), s.supply],
  s.notes ? ['Notes', s.notes] : null,
].filter(Boolean);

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
      <Header title={s.revising ? `Review version ${s.version}` : 'Review your brief'} back={s.revising ? 'garment' : 'details'}
        right={<button type="button" className="icon-btn ring" aria-label="Edit details" onClick={() => go('details')}><Icon name="edit" /></button>} />
      <div className="hs" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 16px 0' }}>
        <BriefPreview s={s} />
        <div style={{ padding: '8px 4px 0' }}>
          {briefRows(s).map(([k, v]) => <div key={k} className="row"><span>{k}</span><span>{v}</span></div>)}
        </div>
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
