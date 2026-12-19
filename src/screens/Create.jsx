import { StitchLoader } from '../components/StitchLoader.jsx';
import { useEffect, useRef } from 'react';
import { BEST_SPOT } from '../data.js';
import { go, useStore } from '../store.jsx';
import { Mockup } from '../components/Mockup.jsx';
import { Art } from '../components/Art.jsx';
import { Header, Icon, StitchableTag } from '../components/ui.jsx';
import { checkStitch } from '../ai.js';

// 2 · What are you making?
export function Item() {
  const { s, set } = useStore();
  const pick = (item) => set({ item, side: BEST_SPOT[item].side, zone: BEST_SPOT[item].zone, cm: null, colour: 'white' });
  const opt = (id, label, src, alt, pos) => {
    const on = s.item === id;
    return (
      <button type="button" role="radio" aria-checked={on} onClick={() => pick(id)}
        style={{ flex: 1, minHeight: 0, width: '100%', padding: '10px 10px 12px', borderRadius: 24, background: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, border: on ? '2px solid #D12F7A' : '1px solid #EBD5C8' }}>
        <span style={{ flex: 1, minHeight: 0, width: '100%', borderRadius: 18, background: '#FFE6D8', overflow: 'hidden', display: 'flex' }}>
          <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, display: 'block' }} />
        </span>
        <span style={{ fontSize: 16, fontWeight: on ? 700 : 400, color: on ? '#D12F7A' : '#1A1033' }}>{label}</span>
      </button>
    );
  };
  return (
    <div className="screen">
      <Header title="What are you making?" back="home" />
      <div role="radiogroup" aria-label="Item to embroider" style={{ flex: 1, minHeight: 0, padding: '20px 20px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {opt('tshirt', 'T-shirt', 'images/tshirt.jpg', 'White cotton T-shirt', '50% 30%')}
        {opt('hanky', 'Handkerchief', 'images/hanky.jpg', 'White cotton handkerchief', '50% 50%')}
      </div>
      <button type="button" className="btn cta" style={{ marginTop: 24 }} onClick={() => go('content')}>Next</button>
    </div>
  );
}

// 3 · What goes on it?
export function Content() {
  const { s, set } = useStore();
  const tabs = [['name', 'Name only'], ['both', 'Image + name'], ['image', 'Image only']];
  return (
    <div className="screen">
      <Header title="What goes on it?" back="item" />
      <div className="tile" style={{ flex: 1, minHeight: 0, margin: '14px 16px 0' }}>
        <Mockup item={s.item} zone={s.item === 'tshirt' ? 'centre' : 'centre'} cm={s.item === 'tshirt' ? 14 : 13}
          label="Preview of what goes on it" art={(p) => <Art style="flat" name={s.name || 'Aai'} content={s.content} {...p} />} />
      </div>
      <div role="tablist" aria-label="What goes on it" style={{ margin: '20px 20px 0', display: 'flex', gap: 8, flex: 'none' }}>
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={s.content === id} className={'chip tall' + (s.content === id ? ' on' : '')} style={{ flex: 1, padding: '0 6px' }}
            onClick={() => set({ content: id })}>{label}</button>
        ))}
      </div>
      <button type="button" className="btn cta" onClick={() => go('upload')}>Continue</button>
    </div>
  );
}

// 4 · Add your image. Uses the person's real photo and checks it is bright enough to see the lines.
const readPhoto = (file) => new Promise((resolve, reject) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
    const small = document.createElement('canvas'); small.width = small.height = 48;
    small.getContext('2d').drawImage(c, 0, 0, 48, 48);
    const d = small.getContext('2d').getImageData(0, 0, 48, 48).data;
    let sum = 0; for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    URL.revokeObjectURL(url);
    resolve({ url: c.toDataURL('image/jpeg', 0.8), light: sum / (d.length / 4) });
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('not an image')); };
  img.src = url;
});

