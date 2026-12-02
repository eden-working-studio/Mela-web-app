import { useEffect, useState } from 'react';

// Same breakpoint as the CSS (@media (min-width: 900px)): laptops and desktops.
const QUERY = '(min-width: 900px)';

// True on wide screens. Used only where the layout needs different markup,
// e.g. Records shows the open record in a side pane instead of under its row.
export default function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const m = window.matchMedia(QUERY);
    const update = () => setWide(m.matches);
    m.addEventListener('change', update);
    return () => m.removeEventListener('change', update);
  }, []);
  return wide;
}
