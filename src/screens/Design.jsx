import { StitchLoader } from '../components/StitchLoader.jsx';
import { useEffect, useRef, useState } from 'react';
import { BEST_SPOT, GALLERY, ITEM_COLOURS, PX_PER_CM, SIZE_PRESETS, STYLES, ZONES, galleryLook, styleById } from '../data.js';
import { autoCm, cmForSpot, cmLabel, designCm, go, isBestSpot, itemLabel, presetCm, presetOf, useStore } from '../store.jsx';
import { OrderMockup } from '../components/Mockup.jsx';
import { Art, GalleryArt, PhotoArt } from '../components/Art.jsx';
import { aiImage, stylizeAll } from '../ai.js';
import { Header, Icon } from '../components/ui.jsx';
import { colourName } from '../send.js';

function FullScreen({ title, onClose, children, caption }) {
  return (
    <div role="dialog" aria-label={title} style={{ position: 'absolute', inset: 0, zIndex: 30, background: '#FFE6D8', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 16px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <button type="button" className="icon-btn ring" aria-label="Close preview" onClick={onClose}><Icon name="close" size={22} /></button>
        <span style={{ flex: 1, textAlign: 'center' }} className="hdr-name">{title}</span><span className="spacer44" />
      </div>
      <div className="tile" style={{ flex: 1, minHeight: 0, borderRadius: 0, background: 'transparent' }}>{children}</div>
      <div style={{ padding: '0 20px 28px', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        {caption && <span className="tag" style={{ height: 36, padding: '0 16px', borderRadius: 18, fontSize: 14 }}>{caption}</span>}
        <button type="button" className="btn" onClick={onClose}>Close preview</button>
      </div>
    </div>
  );
}

const UndoBtn = () => {
  const { s, undo } = useStore();
  return <button type="button" className="icon-btn ring" aria-label="Undo" disabled={!s.history.length} onClick={undo}><Icon name="undo" /></button>;
};

// 5 · Step 1 of 2: choose a style
export function Style() {
  const { s, set, setDesign } = useStore();
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (s.stylesReady) return undefined;
    const t = setTimeout(() => set({ stylesReady: true }), 1300);
    return () => clearTimeout(t);
  }, [s.stylesReady, set]);
  useEffect(() => { stylizeAll(s, set); }, [s.photoUrl, s.content]); // eslint-disable-line react-hooks/exhaustive-deps
  // Bring the chosen style into view in the row (it may sit far to the right)
  const rowRef = useRef(null);
  useEffect(() => {
    const row = rowRef.current, on = row?.querySelector('[aria-checked="true"]');
    if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - 20;
  }, [s.stylesReady]); // eslint-disable-line react-hooks/exhaustive-deps
  const curAi = s.ai?.[s.style];
  const curUrl = aiImage(s);
  const busy = curAi === 'loading';
  const cur = styleById(s.style);
  const showName = s.content !== 'image';
  const nameOnly = s.content === 'name';
  const item = itemLabel(s);
  const gal = s.flow === 'gallery' ? GALLERY.find((g) => g.id === s.galleryId) : null; // artist design with a look per style

  const tshirt = s.item === 'tshirt';
  const colours = ITEM_COLOURS[s.item];
  const col = colours.find((c) => c.id === s.colour) || colours[0];
  const dark = col.id === 'black' || col.id === 'navy';
  const lineLike = s.style.startsWith('line') || s.style === 'bead-rings';
  const [tab, setTab] = useState('style'); // 'style' | 'colour' (Dan 2026-12-19, canvas version C)
  const artEl = (props) => (gal ? <GalleryArt id={gal.id} style={s.style} {...props} />
    : curUrl ? <PhotoArt url={curUrl} style={s.style} name={s.name} content={s.content} {...props} />
    : <Art style={s.style} name={s.name} content={s.content} {...props} />);
  // name editor over the art: positions in the chest viewBox (art box x92 y62 w116 h124, art scaled 0.58)
  const nameBox = nameOnly ? { x: 101, y: 109, w: 98, h: 30, fs: 26 } : { x: 112, y: 160, w: 76, h: 22, fs: 16 };
  const tabStyle = (on) => ({ height: 36, padding: 0, border: 'none', background: 'transparent', fontSize: 13, fontFamily: 'inherit', color: on ? '#1A1033' : '#4E4566', fontWeight: on ? 600 : 400, backgroundImage: on ? 'linear-gradient(#D12F7A, #D12F7A)' : 'none', backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 2px', boxShadow: 'none', marginBottom: -1, cursor: 'pointer' });

  return (
    <div className="screen">
      <Header title="Choose a style" step="STEP 1 OF 2" back={gal ? 'home' : 'upload'} progress={[true, false]} right={<UndoBtn />} />
      <div className="tile" style={{ flex: 1, minHeight: 0, margin: '14px 16px 0', borderRadius: 24, background: '#FFE6D8', overflow: 'hidden', position: 'relative' }}>
        {!s.stylesReady ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: '#4E4566', fontSize: 14 }} aria-live="polite">
            <StitchLoader size={64} /><span>Creating your styles<span className="dots" /></span>
          </div>
        ) : (
          <>
            {tshirt ? (
              // Chest close-up of the worn tee, tinted with the chosen colour; the art sits on the chest (canvas version C)
              <svg viewBox="60 30 180 190" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} role="img" aria-label={`${cur.name} on a ${col.label} T-shirt`}>
                <defs>
                  <filter id="styTint" colorInterpolationFilters="sRGB"><feFlood floodColor={col.fill} result="c" /><feBlend in="c" in2="SourceGraphic" mode="multiply" result="m" /><feComposite in="m" in2="SourceGraphic" operator="in" /></filter>
                  <mask id="styMask" maskUnits="userSpaceOnUse" x="0" y="-3" width="300" height="340"><image href="images/tshirt-mask.png" x="0" y="-2.3" width="300" height="335.2" preserveAspectRatio="none" /></mask>
                  <filter id="styInvert" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0" /></filter>
                </defs>
                <image href="images/tshirt.jpg" x="0" y="-2.3" width="300" height="335.2" preserveAspectRatio="none" />
                {col.id !== 'white' && <image href="images/tshirt.jpg" x="0" y="-2.3" width="300" height="335.2" preserveAspectRatio="none" filter="url(#styTint)" mask="url(#styMask)" />}
                {/* line styles and bead rings are dark thread: show them light on Black and Navy shirts (real looks only; the sample flamingo is a photo) */}
                <g filter={dark && lineLike && (gal || curUrl) ? 'url(#styInvert)' : undefined}>{artEl({ x: 92, y: 62, width: 116, height: 124 })}</g>
                {showName && (
                  <foreignObject x={nameBox.x} y={nameBox.y} width={nameBox.w} height={nameBox.h} style={{ overflow: 'visible' }}>
                    <label style={{ position: 'relative', display: 'block', width: '100%', height: '100%', border: '0.6px dashed rgba(122,111,140,.55)', borderRadius: 5, boxSizing: 'border-box', cursor: 'text' }}>
                      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Name on the design</span>
                      <input type="text" value={s.name} maxLength={14} onChange={(e) => set({ name: e.target.value })}
                        style={{ width: '100%', height: '100%', border: 'none', background: 'transparent', color: 'transparent', caretColor: dark ? '#FFFFFF' : '#4E4566', textAlign: 'center', fontFamily: "'Dancing Script', cursive", fontSize: nameBox.fs, padding: 0, outline: 'none', display: 'block' }} />
                    </label>
                  </foreignObject>
                )}
              </svg>
            ) : (
              <div style={{ position: 'relative', width: 260, height: 260 }}>{artEl({ width: '260', height: '260' })}</div>
            )}
            {busy && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,.75)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: '#4E4566', fontSize: 14, zIndex: 1 }} aria-live="polite">
                <StitchLoader size={64} /><span>Stitching your {cur.name.toLowerCase()}<span className="dots" /></span>
              </div>
            )}
            <button type="button" className="icon-btn ring corner-btn" aria-label="View full screen" onClick={() => setFull(true)} style={{ zIndex: 2 }}><Icon name="expand" size={18} /></button>
          </>
        )}
      </div>
      <section style={{ marginTop: 14, borderRadius: '28px 28px 0 0', background: '#FFFFFF', borderTop: '1px solid rgba(0,0,0,.08)', padding: '6px 0 0', display: 'flex', flexDirection: 'column', gap: 14, flex: 'none' }}>
        <div role="tablist" aria-label="What to change" style={{ display: 'flex', gap: 24, padding: '0 20px', borderBottom: '1px solid #F5E3D8' }}>
          <button type="button" role="tab" aria-selected={tab === 'style'} style={tabStyle(tab === 'style')} onClick={() => setTab('style')}>Art style</button>
          <button type="button" role="tab" aria-selected={tab === 'colour'} style={tabStyle(tab === 'colour')} onClick={() => setTab('colour')}>{tshirt ? 'T-shirt colour' : 'Handkerchief colour'}</button>
        </div>
        {/* both panels are 112px so the drawer never changes height */}
        {tab === 'style' ? (
          <div ref={rowRef} className="hs" role="radiogroup" aria-label="Embroidery style" style={{ display: 'flex', alignItems: 'center', gap: 12, overflowX: 'auto', scrollSnapType: 'x mandatory', scrollPaddingInline: 20, padding: '0 20px', height: 112, boxSizing: 'border-box', flex: 'none' }}>
            {STYLES.map((st) => {
              const on = st.id === s.style;
              return (
                <button key={st.id} type="button" role="radio" aria-checked={on} aria-label={st.name} disabled={!s.stylesReady} onClick={() => on || setDesign({ style: st.id })}
                  style={{ flex: 'none', width: 90, scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', padding: 0 }}>
                  <span className={s.stylesReady ? '' : 'shimmer'} style={{ width: 76, height: 76, borderRadius: 20, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.stylesReady ? '#FFFFFF' : undefined, border: on && s.stylesReady ? '2.5px solid #D12F7A' : '1px solid #EBD5C8' }}>
                    {gal ? <img src={galleryLook(gal, st.id)} alt="" style={{ width: 60, height: 60, objectFit: 'contain' }} />
                      : s.stylesReady && (aiImage(s, st.id)
                      ? <PhotoArt url={aiImage(s, st.id)} style={st.id} name={s.name} content={s.content} width="60" height="60" />
                      : s.ai?.[st.id] === 'loading' ? <StitchLoader size={34} />
                        : <Art style={st.id} name={s.name} content={s.content} width="60" height="60" />)}
                  </span>
                  <span style={{ fontSize: 12, color: '#1A1033', fontWeight: on ? 600 : 400, whiteSpace: 'nowrap' }}>{st.short}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ height: 112, display: 'flex', alignItems: 'center', flex: 'none' }}>
            <div role="radiogroup" aria-label={tshirt ? 'T-shirt colour' : 'Handkerchief colour'} style={{ display: 'flex', gap: 14, padding: '4px 22px' }}>
              {colours.map((c) => {
                const on = c.id === s.colour;
                return (
                  <button key={c.id} type="button" role="radio" aria-checked={on} aria-label={c.label} onClick={() => on || setDesign({ colour: c.id })}
                    style={{ width: 44, height: 44, borderRadius: 22, padding: 0, flex: 'none', boxSizing: 'border-box', background: c.fill, border: '1px solid rgba(26,16,51,.18)', boxShadow: on ? '0 0 0 3px #FFF4EC, 0 0 0 5px #D12F7A' : 'none', cursor: 'pointer' }} />
                );
              })}
            </div>
          </div>
        )}
        <button type="button" className="btn" disabled={!s.stylesReady || (showName && !s.name.trim())} style={{ margin: '4px 20px 24px', width: 'auto' }} onClick={() => go('garment')}>
          Check it on my {item === 'T-shirt' ? 'T-shirt' : 'handkerchief'}
        </button>
      </section>
      {full && (
        <FullScreen title="Preview" onClose={() => setFull(false)}>
          {artEl({ width: '90%', height: '90%' })}
        </FullScreen>
      )}
    </div>
  );
}

// 6 · Step 2 of 2: see it on the garment (Dan 2026-12-19, canvas version A: TshirtPlacement-A.dc.html).
// Photo fills the space; Front/Back flip pill; drag the art anywhere; tray with Position | Size tabs; one CTA.
// Colour comes from the Style screen; T-shirt size, colour circles and the Placement drawer are gone.
export function Garment() {
  const { s, set, setDesign } = useStore();
  const [full, setFull] = useState(false);
  const [tab, setTab] = useState('position');
  const tileRef = useRef(null), drag = useRef(null);
  const tshirt = s.item === 'tshirt';
  const cm = designCm(s);
  const direct = s.flow === 'gallery' && !GALLERY.find((g) => g.id === s.galleryId)?.looks; // straight from Home, no Style step
  const back = direct ? 'home' : 'style';
  const sides = Object.keys(ZONES[s.item]);
  const zones = ZONES[s.item][s.side] || ZONES[s.item].front;
  const best = BEST_SPOT[s.item];
  const presetKey = presetOf(s);
  const resetBest = () => setDesign({ side: best.side, zone: best.zone, cm: null, pos: null });
  const flip = () => { const sd = s.side === 'front' ? 'back' : 'front'; const zid = ZONES[s.item][sd][0].id; setDesign({ side: sd, zone: zid, pos: null, cm: cmForSpot(s, sd, zid) }); };

  // Free drag: grab the art (or its badge) and move it anywhere on the shirt
  const toSvg = (e) => {
    const svg = tileRef.current?.querySelector('svg'); if (!svg) return null;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const onDown = (e) => {
    const p = toSvg(e); if (!p) return;
    const z = zones.find((zz) => zz.id === s.zone) || zones[0];
    const c = s.pos || { cx: z.cx, cy: z.cy };
    const half = cm * PX_PER_CM[s.item] / 2 + 12; // the art box plus the badge on its corner
    if (Math.abs(p.x - c.cx) > half || Math.abs(p.y - c.cy) > half) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: p.x - c.cx, dy: p.y - c.cy };
    setDesign({ pos: c });
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const p = toSvg(e); if (!p) return;
    const box = tshirt ? [60, 40, 240, 300] : [45, 28, 255, 238];
    set({ pos: { cx: Math.min(box[2], Math.max(box[0], p.x - drag.current.dx)), cy: Math.min(box[3], Math.max(box[1], p.y - drag.current.dy)) } });
  };
  const onUp = () => { drag.current = null; };
  const tabStyle = (on) => ({ height: 36, padding: 0, border: 'none', background: 'transparent', fontSize: 13, fontFamily: 'inherit', color: on ? '#1A1033' : '#4E4566', fontWeight: on ? 600 : 400, backgroundImage: on ? 'linear-gradient(#D12F7A, #D12F7A)' : 'none', backgroundRepeat: 'no-repeat', backgroundPosition: 'left bottom', backgroundSize: '100% 2px', boxShadow: 'none', marginBottom: -1, cursor: 'pointer' });
  const chip = (on) => ({ flex: 'none', whiteSpace: 'nowrap', height: 40, padding: '0 16px', borderRadius: 9999, fontSize: 14, fontFamily: 'inherit', background: '#FFFFFF', cursor: 'pointer', ...(on ? { fontWeight: 600, color: '#D12F7A', border: '2px solid #D12F7A' } : { fontWeight: 400, color: '#1A1033', border: '1px solid #EBD5C8' }) });
  const other = s.side === 'front' ? 'back' : 'front';

  return (
    <div className="screen">
      <Header title={`See it on your ${tshirt ? 'T-shirt' : 'handkerchief'}`} step={direct ? null : 'STEP 2 OF 2'} back={back}
        progress={direct ? null : [true, true]}
        right={<button type="button" className="icon-btn ring" aria-label="Reset to best spot" title="Reset to best spot" disabled={isBestSpot(s)} onClick={resetBest}><Icon name="undo" /></button>} />
      <div className="tile" ref={tileRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{ margin: '14px 16px 0', flex: 1, minHeight: 0, borderRadius: 24, overflow: 'hidden', position: 'relative', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
        <OrderMockup s={s} box="drag" showZones={tab === 'position'} />
        {sides.length > 1 && (
          <button type="button" onClick={flip} aria-label={`Showing ${s.side}. Switch to ${other}`}
            style={{ position: 'absolute', top: 12, left: 12, height: 44, padding: '0 14px 0 16px', borderRadius: 9999, border: 'none', background: 'rgba(255,217,196,.85)', WebkitBackdropFilter: 'saturate(180%) blur(20px)', backdropFilter: 'saturate(180%) blur(20px)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, fontFamily: 'inherit', color: '#1A1033', zIndex: 2, cursor: 'pointer' }}>
            {s.side === 'front' ? 'Front' : 'Back'}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3" /></svg>
          </button>
        )}
        <button type="button" className="icon-btn ring corner-btn" aria-label="View full screen" onClick={() => setFull(true)} style={{ zIndex: 2 }}><Icon name="expand" size={18} /></button>
      </div>
      <section style={{ marginTop: 14, borderRadius: '28px 28px 0 0', background: '#FFFFFF', borderTop: '1px solid rgba(0,0,0,.08)', padding: '4px 0 0', display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
        <div role="tablist" aria-label="What to change" style={{ display: 'flex', gap: 24, padding: '0 20px', borderBottom: '1px solid #F5E3D8' }}>
          <button type="button" role="tab" aria-selected={tab === 'position'} style={tabStyle(tab === 'position')} onClick={() => setTab('position')}>Position</button>
          <button type="button" role="tab" aria-selected={tab === 'size'} style={tabStyle(tab === 'size')} onClick={() => setTab('size')}>Size</button>
        </div>
        {/* both panels are 64px so the tray never changes height */}
        <div style={{ height: 64, display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 'none' }}>
          {tab === 'position' ? (
            <div role="radiogroup" aria-label={`Where on the ${tshirt ? 'T-shirt' : 'handkerchief'}`} className="hs" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '2px 20px' }}>
              {zones.map((z) => {
                const on = !s.pos && s.zone === z.id;
                return <button key={z.id} type="button" role="radio" aria-checked={on} style={chip(on)} onClick={() => on || setDesign({ zone: z.id, pos: null, cm: cmForSpot(s, s.side, z.id) })}>{z.label}</button>;
              })}
            </div>
          ) : (
            <div role="radiogroup" aria-label="Design size" style={{ display: 'flex', gap: 6, padding: '0 16px' }}>
              {SIZE_PRESETS.map(([k, f]) => {
                const v = presetCm(autoCm(s), f), on = presetKey === k;
                return (
                  <button key={k} type="button" role="radio" aria-checked={on} aria-label={`${k}, ${cmLabel(v)}`} onClick={() => on || setDesign({ cm: f === 1 ? null : v })}
                    style={{ flex: 1, minWidth: 0, height: 52, borderRadius: 14, background: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, padding: 0,
                      ...(on ? { border: '2px solid #D12F7A', color: '#D12F7A', fontWeight: 600 } : { border: '1px solid #EBD5C8', color: '#1A1033', fontWeight: 400 }) }}>
                    <span style={{ fontSize: 15 }}>{k}</span>
                    <span style={{ fontSize: 11, fontWeight: 400, color: '#4E4566', whiteSpace: 'nowrap' }}>{v}×{Math.round(v * 0.75)} cm</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <button type="button" className="btn" style={{ margin: '0 20px 24px', width: 'auto', height: 52 }} onClick={() => go(s.revising ? 'review' : 'details')}>Yes, looks good</button>
      </section>
      {full && (
        <FullScreen title="Preview" onClose={() => setFull(false)} caption={`${colourName(s)} · ${cmLabel(cm)}`}>
          <OrderMockup s={s} />
        </FullScreen>
      )}
    </div>
  );
}
