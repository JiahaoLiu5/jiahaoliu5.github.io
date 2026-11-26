'use client';

import { useEffect, useRef, useState } from 'react';

const LENGTH = 10;
const X0 = 150;
const X1 = 742;
const px = (t: number) => X0 + (t / LENGTH) * (X1 - X0);

/** Illustrative microphone level in dBFS over one turn. */
function level(t: number) {
  const noise = -58 + 1.5 * Math.sin(t * 9) + Math.sin(t * 23);
  if (t > 0.8 && t < 3.6) return -30 + 8 * Math.sin(t * 7.3) + 5 * Math.sin(t * 13.1);
  return noise;
}
const samples = Array.from({ length: 241 }, (_, index) => (index / 240) * LENGTH);
const levelY = (db: number) => 92 - ((db + 65) / 50) * 66;
const path = (until: number) => samples.filter((t) => t <= until)
  .map((t, index) => `${index ? 'L' : 'M'}${px(t).toFixed(1)},${levelY(level(t)).toFixed(1)}`).join(' ');
const fullPath = path(LENGTH);

const events = [
  { from: 0.8, to: 3.6, row: 0, label: 'user speaks', kind: 'user' },
  { from: 3.6, to: 4.2, row: 0, label: '0.6 s', kind: 'pause' },
  { from: 4.5, to: 9.4, row: 0, label: 'agent speaks, lips follow', kind: 'agent' },
  { from: 4.45, to: 6.15, row: 1, label: 'Head Nod Yes', kind: 'gesture' },
  { from: 6.15, to: 8.05, row: 1, label: 'Talking Ideas (1)', kind: 'gesture' },
  { from: 8.05, to: 9.4, row: 1, label: 'Talking (3)', kind: 'gesture' },
  { from: 9.4, to: 10, row: 1, label: 'Idle', kind: 'pause' },
];

function state(t: number) {
  if (t < 0.88) return 'Listening. The room noise sets the threshold.';
  if (t < 3.6) return 'You speak. No button: your voice rises above the threshold.';
  if (t < 4.2) return 'A pause of 0.6 s ends your turn.';
  if (t < 4.5) return 'The model answers with speech and a list of gestures.';
  if (t < 9.4) return 'The agent speaks and gestures. Talk over it to interrupt.';
  return 'Back to listening.';
}

export default function ConversationFigure() {
  const [time, setTime] = useState(7);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last: number | null = null;
    const step = (now: number) => {
      const delta = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      setTime((value) => (value + delta) % (LENGTH + 0.6));
      frame = requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = null;
      if (entry.isIntersecting) frame = requestAnimationFrame(step);
    }, { threshold: 0.2 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const now = Math.min(time, LENGTH);
  return <div className="portfolio-figure" ref={root}>
    <svg viewBox="0 0 760 236" role="img" aria-label="Timeline of one conversational turn. The user speaks, the microphone level rises above an adaptive threshold, a pause of 0.6 seconds ends the turn, then the agent answers with speech and a sequence of gestures chosen by the language model.">
      <text x="10" y="54" className="figure-row">Microphone</text>
      <text x="10" y="70" className="figure-row-note">level and thresholds</text>
      <line className="figure-threshold" x1={X0} x2={X1} y1={levelY(-46)} y2={levelY(-46)} />
      <line className="figure-threshold figure-threshold-low" x1={X0} x2={X1} y1={levelY(-52)} y2={levelY(-52)} />
      <path className="figure-wave figure-wave-ahead" d={fullPath} />
      <path className="figure-wave" d={path(now)} />
      <text x="10" y="136" className="figure-row">Speech</text>
      <text x="10" y="152" className="figure-row-note">realtime model</text>
      <text x="10" y="194" className="figure-row">Body</text>
      <text x="10" y="210" className="figure-row-note">gestures it chose</text>
      {events.map((event) => {
        const y = event.row === 0 ? 120 : 178;
        const width = px(event.to) - px(event.from) - 3;
        const phase = now >= event.to ? ' is-past' : now >= event.from ? ' is-active' : '';
        return <g key={`${event.row}-${event.label}`} className={`figure-block figure-block-${event.kind}${phase}`}>
          <rect x={px(event.from)} y={y} width={width} height="36" rx="7" />
          <text x={px(event.from) + width / 2} y={y + 22}>{event.label}</text>
        </g>;
      })}
      <line className="figure-playhead" x1={px(now)} x2={px(now)} y1="12" y2="226" />
    </svg>
    <p className="portfolio-figure-legend"><span className="legend-state">{state(now)}</span></p>
  </div>;
}
