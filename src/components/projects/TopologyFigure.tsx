'use client';

import { useEffect, useRef, useState } from 'react';

type Role = 'A' | 'B' | 'C';
type Edge = { from: Role; to: Role };

const nodes: Record<Role, { x: number; y: number }> = {
  A: { x: 360, y: 76 },
  B: { x: 246, y: 224 },
  C: { x: 474, y: 224 },
};
const roles: Role[] = ['A', 'B', 'C'];
const presets: { name: string; edges: Edge[] }[] = [
  { name: 'One link', edges: [{ from: 'A', to: 'B' }] },
  { name: 'Broadcast', edges: [{ from: 'A', to: 'B' }, { from: 'A', to: 'C' }] },
  { name: 'Chain', edges: [{ from: 'A', to: 'B' }, { from: 'B', to: 'C' }] },
  { name: 'Ring', edges: [{ from: 'A', to: 'B' }, { from: 'B', to: 'C' }, { from: 'C', to: 'A' }] },
];
const RATIO = 0.3;

/** Tracked hand height of each person, as a phase-shifted gesture. */
function tracked(role: Role, t: number) {
  if (role === 'A') return Math.max(0, Math.sin(t * 1.3)) * 30;
  if (role === 'B') return 5 + 4 * Math.sin(t * 0.8 + 1);
  return 6 + 4 * Math.sin(t * 0.9 + 2.6);
}

export default function TopologyFigure() {
  const [preset, setPreset] = useState(0);
  const [time, setTime] = useState(1.2);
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
      if (last !== null) { const delta = Math.min(0.05, (now - last) / 1000); setTime((value) => value + delta); }
      last = now;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const edges = presets[preset].edges;
  const raw = Object.fromEntries(roles.map((role) => [role, tracked(role, time)])) as Record<Role, number>;
  const shown = Object.fromEntries(roles.map((role) => {
    const incoming = edges.filter((edge) => edge.to === role);
    const weight = incoming.length * RATIO;
    return [role, (1 - weight) * raw[role] + incoming.reduce((sum, edge) => sum + RATIO * raw[edge.from], 0)];
  })) as Record<Role, number>;

  return <div className="portfolio-figure" ref={root}>
    <svg viewBox="0 0 720 322" role="img" aria-label={`Three people in a shared room. Movement links: ${edges.map((edge) => `${edge.from} to ${edge.to}`).join(', ')}.`}>
      <polygon className="figure-room" points="360,4 560,82 560,240 360,318 160,240 160,82" />
      {edges.map((edge) => {
        const a = nodes[edge.from];
        const b = nodes[edge.to];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const ux = (b.x - a.x) / length;
        const uy = (b.y - a.y) / length;
        const start = { x: a.x + ux * 48, y: a.y + uy * 48 };
        const end = { x: b.x - ux * 50, y: b.y - uy * 50 };
        return <g className="figure-link" key={`${edge.from}${edge.to}`}>
          <line x1={start.x} y1={start.y} x2={end.x - ux * 8} y2={end.y - uy * 8} />
          <polygon points={`${end.x},${end.y} ${end.x - ux * 11 - uy * 6},${end.y - uy * 11 + ux * 6} ${end.x - ux * 11 + uy * 6},${end.y - uy * 11 - ux * 6}`} />
          <text x={(start.x + end.x) / 2 - uy * 20} y={(start.y + end.y) / 2 + ux * 20 + 5}>30%</text>
        </g>;
      })}
      {roles.map((role) => {
        const { x, y } = nodes[role];
        const linked = edges.some((edge) => edge.to === role);
        const source = edges.some((edge) => edge.from === role);
        return <g key={role} className={linked ? 'figure-follower' : source ? 'figure-leader' : 'figure-observer'}>
          <circle cx={x} cy={y} r="27" />
          <text x={x} y={y + 6} className="figure-node">{role}</text>
          {[-1, 1].map((side) => <g key={side}>
            {linked && <circle className="figure-ghost-dot" cx={x + side * 42} cy={y + 18 - raw[role]} r="8" />}
            <circle cx={x + side * 42} cy={y + 18 - shown[role]} r="8" />
          </g>)}
        </g>;
      })}
    </svg>
    <div className="portfolio-figure-controls" role="group" aria-label="Movement topology">
      {presets.map((item, index) => <button key={item.name} type="button" aria-pressed={index === preset} onClick={() => setPreset(index)}>{item.name}</button>)}
      <button type="button" className="figure-play" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
    </div>
    <p className="portfolio-figure-legend">
      <span className="legend-ghost">dashed: tracked hands</span>
      <span className="legend-solid">solid: rendered hands</span>
      <code>arrow = who moves whom</code>
    </p>
  </div>;
}
