import { useEffect, useState } from 'react';
import { useRoute } from './store.jsx';
import Home from './screens/Home.jsx';
import Landing from './screens/Landing.jsx';
import { Item, Content, Upload } from './screens/Create.jsx';
import { Style, Garment } from './screens/Design.jsx';
import { Details, Review, Status, Reply, Final, Locked } from './screens/Order.jsx';

// Every screen and its address (#/name). Add a screen here to make it reachable.
const SCREENS = {
  home: Home,
  item: Item,
  content: Content,
  upload: Upload,
  style: Style,
  garment: Garment,
  details: Details,
  review: Review, // #/review?share=1 opens the artist drawer
  status: Status,
  reply: Reply,
  final: Final,
  locked: Locked,
};

const W = 390, H = 844; // the phone size used in Claude Design
const isPhone = () => window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 600;

// On a phone the app fills the screen. Anywhere else it shows the whole
// 390 x 844 phone, scaled down to fit the window so nothing is cut off.
function useFit() {
  const calc = () => (isPhone() ? null : Math.min(1, (window.innerWidth - 16) / W, (window.innerHeight - 16) / H));
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return scale;
}

export default function App() {
  const { path, query } = useRoute();
  const Screen = SCREENS[path] || Home;
  const scale = useFit();
  if (path === 'landing') return <Landing />; // full-width page, outside the phone frame
  const screen = <Screen key={path + JSON.stringify(query)} query={query} id={query.id} />;
  if (scale == null) return <div className="phone phone-full">{screen}</div>;
  return (
    <div className="stage">
      <div style={{ width: W * scale, height: H * scale, flex: 'none' }}>
        <div className="phone phone-framed" style={{ transform: `scale(${scale})` }}>{screen}</div>
      </div>
    </div>
  );
}
