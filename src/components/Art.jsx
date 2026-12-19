import { useId } from 'react';
import { DEFAULT_STYLE, GALLERY, styleById } from '../data.js';

// Sample rose paths, shared by every style
const P = {
  out: 'M100 60C80 55 62 75 70 98C58 110 66 135 90 138C112 140 130 128 128 112C142 96 138 70 120 62C113 59 106 59 100 60Z',
  inner: 'M120 62C112 76 96 78 88 70M70 98C84 92 100 98 104 110M128 112C116 108 108 116 112 126',
  spiral: 'M100 74C118 74 122 94 110 100C100 105 90 98 93 90C95 84 104 85 103 91',
  stem: 'M100 138C100 150 98 160 97 172',
  leaf1: 'M98 160C82 150 66 154 60 166C75 172 90 170 98 160Z',
  leaf2: 'M99 151C115 139 132 143 138 153C124 161 110 159 99 151Z',
};
const ring = (k) => `translate(100 100) scale(${k}) translate(-100 -100)`;
// A row of seed beads along a path: round dots made with a dashed stroke
const beads = (color, size = 4.6, gap = 5.2) => ({ fill: 'none', stroke: color, strokeWidth: size, strokeDasharray: `0.1 ${gap}`, strokeLinecap: 'round' });
const bugle = { fill: 'none', stroke: '#C9A23F', strokeWidth: 3.4, strokeDasharray: '5 1.6' };

// The rose drawn in one variant of the style library (see STYLES in data.js and Dan's reference photos)
function Rose({ id, u }) {
  const ln = (c, w) => ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' });
  switch (id) {
    case 'line-doodle': // hand-drawn outline with small solid fills (coffee drip, AM/PM)
      return (<g {...ln('#1B1B1F', 2.4)}>
        <path d={P.out} /><path d={P.inner} /><path d={P.spiral} /><path d={P.stem} />
        <path d={P.leaf1} fill="#1B1B1F" /><path d={P.leaf2} fill="#1B1B1F" />
      </g>);
    case 'line-single': // one thin continuous line, no detail (world map, dove)
      return (<g {...ln('#2A2A30', 1.5)}><path d={P.out} /><path d={P.stem} /><path d={P.leaf1} /><path d={P.leaf2} /></g>);
    case 'line-brush': // short tapered strokes (pine trees)
      return (<g {...ln('#24372C', 2.8)} strokeDasharray="7 3">
        <path d={P.out} /><path d={P.inner} /><path d={P.spiral} /><path d={P.stem} strokeDasharray="none" /><path d={P.leaf1} /><path d={P.leaf2} />
      </g>);
    case 'line-accent': // fine grey outline plus one coloured detail (mountain + copper moon)
      return (<g {...ln('#3A3A40', 1.7)}>
        <path d={P.out} /><path d={P.inner} /><path d={P.stem} /><path d={P.leaf1} /><path d={P.leaf2} />
        <path d={P.spiral} stroke="#C27A3A" strokeWidth="2.8" />
      </g>);
    case 'cartoon': // bold flat colour blocks, dark outline (giraffe)
      return (<g {...ln('#2A1F1A', 3.2)}>
        <path d={P.out} fill="#E8574A" /><path d={P.leaf1} fill="#6BAF5B" /><path d={P.leaf2} fill="#6BAF5B" />
        <path d={P.inner} /><path d={P.spiral} /><path d={P.stem} />
        <path d="M80 72C86 66 92 64 97 64" stroke="#FFD9CF" strokeWidth="3" />
      </g>);
    case 'paint': // shaded long-and-short stitch (birds, cocktails)
      return (<g {...ln('#8E2C2C', 1.2)}>
        <path d={P.out} fill={`url(#tp${u})`} /><path d={P.leaf1} fill={`url(#tl${u})`} /><path d={P.leaf2} fill={`url(#tl${u})`} />
        <g stroke="#FBD3CC" strokeWidth=".9" opacity=".8"><path d="M78 80l8 6M74 104l10 2M84 126l8-6M118 78l-6 8M124 104l-9 3M108 128l-2-9M96 66l2 8" /></g>
        <g stroke="#6E1B1D" strokeWidth="1.1" opacity=".7"><path d={P.inner} /><path d={P.spiral} /></g>
        <path d={P.stem} stroke="#3F7A4E" strokeWidth="2.2" />
        <g stroke="#DCEFD2" strokeWidth=".8" opacity=".9"><path d="M72 162l10-3M84 158l6-1M108 150l10-2M120 149l8 1" /></g>
      </g>);
    case 'bead-fill': // beads cover the whole shape (shell, flamingo, evil eye)
      return (<g>
        <path d={P.out} fill={`url(#bp${u})`} /><path d={P.leaf1} fill={`url(#bg${u})`} /><path d={P.leaf2} fill={`url(#bg${u})`} />
        <path d={P.out} {...beads('#A9233A')} /><path d={P.spiral} {...beads('#FFF4F6', 3.6, 4.2)} />
        <path d={P.stem} {...bugle} />
      </g>);
    case 'bead-rings': // rings of beads following the shape (heart)
      return (<g>
        {[[1, '#3B2A2E'], [0.76, '#E58AA0'], [0.53, '#C9B8BC'], [0.3, '#3B2A2E']].map(([k, c]) => (
          <path key={k} d={P.out} transform={ring(k)} {...beads(c, 4.6 / k, 5.2 / k)} />))}
        <path d={P.stem} {...bugle} /><path d={P.leaf1} {...beads('#3F8F5A', 4, 4.6)} /><path d={P.leaf2} {...beads('#3F8F5A', 4, 4.6)} />
      </g>);
    case 'bead-motif': // open shape built from clustered beads (snowflake)
      return (<g>
        <path d={P.out} {...beads('#2F5FA8')} /><path d={P.inner} {...beads('#7FB2E5', 4, 4.6)} /><path d={P.spiral} {...beads('#2F5FA8', 4, 4.6)} />
        {[[100, 60], [70, 98], [90, 138], [128, 112], [120, 62]].map(([x, y]) => (
          <g key={x}><circle cx={x} cy={y} r="5" fill="#2F5FA8" /><circle cx={x} cy={y} r="2.6" fill="#FBF8F2" /></g>))}
        <path d={P.stem} {...bugle} /><path d={P.leaf1} {...beads('#5E9E6E', 4, 4.6)} /><path d={P.leaf2} {...beads('#5E9E6E', 4, 4.6)} />
      </g>);
    default:
      return null;
  }
}

