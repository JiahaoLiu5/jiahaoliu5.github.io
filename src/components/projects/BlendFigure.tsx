'use client';

import { useEffect, useId, useRef, useState } from 'react';

type Point = { x: number; y: number };

const HEAD_Y = 74;
const UPPER = 62;
const FORE = 60;

const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const mix = (a: Point, b: Point, ratio: number): Point => ({ x: a.x * (1 - ratio) + b.x * ratio, y: a.y * (1 - ratio) + b.y * ratio });

/** Two-bone IK in the plane. Picks the elbow that bends away from the body (side is -1 or 1). */
function elbow(shoulder: Point, hand: Point, side: number): Point {
  const dx = hand.x - shoulder.x;
  const dy = hand.y - shoulder.y;
  const d = Math.min(Math.hypot(dx, dy) || 1, UPPER + FORE - 1);
  const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
  const ux = dx / d;
  const uy = dy / d;
  const options = [1, -1].map((sign) => ({ x: shoulder.x + ux * a - uy * h * sign, y: shoulder.y + uy * a + ux * h * sign }));
  return options[0].x * side > options[1].x * side ? options[0] : options[1];
}
/** Hand positions relative to each person's own head. */
function leaderHands(t: number): [Point, Point] {
  return [
    { x: -84 - 14 * Math.sin(t * 1.1), y: 46 - 74 * Math.max(0, Math.sin(t * 0.9)) },
    { x: 84 + 16 * Math.sin(t * 1.5), y: 40 - 78 * Math.max(0, Math.sin(t * 0.9 + 2.4)) },
  ];
}
function followerHands(t: number): [Point, Point] {
  return [
    { x: -70 + 5 * Math.sin(t * 0.7), y: 128 + 5 * Math.sin(t * 0.8) },
    { x: 70 + 5 * Math.sin(t * 0.6 + 1), y: 126 + 6 * Math.sin(t * 0.9 + 0.5) },
  ];
}

function Arms({ head, hands, className }: { head: Point; hands: [Point, Point]; className: string }) {
  return <g className={className}>
    {hands.map((offset, index) => {
      const side = index === 0 ? -1 : 1;
      const shoulder = { x: head.x + side * 38, y: head.y + 52 };
      const hand = add(head, offset);
      const joint = elbow(shoulder, hand, side);
      return <g key={side}>
        <polyline points={`${shoulder.x},${shoulder.y} ${joint.x},${joint.y} ${hand.x},${hand.y}`} />
        <circle cx={hand.x} cy={hand.y} r="10" />
      </g>;
    })}
  </g>;
}

function Body({ head, className }: { head: Point; className: string }) {
  return <g className={className}>
    <circle cx={head.x} cy={head.y} r="27" />
    <rect x={head.x - 29} y={head.y - 12} width="58" height="18" rx="7" className="figure-visor" />
    <path d={`M${head.x - 42},${head.y + 56} q0,-20 20,-20 h44 q20,0 20,20 v98 q0,14 -14,14 h-56 q-14,0 -14,-14 z`} />
  </g>;
}

/** Live version of the blend used in the system: hand* = (1 - r) own + r leader. */
export default function BlendFigure() {
  const [ratio, setRatio] = useState(0.3);
  const [time, setTime] = useState(1.5);
  const [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting && !motion.matches), { threshold: 0.2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) { last.current = null; return; }
    let frame = 0;
    const step = (now: number) => {
      if (last.current !== null) setTime((value) => value + Math.min(0.05, (now - (last.current ?? now)) / 1000));
      last.current = now;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const leader = { x: 190, y: HEAD_Y };
  const follower = { x: 530, y: HEAD_Y };
  const source = leaderHands(time);
  const own = followerHands(time);
  const rendered: [Point, Point] = [mix(own[0], source[0], ratio), mix(own[1], source[1], ratio)];
  const percent = Math.round(ratio * 100);

  return <div className="portfolio-figure" ref={root}>
    <svg viewBox="0 0 720 262" role="img" aria-label="Two schematic avatars. The leader raises each hand; the follower's rendered hands move part of the way with them.">
      <text x={leader.x} y="30" className="figure-label">Leader</text>
      <text x={follower.x} y="30" className="figure-label">Follower</text>
      <Body head={leader} className="figure-leader" />
      <Arms head={leader} hands={source} className="figure-leader figure-arms" />
      <Body head={follower} className="figure-follower" />
      <Arms head={follower} hands={own} className="figure-ghost figure-arms" />
      <Arms head={follower} hands={rendered} className="figure-follower figure-arms" />
      <g className="figure-link">
        <line x1="306" y1="150" x2="402" y2="150" />
        <path d="M402,150 l-10,-6 v12 z" />
        <text x="354" y="138">{percent}%</text>
      </g>
    </svg>
    <div className="portfolio-figure-controls">
      <label htmlFor={`${id}-ratio`}>Blend ratio</label>
      <input id={`${id}-ratio`} type="range" min="0" max="100" step="1" value={percent} onChange={(event) => setRatio(Number(event.target.value) / 100)} />
      <output htmlFor={`${id}-ratio`}>{percent}%</output>
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
    </div>
    <p className="portfolio-figure-legend">
      <span className="legend-ghost">dashed: the follower&apos;s tracked arms</span>
      <span className="legend-solid">solid: what everyone sees</span>
      <code>hand* = (1 − r) · own + r · leader</code>
    </p>
  </div>;
}
