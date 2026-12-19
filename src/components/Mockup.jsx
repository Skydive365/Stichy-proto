import { useId } from 'react';
import { ITEM_COLOURS, PX_PER_CM, ZONES } from '../data.js';
import { Art, GalleryArt, PhotoArt } from './Art.jsx';
import { aiImage } from '../ai.js';
import { designCm } from '../store.jsx';

// Real product photos. The T-shirt uses a mask so colour only tints the shirt.
const PHOTO = {
  tshirt: { src: 'images/tshirt.jpg', vb: '0 0 300 320', x: 0, y: -2.3, w: 300, h: 335.2 },
  hanky: { src: 'images/hanky.jpg', vb: '0 0 300 258', x: 0, y: 0, w: 300, h: 257.7 },
};

export const zoneOf = (item, side, zone) => {
  const list = (ZONES[item][side] || ZONES[item].front);
  return list.find((z) => z.id === zone) || list[0];
};

/**
 * Garment photo with the design placed on it.
 * art: (props) => <svg .../> — gets x, y, width, height
 * showZones: faint dashed outlines of the other spots; box: 'drag' (pink dashed box + move badge) | 'best' | 'outline' | null
 */
export function Mockup({ item = 'tshirt', colour = 'white', side = 'front', zone, pos = null, cm = 8, art, box = null, showZones = false, label = 'Garment with your design', crop = false }) {
  const uid = useId().replace(/:/g, '');
  const p = PHOTO[item];
  const fill = (ITEM_COLOURS[item].find((c) => c.id === colour) || ITEM_COLOURS[item][0]).fill;
  const z = zoneOf(item, side, zone);
  const w = Math.round(cm * PX_PER_CM[item]);
  const cx = pos ? pos.cx : z.cx, cy = pos ? pos.cy : z.cy;
  const x = cx - w / 2, y = cy - w / 2;
  const zones = ZONES[item][side] || ZONES[item].front;
  // crop: a chest close-up around the art (Review); big art gets a taller window so it never gets cut
  const ch = Math.min(330, Math.max(170, w + 24));
  const cropVb = crop && item === 'tshirt' ? `0 ${Math.max(-2, Math.min(328 - ch, cy - ch / 2))} 300 ${ch}` : null;
  return (
    <svg className="fill" viewBox={cropVb || p.vb} preserveAspectRatio={item === 'hanky' || (cropVb && w + 24 > 170) ? 'xMidYMid meet' : 'xMidYMid slice'} role="img" aria-label={label}>
      <defs>
        <linearGradient id={`wall${uid}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="0"><stop offset="0" stopColor="#D5CBBF" /><stop offset="1" stopColor="#BBAE9E" /></linearGradient>
        <filter id={`tint${uid}`} colorInterpolationFilters="sRGB">
          <feFlood floodColor={fill} result="c" />
          <feBlend in="c" in2="SourceGraphic" mode="multiply" result="m" />
          <feComposite in="m" in2="SourceGraphic" operator="in" />
        </filter>
        <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x="0" y="-3" width="300" height="340">
          {item === 'tshirt'
            ? <image href="images/tshirt-mask.png" x="0" y="-2.3" width="300" height="335.2" preserveAspectRatio="none" />
            : <path d="M40 22L260 22L261 243L40 244Z" fill="#FFFFFF" />}
        </mask>
      </defs>
      {item === 'hanky' && <rect x="-600" y="-600" width="1500" height="1500" fill={`url(#wall${uid})`} />}
      <image href={p.src} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="none" />
      {colour !== 'white' && (
        <image href={p.src} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="none" filter={`url(#tint${uid})`} mask={`url(#m${uid})`} />
      )}
      {/* other preset spots, as faint dashed outlines (canvas version A) */}
      {showZones && zones.filter((zz) => pos || zz.id !== z.id).map((zz) => {
        const zw = Math.max(w, 30);
        return <rect key={zz.id} x={zz.cx - zw / 2} y={zz.cy - zw / 2} width={zw} height={zw} rx="6" fill="none" stroke="rgba(209,47,122,.45)" strokeWidth="1.2" strokeDasharray="4 4" />;
      })}
      {art && art({ x, y, width: w, height: w })}
      {box === 'drag' && (
        <>
          <rect x={x} y={y} width={w} height={w} rx="4" fill="transparent" stroke="rgba(209,47,122,.7)" strokeWidth="1.4" strokeDasharray="4 3" style={{ cursor: 'grab' }} />
          <g transform={`translate(${x + w},${y})`} style={{ cursor: 'grab' }}>
            <title>Drag to move</title>
            <circle r="9" fill="#FFFFFF" stroke="#E0D4CC" strokeWidth="0.8" />
            <g transform="translate(-6,-6) scale(0.5)" fill="none" stroke="#7A6F8C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" /></g>
          </g>
        </>
      )}
      {box === 'outline' && <rect x={x} y={y} width={w} height={w} rx="4" fill="none" stroke="#D12F7A" strokeWidth="1.6" />}
      {box === 'best' && (
        <>
          <rect x={x - 6} y={y - 6} width={w + 12} height={w + 12} rx="6" fill="none" stroke="#D12F7A" strokeWidth="1.6" strokeDasharray="5 4" />
          <g transform={`translate(${cx},${y - 22})`}>
            <rect x="-38" y="-12" width="76" height="22" rx="11" fill="#FFB38A" />
            <text x="0" y="3.5" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="11" fontWeight="600" fill="#1A1033">Best spot</text>
          </g>
        </>
      )}
    </svg>
  );
}

// The current order's design on its garment, straight from the shared state.

export const designArt = (s) => (props) => {
  if (s.flow === 'gallery') return <GalleryArt id={s.galleryId} style={s.style} name={s.name} {...props} />;
  const url = aiImage(s);
  if (url) return <PhotoArt url={url} style={s.style} name={s.name} content={s.content} blend {...props} />;
  return <Art style={s.style} name={s.name} content={s.content} nameBig={s.nameBig} {...props} />;
};

export function OrderMockup({ s, box = null, showZones = false, crop = false }) {
  return <Mockup crop={crop} item={s.item} colour={s.colour} side={s.side} zone={s.zone} pos={s.pos} cm={designCm(s)} art={designArt(s)} box={box} showZones={showZones} />;
}
