import { useEffect, useRef, useState } from 'react';
import { BEST_SPOT, CM_RANGE, ITEM_COLOURS, SHIRT_SIZES, STYLES, ZONES, styleById } from '../data.js';
import { cmLabel, designCm, go, isBestSpot, itemLabel, useStore } from '../store.jsx';
import { OrderMockup } from '../components/Mockup.jsx';
import { Art, PhotoArt } from '../components/Art.jsx';
import { aiImage, stylizeAll } from '../ai.js';
import { Drawer, Header, Icon, StitchableTag } from '../components/ui.jsx';
import { colourName } from '../send.js';

function FullScreen({ title, onClose, children, caption }) {
  return (
    <div role="dialog" aria-label={title} style={{ position: 'absolute', inset: 0, zIndex: 30, background: '#F6F3EB', display: 'flex', flexDirection: 'column' }}>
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
  return <button type="button" className="icon-btn" aria-label="Undo" disabled={!s.history.length} onClick={undo}><Icon name="undo" /></button>;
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

  return (
    <div className="screen">
      <Header title="Choose a style" step="STEP 1 OF 2" back="upload" progress={[true, false]} right={<UndoBtn />} />
      <div className="tile" style={{ flex: 1, minHeight: 0, margin: '14px 16px 0', background: s.stylesReady ? cur.bg : '#F6F3EB', border: '1px solid #ECEBF1' }}>
        {!s.stylesReady ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: '#5D5D6B', fontSize: 14 }} aria-live="polite">
            <div className="spinner" /><span>Creating your styles<span className="dots" /></span>
          </div>
        ) : (
          <>
            <div style={{ position: 'relative', width: 260, height: 260 }}>
              {curUrl ? <PhotoArt url={curUrl} style={s.style} name={s.name} content={s.content} width="260" height="260" />
                : <Art style={s.style} name={s.name} content={s.content} width="260" height="260" />}
              {busy && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,.8)', borderRadius: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: '#5D5D6B', fontSize: 14 }} aria-live="polite">
                  <div className="spinner" /><span>Stitching your {cur.name.toLowerCase()}<span className="dots" /></span>
                </div>
              )}
              {showName && (
                <label style={{ position: 'absolute', left: '50%', top: nameOnly ? 98 : 212, transform: 'translateX(-50%)', width: nameOnly ? 220 : 170, height: nameOnly ? 68 : 42, border: '1px dashed #D9D8E2', borderRadius: 12, display: 'block', cursor: 'text' }}>
                  <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Name on the design</span>
                  <input type="text" value={s.name} maxLength={14} onChange={(e) => set({ name: e.target.value })}
                    style={{ width: '100%', height: '100%', border: 'none', background: 'transparent', color: 'transparent', caretColor: '#5D5D6B', textAlign: 'center', fontFamily: "'Dancing Script', cursive", fontSize: 37, padding: 0, outline: 'none' }} />
                  <span aria-hidden="true" style={{ position: 'absolute', top: -10, right: -10, width: 22, height: 22, borderRadius: 11, background: '#FFFFFF', border: '1px solid #E4E3EA', color: '#8A8A96', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="edit" size={12} /></span>
                </label>
              )}
            </div>
            <StitchableTag check={s.content === 'name' || s.flow !== 'create' ? null : s.check} style={{ position: 'absolute', top: 14, left: 14 }} />
            <button type="button" className="icon-btn ring corner-btn" aria-label="View full screen" onClick={() => setFull(true)}><Icon name="expand" size={18} /></button>
          </>
        )}
      </div>
      <section style={{ marginTop: 14, borderRadius: '28px 28px 0 0', background: '#FFFFFF', boxShadow: '0 -6px 24px rgba(22,22,29,.08)', padding: '18px 0 24px', display: 'flex', flexDirection: 'column', gap: 14, flex: 'none' }}>
        <span className="h-lg" style={{ padding: '0 20px' }}>{s.stylesReady ? cur.name : ' '}</span>
        <div ref={rowRef} className="hs" role="radiogroup" aria-label="Embroidery style" style={{ display: 'flex', gap: 12, overflowX: 'auto', scrollSnapType: 'x mandatory', scrollPaddingInline: 20, padding: '2px 20px 4px' }}>
          {STYLES.map((st) => {
            const on = st.id === s.style;
            return (
              <button key={st.id} type="button" role="radio" aria-checked={on} aria-label={st.name} disabled={!s.stylesReady} onClick={() => on || setDesign({ style: st.id })}
                style={{ flex: 'none', width: 90, scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', padding: 0 }}>
                <span className={s.stylesReady ? '' : 'shimmer'} style={{ width: 76, height: 76, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.stylesReady ? st.bg : undefined, border: on && s.stylesReady ? '2.5px solid #0F5E63' : '1px solid #E4E3EA' }}>
                  {s.stylesReady && (aiImage(s, st.id)
                    ? <PhotoArt url={aiImage(s, st.id)} style={st.id} name={s.name} content={s.content} width="60" height="60" />
                    : s.ai?.[st.id] === 'loading' ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2.5 }} />
                      : <Art style={st.id} name={s.name} content={s.content} width="60" height="60" />)}
                </span>
                <span style={{ fontSize: 12, fontWeight: on ? 700 : 500, whiteSpace: 'nowrap' }}>{st.short}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="btn" disabled={!s.stylesReady || (showName && !s.name.trim())} style={{ margin: '0 20px', width: 'auto' }} onClick={() => go('garment')}>
          Next: see it on a {item === 'T-shirt' ? 'T-shirt' : 'handkerchief'}
        </button>
      </section>
      {full && (
        <FullScreen title="Preview" onClose={() => setFull(false)} caption={cur.name}>
          {curUrl ? <PhotoArt url={curUrl} style={s.style} name={s.name} content={s.content} width="90%" height="90%" />
            : <Art style={s.style} name={s.name} content={s.content} width="90%" height="90%" />}
        </FullScreen>
      )}
    </div>
  );
}

// 6 · Step 2 of 2: see it on the garment (+ 7 · Change placement drawer)
export function Garment() {
  const { s, set, setDesign } = useStore();
  const [full, setFull] = useState(false);
  const [placing, setPlacing] = useState(false);
  const tshirt = s.item === 'tshirt';
  const cm = designCm(s);
  const back = 'style';

  return (
    <div className="screen">
      <Header title={`See it on your ${tshirt ? 'T-shirt' : 'handkerchief'}`} step={s.flow === 'gallery' ? null : 'STEP 2 OF 2'} back={back}
        progress={s.flow === 'gallery' ? null : [true, true]} right={<UndoBtn />} />
      <div className="tile" style={{ margin: '14px 16px 0', flex: 1, minHeight: 260 }}>
        <OrderMockup s={s} box={isBestSpot(s) ? 'best' : null} />
        <button type="button" className="icon-btn ring corner-btn" aria-label="View full screen" onClick={() => setFull(true)}><Icon name="expand" size={18} /></button>
      </div>
      <p style={{ margin: '10px 20px 0', fontSize: 13, color: '#5D5D6B', textAlign: 'center', flex: 'none', fontVariantNumeric: 'tabular-nums' }}>Design size <span style={{ display: 'inline-block', width: '6.6em', textAlign: 'left' }}>{cmLabel(cm)}</span></p>
      <section style={{ padding: '14px 20px 0', display: 'flex', flexDirection: 'column', gap: 10, flex: 'none' }}>
        <span className="label-lg">{tshirt ? 'T-shirt colour' : 'Handkerchief colour'}</span>
        <div role="radiogroup" aria-label="Colour" style={{ display: 'flex', gap: 14 }}>
          {ITEM_COLOURS[s.item].map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={s.colour === c.id} aria-label={c.label} className={'swatch' + (s.colour === c.id ? ' on' : '')} style={{ background: c.fill }}
              onClick={() => s.colour === c.id || setDesign({ colour: c.id })} />
          ))}
        </div>
      </section>
      {tshirt && (
        <section style={{ padding: '24px 20px 0', display: 'flex', flexDirection: 'column', gap: 10, flex: 'none' }}>
          <span className="label-lg">Your T-shirt size</span>
          <div role="radiogroup" aria-label="T-shirt size" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: 8 }}>
            {Object.keys(SHIRT_SIZES).map((id) => (
              <button key={id} type="button" role="radio" aria-checked={s.size === id} className={'chip' + (s.size === id ? ' on' : '')}
                style={{ height: 52, borderRadius: 14, fontSize: 16, padding: 0 }} onClick={() => s.size === id || setDesign({ size: id })}>{id}</button>
            ))}
          </div>
        </section>
      )}
      <section style={{ margin: '32px 16px 24px', display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
        <span className="h-lg">Does this look good?</span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn outline" style={{ flex: 1 }} onClick={() => setPlacing(true)}>Change placement</button>
          <button type="button" className="btn sm" style={{ flex: 1 }} onClick={() => go(s.revising ? 'review' : 'details')}>Yes, looks good</button>
        </div>
      </section>
      {placing && <Placement onClose={() => setPlacing(false)} />}
      {full && (
        <FullScreen title="Preview" onClose={() => setFull(false)} caption={`${tshirt ? 'Size ' + s.size + ' · ' : ''}${colourName(s)} · ${cmLabel(cm)}`}>
          <OrderMockup s={s} />
        </FullScreen>
      )}
    </div>
  );
}

