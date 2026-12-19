import { StitchLoader } from './StitchLoader.jsx';
import { go } from '../store.jsx';

// Stroke icons (24 x 24)
const P = {
  back: 'M15 18l-6-6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  undo: 'M9 13.5L4.5 9 9 4.5M4.5 9h10a5 5 0 0 1 0 10H11',
  expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-3.5-3.5',
  user: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 11a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  gallery: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 8.5a1 1 0 1 0 0.01 0',
  replace: 'M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0 0 12 3M19 9A7 7 0 0 0 7 6',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  chevron: 'M9 6l6 6-6 6',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  lockBig: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2',
  warn: 'M12 3l10 18H2zM12 10v5M12 18v.5',
  move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
  resize: 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7',
  target: 'M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3M12 2v3M12 19v3M2 12h3M19 12h3',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v5M12 8v.5',
};

export function Icon({ name, size = 20, sw = 2, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}

export function WhatsAppIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zM8.5 8.5c.3-.6.6-.6 1-.6h.6l1 2.3-.7.9c.5 1 1.4 1.9 2.4 2.4l.9-.7 2.3 1v.6c0 .4 0 .7-.6 1-.6.4-1.7.5-3.2-.3a9 9 0 0 1-3.5-3.5c-.7-1.4-.6-2.5-.2-3.1z" />
    </svg>
  );
}

// Screen header: back arrow, centred title, optional step label + progress, right slot
export function Header({ title, back, step, progress, right }) {
  return (
    <header className="hdr">
      <div className="hdr-row">
        {back ? (
          <button type="button" className="icon-btn ring" aria-label="Back" onClick={() => (typeof back === 'function' ? back() : go(back))}>
            <Icon name="back" size={22} />
          </button>
        ) : <span className="spacer44" />}
        <div className="hdr-title">
          {step && <span className="hdr-step">{step}</span>}
          <span className="hdr-name">{title}</span>
        </div>
        {right || <span className="spacer44" />}
      </div>
      {progress && (
        <div className="progress">{progress.map((on, i) => <span key={i} className={on ? 'on' : ''} />)}</div>
      )}
    </header>
  );
}

export function Chips({ options, value, onChange, label, tall, wide }) {
  return (
    <div role="radiogroup" aria-label={label} className={wide ? '' : 'chip-row hs'} style={wide ? { display: 'flex', gap: 8 } : undefined}>
      {options.map((o) => {
        const id = typeof o === 'string' ? o : o.id;
        const text = typeof o === 'string' ? o : o.label;
        return (
          <button key={id} type="button" role="radio" aria-checked={value === id} className={'chip' + (tall ? ' tall' : '') + (value === id ? ' on' : '')}
            style={wide ? { flex: 1, padding: '0 6px' } : undefined} onClick={() => onChange(id)}>{text}</button>
        );
      })}
    </div>
  );
}

export function Drawer({ title, onClose, closeIcon = 'close', children, top, maxHeight }) {
  return (
    <>
      <div className="scrim" aria-hidden="true" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="sheet" style={{ top, maxHeight }}>
        <div className="grabber"><span /></div>
        <div className="sheet-head">
          <span className="spacer44" />
          <span className="t">{title}</span>
          <button type="button" className={'icon-btn' + (closeIcon === 'check' ? ' solid' : '')} aria-label={closeIcon === 'check' ? 'Done' : 'Close'} onClick={onClose}>
            <Icon name={closeIcon} size={22} sw={closeIcon === 'check' ? 2.4 : 2} />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}

// Stitchability tag. `check` is Claude's verdict on the photo (see api/stitchcheck.js):
// null = no verdict (no photo, check failed, or inside Claude) -> plain "Stitchable by hand".
export function StitchableTag({ style, check = null }) {
  if (check === 'checking') {
    return <span className="tag" style={{ ...style, color: '#4E4566' }} aria-live="polite"><StitchLoader size={18} />Checking stitchability</span>;
  }
  if (check && check.ok === false && check.issues?.[0]) {
    return <span className="tag warn" style={style} aria-live="polite"><Icon name="warn" size={16} color="#8A4B00" />{check.issues[0].note}</span>;
  }
  return <span className="tag ok" style={style}><Icon name="check" size={16} sw={2.4} color="#1E6B3E" />Stitchable by hand</span>;
}

export function Avatar({ artist, size = 48 }) {
  return <span className="avatar" style={{ background: artist.bg, color: artist.fg, width: size, height: size, borderRadius: size / 2 }}>{artist.name[0]}</span>;
}