export function Upload() {
  const { s, set } = useStore();
  const camRef = useRef(), galRef = useRef(), timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const needsImage = s.content !== 'name';
  const needsName = s.content !== 'image';

  const onFile = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    set({ photo: 'checking' });
    const started = Date.now();
    let res = null; try { res = await readPhoto(file); } catch { /* unreadable file */ }
    const forcedDark = s.settings.photo === 'dark' && !s.photoRetaken;
    const bad = !res || res.light < 60 || forcedDark;
    // Claude's stitchability check runs alongside; if it fails the tag just says "Stitchable by hand"
    const verdict = bad ? null : checkStitch(res.url);
    timer.current = setTimeout(() => set({ photo: bad ? 'bad' : 'good', photoUrl: res?.url || null, ai: {}, photoRetaken: bad ? s.photoRetaken : false, check: bad ? null : 'checking' }),
      Math.max(0, 1200 - (Date.now() - started)));
    if (verdict) verdict.then((v) => set((p) => (p.photoUrl === res.url ? { check: v } : {})));
  };
  const retake = () => { set({ photoRetaken: true }); camRef.current?.click(); };

  const canGo = (!needsImage || s.photo === 'good') && (!needsName || s.name.trim().length > 0);
  const title = needsImage ? 'Add your image' : 'Add your name';
  const photo = s.photoUrl
    ? <img src={s.photoUrl} alt="Your photo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 4 }} />
    : (
      <svg viewBox="0 0 200 180" width="84%" role="img" aria-label="Your photo">
        <g fill="none" stroke="#6B5E57" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity=".85">
          <path d="M100 60C80 55 62 75 70 98C58 110 66 135 90 138C112 140 130 128 128 112C142 96 138 70 120 62C113 59 106 59 100 60Z" />
          <path d="M120 62C112 76 96 78 88 70M70 98C84 92 100 98 104 110M128 112C116 108 108 116 112 126" />
          <path d="M100 74C118 74 122 94 110 100C100 105 90 98 93 90C95 84 104 85 103 91" />
          <path d="M100 138C100 150 98 160 97 172" /><path d="M98 160C82 150 66 154 60 166C75 172 90 170 98 160Z" />
        </g>
      </svg>
    );

  return (
    <div className="screen">
      <Header title={title} back="content" />
      <input ref={camRef} type="file" accept="image/*" capture="environment" onChange={onFile} hidden />
      <input ref={galRef} type="file" accept="image/*" onChange={onFile} hidden />
      {needsImage ? (
        <div className="tile" style={{ flex: 1, minHeight: 0, margin: '14px 16px 0' }}>
          {s.photo === 'none' && (
            <div style={{ position: 'absolute', inset: 12, border: '1.5px dashed #EBD5C8', borderRadius: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <button type="button" onClick={() => camRef.current?.click()} className="btn outline" style={{ width: 220 }}><Icon name="camera" />Take a photo</button>
              <button type="button" onClick={() => galRef.current?.click()} className="btn ghost" style={{ width: 220 }}><Icon name="gallery" />Choose from gallery</button>
            </div>
          )}
          {s.photo === 'checking' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: '#4E4566', fontSize: 14 }} aria-live="polite">
              <StitchLoader size={64} /><span>Checking your photo<span className="dots" /></span>
            </div>
          )}
          {(s.photo === 'good' || s.photo === 'bad') && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 250, maxHeight: '80%', aspectRatio: '250 / 290', padding: s.photoUrl ? 10 : 0, background: '#FBF8F2', borderRadius: 6, boxShadow: 'var(--art-shadow)', transform: 'rotate(-2deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: s.photo === 'bad' && !s.photoUrl ? 'brightness(.35) blur(2.5px)' : 'none' }}>
                {photo}
              </div>
              {s.photo === 'good' ? <StitchableTag check={s.check} style={{ position: 'absolute', top: 12, left: 12 }} /> : (
                <span className="tag warn" style={{ position: 'absolute', top: 12, left: 12 }}><Icon name="warn" size={16} color="#8A4B00" />Too dark to see the lines</span>
              )}
              {s.photo === 'good' ? (
                <button type="button" onClick={() => set({ photo: 'none', photoUrl: null, check: null })} className="tag" style={{ position: 'absolute', bottom: 12, right: 12, height: 40, padding: '0 14px', borderRadius: 20, fontSize: 14, fontWeight: 400 }}><Icon name="replace" size={16} />Replace</button>
              ) : (
                <div style={{ position: 'absolute', left: 12, right: 12, bottom: 12, display: 'flex', flexDirection: 'column', gap: 8, padding: 14, borderRadius: 20, background: '#FFFFFF', border: '1px solid rgba(0,0,0,.08)' }}>
                  <span style={{ fontSize: 14 }}>Try again in daylight, with the drawing flat.</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn sm" style={{ flex: 1 }} onClick={retake}><Icon name="camera" />Retake</button>
                    <button type="button" className="btn ghost" style={{ flex: 1 }} onClick={() => { set({ photoRetaken: true }); galRef.current?.click(); }}><Icon name="gallery" />Gallery</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="tile" style={{ flex: 1, minHeight: 0, margin: '14px 16px 0' }}>
          <Mockup item={s.item} zone="centre" cm={s.item === 'tshirt' ? 14 : 13} label="Your name on the item" art={(p) => <Art style="flat" name={s.name || ' '} content="name" {...p} />} />
        </div>
      )}
      {needsName && (
        <label style={{ margin: '20px 20px 0', display: 'flex', flexDirection: 'column', gap: 8, flex: 'none' }}>
          <span className="label">Name</span>
          <input className="input" type="text" value={s.name} maxLength={14} onChange={(e) => set({ name: e.target.value })} />
        </label>
      )}
      <button type="button" className="btn cta" disabled={!canGo} onClick={() => { set({ stylesReady: false }); go('style'); }}>Continue</button>
    </div>
  );
}