function Placement({ onClose }) {
  const { s, set, setDesign } = useStore();
  const [tool, setTool] = useState('position');
  const tileRef = useRef(), drag = useRef(null);
  // Drag the design to move it. It snaps to a named spot when dropped close to one.
  const toSvg = (e) => {
    const svg = tileRef.current?.querySelector('svg'); if (!svg) return null;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const onDown = (e) => {
    if (tool !== 'position') return;
    const p = toSvg(e); if (!p) return;
    const z = (ZONES[s.item][s.side] || ZONES[s.item].front).find((zz) => zz.id === s.zone) || ZONES[s.item].front[0];
    const c = s.pos || { cx: z.cx, cy: z.cy };
    const half = designCm(s) * (s.item === 'tshirt' ? 7 : 7.4) / 2 + 10;
    if (Math.abs(p.x - c.cx) > half || Math.abs(p.y - c.cy) > half) return; // only when the design itself is grabbed
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: p.x - c.cx, dy: p.y - c.cy };
    setDesign({ pos: c });
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const p = toSvg(e); if (!p) return;
    const box = s.item === 'tshirt' ? [40, 40, 260, 300] : [45, 28, 255, 238];
    set({ pos: { cx: Math.min(box[2], Math.max(box[0], p.x - drag.current.dx)), cy: Math.min(box[3], Math.max(box[1], p.y - drag.current.dy)) } });
  };
  const onUp = () => {
    if (!drag.current) return; drag.current = null;
    set((p) => {
      if (!p.pos) return {};
      const near = (ZONES[p.item][p.side] || ZONES[p.item].front).find((zz) => Math.hypot(zz.cx - p.pos.cx, zz.cy - p.pos.cy) < 14);
      return near ? { zone: near.id, pos: null } : {};
    });
  };
  const sides = Object.keys(ZONES[s.item]);
  const zones = ZONES[s.item][s.side] || ZONES[s.item].front;
  const cm = designCm(s);
  const [min, max] = CM_RANGE[s.item];
  const smallAt = s.item === 'tshirt' ? 6 : 4;
  const tools = [['position', 'Change position', 'move'], ['size', 'Change size', 'resize'], ['best', 'Reset to best spot', 'target']];
  const useTool = (t) => {
    if (t === 'best') { setDesign({ side: BEST_SPOT[s.item].side, zone: BEST_SPOT[s.item].zone, cm: null, pos: null }); setTool('position'); } else setTool(t);
  };
  return (
    <Drawer title="Change placement" onClose={onClose} closeIcon="check" top={64}>
      {sides.length > 1 && (
        <div role="radiogroup" aria-label="Side" style={{ margin: '14px 20px 0', padding: 4, borderRadius: 24, background: '#F1EEE5', display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 4, flex: 'none' }}>
          {sides.map((sd) => (
            <button key={sd} type="button" role="radio" aria-checked={s.side === sd} onClick={() => s.side === sd || setDesign({ side: sd, pos: null, zone: ZONES[s.item][sd][sd === 'front' ? 0 : 1].id })}
              style={{ height: 40, borderRadius: 20, border: 'none', fontSize: 14, fontWeight: 600, ...(s.side === sd ? { background: '#FFFFFF', color: '#16161D', boxShadow: '0 1px 3px rgba(22,22,29,.15)' } : { background: 'transparent', color: '#4A4A57' }) }}>
              {sd === 'front' ? 'Front' : 'Back'}
            </button>
          ))}
        </div>
      )}
      <div className="tile" ref={tileRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{ margin: '12px 16px 0', flex: 1, minHeight: 0, touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', cursor: tool === 'position' ? (drag.current ? 'grabbing' : 'grab') : 'default' }}>
        <OrderMockup s={s} box="outline" showZones={tool === 'position'} />
        <div aria-live="polite" style={{ position: 'absolute', top: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
          <span className="tag" style={{ fontSize: 13, fontWeight: 400, padding: '0 14px' }}>{tool === 'size' ? 'Resize the design' : 'Drag the design, or pick a spot below'}</span>
        </div>
        <div role="toolbar" aria-label="Placement tools" style={{ position: 'absolute', bottom: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 12 }}>
          {tools.map(([id, label, icon]) => (
            <button key={id} type="button" aria-label={label} title={label} aria-pressed={tool === id} onClick={() => useTool(id)}
              style={{ width: 48, height: 48, borderRadius: 24, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 3px rgba(22,22,29,.12)', background: '#FFFFFF', ...(tool === id ? { color: '#0F5E63', border: '2px solid #0F5E63' } : { color: '#16161D', border: '1.5px solid #E4E3EA' }) }}>
              <Icon name={icon} size={22} />
            </button>
          ))}
        </div>
      </div>
      {tool === 'position' && (
        <section style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 10, flex: 'none' }}>
          <span style={{ fontFamily: 'var(--head)', fontSize: 16, fontWeight: 700 }}>Where should it go?</span>
          <div className="chip-row hs">
            {zones.map((z) => (
              <button key={z.id} type="button" aria-pressed={!s.pos && s.zone === z.id} className={'chip' + (!s.pos && s.zone === z.id ? ' on' : '')} onClick={() => (!s.pos && s.zone === z.id) || setDesign({ zone: z.id, pos: null })}>{z.label}</button>
            ))}
          </div>
        </section>
      )}
      {tool === 'size' && (
        <section style={{ padding: '16px 20px 0', display: 'flex', flexDirection: 'column', gap: 8, flex: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <label htmlFor="cm" style={{ fontFamily: 'var(--head)', fontSize: 16, fontWeight: 700 }}>Design size</label>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0F5E63' }}>{cmLabel(cm)}</span>
          </div>
          <input id="cm" type="range" min={min} max={max} step="1" value={cm} onChange={(e) => setDesign({ cm: Number(e.target.value) })} style={{ width: '100%', height: 32, accentColor: '#0F5E63', margin: 0 }} />
          {cm < smallAt && s.content !== 'image' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 12, background: '#FFF4E5', color: '#8A4B00', fontSize: 13, fontWeight: 500 }}>
              <Icon name="warn" size={16} color="#8A4B00" />Small sizes lose fine detail like letters.
            </div>
          )}
        </section>
      )}
      <div style={{ height: 24, flex: 'none' }} />
    </Drawer>
  );
}
