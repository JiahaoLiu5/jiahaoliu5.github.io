'use client';

import { useEffect, useRef, useState } from 'react';

const LENGTH = 10;
const X0 = 148;
const X1 = 700;
const px = (t: number) => X0 + (t / LENGTH) * (X1 - X0);

/** Illustrative microphone level in dBFS over one turn. */
function level(t: number) {
  const noise = -58 + 1.5 * Math.sin(t * 9) + Math.sin(t * 23);
  if (t > 0.8 && t < 3.6) return -30 + 8 * Math.sin(t * 7.3) + 5 * Math.sin(t * 13.1);
  return noise;
}
const samples = Array.from({ length: 201 }, (_, index) => (index / 200) * LENGTH);
const levelY = (db: number) => 96 - ((db + 65) / 50) * 66;
const wave = samples.map((t, index) => `${index ? 'L' : 'M'}${px(t).toFixed(1)},${levelY(level(t)).toFixed(1)}`).join(' ');

const events = [
  { from: 0.8, to: 3.6, row: 0, label: 'user speaks', kind: 'user' },
  { from: 3.6, to: 4.2, row: 0, label: '0.6 s', kind: 'pause' },
  { from: 4.5, to: 9.4, row: 0, label: 'agent audio + visemes', kind: 'agent' },
  { from: 4.45, to: 5.9, row: 1, label: 'Head Nod Yes', kind: 'gesture' },
  { from: 5.9, to: 7.8, row: 1, label: 'Talking Ideas (1)', kind: 'gesture' },
  { from: 7.8, to: 9.4, row: 1, label: 'Talking (3)', kind: 'gesture' },
  { from: 9.4, to: 10, row: 1, label: 'Idle', kind: 'pause' },
];

function state(t: number) {
  if (t < 0.88) return 'Listening: learning the room noise floor';
  if (t < 3.6) return 'Recording: speech is above the adaptive start threshold';
  if (t < 4.2) return 'End of turn: level stayed low for 0.6 s';
  if (t < 4.5) return 'Model: audio stream and trigger_animation([...]) arrive';
  if (t < 9.4) return 'Speaking: gestures play in order while audio is active';
  return 'Idle: ready for the next turn, can be interrupted at any time';
}

export default function ConversationFigure() {
  const [time, setTime] = useState(5.2);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting && !motion.matches), { threshold: 0.2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last: number | null = null;
    const step = (now: number) => {
      if (last !== null) { const delta = Math.min(0.05, (now - last) / 1000); setTime((value) => (value + delta) % LENGTH); }
      last = now;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return <div className="portfolio-figure" ref={root}>
    <svg viewBox="0 0 720 236" role="img" aria-label="Timeline of one conversational turn: microphone level with adaptive thresholds, the speech exchange, and the gesture sequence chosen by the model.">
      <text x="10" y="58" className="figure-row">Microphone</text>
      <text x="10" y="74" className="figure-row-note">level and thresholds</text>
      <line className="figure-threshold" x1={X0} x2={X1} y1={levelY(-46)} y2={levelY(-46)} />
      <line className="figure-threshold figure-threshold-low" x1={X0} x2={X1} y1={levelY(-52)} y2={levelY(-52)} />
      <path className="figure-wave" d={wave} />
      <text x="10" y="138" className="figure-row">Speech</text>
      <text x="10" y="154" className="figure-row-note">speech-to-speech model</text>
      <text x="10" y="196" className="figure-row">Body</text>
      <text x="10" y="212" className="figure-row-note">LLM-selected gestures</text>
      {events.map((event) => {
        const y = event.row === 0 ? 122 : 180;
        const width = px(event.to) - px(event.from) - 3;
        return <g key={`${event.row}-${event.label}`} className={`figure-block figure-block-${event.kind}${time >= event.from && time < event.to ? ' is-active' : ''}`}>
          <rect x={px(event.from)} y={y} width={width} height="36" rx="7" />
          <text x={px(event.from) + width / 2} y={y + 22}>{event.label}</text>
        </g>;
      })}
      <line className="figure-playhead" x1={px(time)} x2={px(time)} y1="14" y2="226" />
    </svg>
    <div className="portfolio-figure-controls">
      <label htmlFor="conversation-time">Time</label>
      <input id="conversation-time" type="range" min="0" max={LENGTH} step="0.05" value={time.toFixed(2)}
        onChange={(event) => { setPlaying(false); setTime(Number(event.target.value)); }} />
      <output htmlFor="conversation-time">{time.toFixed(1)} s</output>
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
    </div>
    <p className="portfolio-figure-legend"><span className="legend-state">{state(time)}</span></p>
  </div>;
}
