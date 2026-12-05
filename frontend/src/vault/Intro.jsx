import { useEffect } from 'react';

// First-time setup only: a 4-second welcome. Three tibeb bands (green, gold, red) weave in from
// both sides, meet in the middle and light the Mela flame, then the name appears.
// It lives in the private chunk, so the calculator never carries it. Skip is always there.
const LENGTH_MS = 4300;

// One tibeb band: a chain of diamonds across the screen (two zig-zags, mirrored) between two thin rails.
function band(y, h, reverse) {
  const pts = [];
  for (let x = -20; x <= 380; x += 20) pts.push(x);
  if (reverse) pts.reverse();
  const zig = (dir) => pts.map((x, i) => `${i ? 'L' : 'M'}${x} ${y + (((x + 20) / 20) % 2 ? dir * h : 0)}`).join(' ');
  const rail = (dy) => (reverse ? `M380 ${y + dy} H-20` : `M-20 ${y + dy} H380`);
  return [[zig(-1), 3], [zig(1), 3], [rail(-h - 4), 1.5], [rail(h + 4), 1.5]];
}

const BANDS = [
  { y: 270, color: '#1E7A46', reverse: false, delay: 0.15 },
  { y: 300, color: '#F2C230', reverse: true, delay: 0.35 },
  { y: 330, color: '#C62828', reverse: false, delay: 0.55 },
];

export default function Intro({ s, onDone }) {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return undefined;
    }
    const id = setTimeout(onDone, LENGTH_MS);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <div className="intro" role="presentation">
      <svg className="intro-art" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="intro-glow">
            <stop offset="0" stopColor="#F29D38" stopOpacity="0.75" />
            <stop offset="1" stopColor="#F29D38" stopOpacity="0" />
          </radialGradient>
        </defs>
        {BANDS.flatMap((b) => band(b.y, 9, b.reverse).map(([d, w], i) => (
          <path
            key={`${b.y}${i}`}
            className="intro-band"
            style={{ animationDelay: `${b.delay}s, 1.9s` }}
            d={d}
            pathLength="1"
            fill="none"
            stroke={b.color}
            strokeWidth={w}
            strokeLinejoin="round"
          />
        )))}
        <circle className="intro-glow" cx="180" cy="300" r="150" fill="url(#intro-glow)" />
        <g className="intro-flame">
          <path d="M180 226 C204 262 222 284 222 312 A42 42 0 0 1 138 312 C138 284 156 262 180 226Z" fill="#F29D38" />
          <path d="M180 270 C192 288 200 300 200 314 A20 20 0 0 1 160 314 C160 300 168 288 180 270Z" fill="#FFF1DE" />
        </g>
      </svg>
      <div className="intro-name">
        <p className="intro-word">Mela</p>
        <p className="intro-ethiopic" lang="am">መላ</p>
        <p className="intro-tag">{s.introTag}</p>
      </div>
      <button type="button" className="intro-skip" onClick={onDone}>{s.skip}</button>
    </div>
  );
}