// The customer's own design (sample rose + name) drawn in the chosen style from the style library.
// Renders an <svg> in a 200 x 210 box; pass x, y, width, height to place it inside a mockup.
export function Art({ style = DEFAULT_STYLE, name = 'Aai', content = 'both', nameBig = false, ...svg }) {
  const st = styleById(style);
  const u = useId().replace(/:/g, '');
  const showRose = content !== 'name';
  const showName = content !== 'image' && name;
  const nameOnly = content === 'name';
  const bead = st.family === 'bead';
  return (
    <svg viewBox="0 0 200 210" overflow="visible" role="img" aria-label={`Embroidery design, ${st.name}`} {...svg}>
      <defs>
        <linearGradient id={`tp${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6A29A" /><stop offset=".5" stopColor="#E2574C" /><stop offset="1" stopColor="#9E2A2B" /></linearGradient>
        <linearGradient id={`tl${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9CCB8E" /><stop offset="1" stopColor="#2F6B45" /></linearGradient>
        <pattern id={`bp${u}`} width="5.6" height="5.6" patternUnits="userSpaceOnUse"><circle cx="2.8" cy="2.8" r="2.4" fill="#E46A86" /><circle cx="2.1" cy="2.1" r=".8" fill="#FFFFFF" opacity=".75" /></pattern>
        <pattern id={`bg${u}`} width="5.6" height="5.6" patternUnits="userSpaceOnUse"><circle cx="2.8" cy="2.8" r="2.4" fill="#5E9E6E" /><circle cx="2.1" cy="2.1" r=".8" fill="#FFFFFF" opacity=".6" /></pattern>
      </defs>
      {showRose && <g transform={content === 'image' ? 'translate(-20 -12) scale(1.2)' : undefined}><Rose id={st.id} u={u} /></g>}
      {showName && (
        <text x="100" y={nameOnly ? 125 : nameBig ? 204 : 196} textAnchor="middle" fontFamily="'Dancing Script', cursive"
          fontSize={nameOnly ? 64 : nameBig ? 43 : 30} fontWeight="600" fill="none" stroke={st.text}
          strokeWidth={bead ? 1.6 : st.id === 'cartoon' ? 1.8 : 1.3} strokeDasharray={st.tdash} strokeLinecap="round">{name}</text>
      )}
    </svg>
  );
}

const LEGACY = {
  flat: { name: 'Flat colour', stroke: '#7E2B27', petal: '#E2574C', leaf: '#3F8F5A', dash: 'none', sw: '2', text: '#7E2B27', tdash: 'none' },
  chikan: { name: 'Chikankari', stroke: '#FFFFFF', petal: 'rgba(255,255,255,.45)', leaf: 'rgba(255,255,255,.45)', dash: '3 2.2', sw: '2.6', text: '#FFFFFF', tdash: 'none' },
};
// Gallery cards keep the canvas look (flat colour rose, chikankari rose): artists' own work, not the style library.
function GalleryRose({ style = 'flat', name = 'Aai', content = 'both', nameBig = false, pearls = false, ...svg }) {
  const st = LEGACY[style];
  const uid = useId().replace(/:/g, '');
  const tp = `tp${uid}`, tl = `tl${uid}`;
  const fill = (f) => f.replace('#tp', `#${tp}`).replace('#tl', `#${tl}`);
  const showRose = content !== 'name';
  const showName = content !== 'image' && name;
  const nameOnly = content === 'name';
  return (
    <svg viewBox="0 0 200 210" overflow="visible" role="img" aria-label={`Embroidery design, ${st.name}`} {...svg}>
      <defs>
        <linearGradient id={tp} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6A29A" /><stop offset=".5" stopColor="#E2574C" /><stop offset="1" stopColor="#9E2A2B" /></linearGradient>
        <linearGradient id={tl} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9CCB8E" /><stop offset="1" stopColor="#2F6B45" /></linearGradient>
      </defs>
      {showRose && (
        <g fill="none" stroke={st.stroke} strokeWidth={st.sw} strokeDasharray={st.dash} strokeLinecap="round" strokeLinejoin="round"
          transform={content === 'image' ? 'translate(-20 -12) scale(1.2)' : undefined}>
          <path d="M100 60C80 55 62 75 70 98C58 110 66 135 90 138C112 140 130 128 128 112C142 96 138 70 120 62C113 59 106 59 100 60Z" fill={fill(st.petal)} />
          <path d="M120 62C112 76 96 78 88 70M70 98C84 92 100 98 104 110M128 112C116 108 108 116 112 126" />
          <path d="M100 74C118 74 122 94 110 100C100 105 90 98 93 90C95 84 104 85 103 91" />
          <path d="M100 138C100 150 98 160 97 172" />
          <path d="M98 160C82 150 66 154 60 166C75 172 90 170 98 160Z" fill={fill(st.leaf)} />
          <path d="M99 151C115 139 132 143 138 153C124 161 110 159 99 151Z" fill={fill(st.leaf)} />
        </g>
      )}
      {showRose && pearls && (
        <g>{[[100, 59], [70, 98], [90, 139], [128, 112], [121, 63], [64, 122], [112, 132], [80, 70]].map(([cx, cy]) => (
          <circle key={cx + '-' + cy} cx={cx} cy={cy} r="4.2" fill="#FBF8F2" stroke="#C9C0B0" strokeWidth="1" />))}</g>
      )}
      {showName && (
        <text x="100" y={nameOnly ? 125 : nameBig ? 204 : 196} textAnchor="middle" fontFamily="'Dancing Script', cursive"
          fontSize={nameOnly ? 64 : nameBig ? 43 : 30} fontWeight="600" fill="none" stroke={st.text} strokeWidth="1.3" strokeDasharray={st.tdash}>{name}</text>
      )}
    </svg>
  );
}

// Artist-made gallery designs from the home screen
export function GalleryArt({ id, name, ...svg }) {
  const g = GALLERY.find((x) => x.id === id);
  switch (id) {
    case 'rose':
      return <GalleryRose style="flat" name={name ?? g.name} {...svg} />;
    case 'chikan':
      return <GalleryRose style="chikan" content="image" {...svg} />;
    case 'riya':
      return (
        <svg viewBox="0 0 200 120" overflow="visible" role="img" aria-label="Name in embroidered script" {...svg}>
          <text x="100" y="78" textAnchor="middle" fontFamily="'Dancing Script', cursive" fontSize="64" fontWeight="600" fill="none" stroke="#16161D" strokeWidth="1.6" strokeDasharray="6 3">{name ?? g.name}</text>
          <path d="M160 30c0-6 8-8 10-2 2-6 10-4 10 2 0 7-10 12-10 12s-10-5-10-12z" fill="none" stroke="#16161D" strokeWidth="1.6" strokeDasharray="4 2.5" transform="translate(16 -6)" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 200 200" overflow="hidden" role="img" aria-label="Sashiko pattern in running stitch" {...svg}>
          <g fill="none" stroke="#F4F1EA" strokeWidth="2.4" strokeDasharray="6 5" strokeLinecap="round">
            {[[50, 50], [150, 50], [100, 100], [50, 150], [150, 150], [100, 0], [100, 200], [0, 100], [200, 100]].map(([cx, cy]) => <circle key={cx + '-' + cy} cx={cx} cy={cy} r="34" />)}
          </g>
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 200 200" overflow="visible" role="img" aria-label="Heart outline with pearls" {...svg}>
          <path d="M100 168S36 128 36 80a32 32 0 0164-14 32 32 0 0164 14c0 48-64 88-64 88z" fill="none" stroke="#0F5E63" strokeWidth="3" strokeDasharray="7 3.5" strokeLinecap="round" />
          {[[68, 52], [46, 70], [42, 96], [56, 122], [78, 146], [132, 52], [154, 70], [158, 96], [144, 122], [122, 146], [100, 66]].map(([cx, cy]) => (
            <circle key={cx + '-' + cy} cx={cx} cy={cy} r="5" fill="#FBF8F2" stroke="#BDB4A3" strokeWidth="1.2" />))}
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 200 200" overflow="visible" role="img" aria-label="Cat face in red outline" {...svg}>
          <g fill="none" stroke="#C2362C" strokeWidth="3" strokeDasharray="7 3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M50 92L62 40L92 72Q100 69 108 72L138 40L150 92Q160 150 100 162Q40 150 50 92Z" />
            <path d="M80 108q6-8 12 0M108 108q6-8 12 0" /><path d="M95 126l5 5 5-5M100 131v7" />
            <path d="M70 130l-30-4M70 138l-28 6M130 130l30-4M130 138l28 6" />
          </g>
        </svg>
      );
    default:
      return null;
  }
}

// The customer's own photo after the AI turned it into a style, plus their name underneath.
export function PhotoArt({ url, style = DEFAULT_STYLE, name, content = 'both', blend = false, ...svg }) {
  const st = styleById(style);
  const withName = content !== 'image' && name;
  return (
    <svg viewBox="0 0 200 210" overflow="visible" role="img" aria-label={`Your design, ${st.name}`} {...svg}>
      <image href={url} x={withName ? 22 : 5} y={withName ? 0 : 5} width={withName ? 156 : 200} height={withName ? 156 : 200}
        preserveAspectRatio="xMidYMid meet" style={blend ? { mixBlendMode: 'multiply' } : undefined} />
      {withName && (
        <text x="100" y="196" textAnchor="middle" fontFamily="'Dancing Script', cursive" fontSize="30" fontWeight="600" fill="none"
          stroke={st.text} strokeWidth={st.family === 'bead' ? 1.6 : 1.3} strokeDasharray={st.tdash} strokeLinecap="round">{name}</text>
      )}
    </svg>
  );
}
