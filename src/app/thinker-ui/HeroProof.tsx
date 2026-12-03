'use client';
import { useEffect, useRef, useState } from 'react';
import { ThinkerAvatar, type ThinkerAvatarState } from './components/ThinkerAvatar';
import { MaterialTabs } from './components/MaterialControls';
import { thinkerCast } from './components/avatar-cast';
import type { AvatarDefinition } from '@/vendor/open-bot-avatar';
import s from './hero-proof.module.css';

const fox = thinkerCast.find(c => c.id === 'fox') as AvatarDefinition;
const lines: Record<string, string> = { idle: 'Waiting for input.', working: 'Running tools.', done: 'Done. Nothing left open.' };

/** Grab the character and move it: follows the pointer with a soft rubber limit, springs home on release.
    Touch and mouse via pointer events. Reduced motion snaps back with no spring. */
function useGrab() {
  const el = useRef<HTMLDivElement>(null);
  const st = useRef({ x: 0, y: 0, vx: 0, vy: 0, raf: 0, drag: null as null | { id: number; sx: number; sy: number; px: number; py: number; lx: number; ly: number; lt: number } });
  const paint = (x: number, y: number, vx: number) => {
    const n = el.current; if (!n) return;
    const tilt = Math.max(-14, Math.min(14, vx * 0.012));
    n.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg) scale(${st.current.drag ? 1.06 : 1})`;
  };
  const rubber = (v: number) => Math.sign(v) * 240 * (1 - Math.exp(-Math.abs(v) / 240));
  const home = () => {
    const s0 = st.current; cancelAnimationFrame(s0.raf);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { s0.x = s0.y = s0.vx = s0.vy = 0; paint(0, 0, 0); return; }
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.032); last = t;
      const K = 190, D = 15;
      s0.vx += (-K * s0.x - D * s0.vx) * dt; s0.vy += (-K * s0.y - D * s0.vy) * dt;
      s0.x += s0.vx * dt; s0.y += s0.vy * dt;
      paint(s0.x, s0.y, s0.vx);
      if (Math.hypot(s0.x, s0.y) < 0.15 && Math.hypot(s0.vx, s0.vy) < 2) { s0.x = s0.y = s0.vx = s0.vy = 0; paint(0, 0, 0); return; }
      s0.raf = requestAnimationFrame(tick);
    };
    s0.raf = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);
  const props = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 || st.current.drag) return;
      cancelAnimationFrame(st.current.raf);
      e.currentTarget.setPointerCapture(e.pointerId);
      const s0 = st.current;
      s0.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, px: s0.x, py: s0.y, lx: e.clientX, ly: e.clientY, lt: performance.now() };
      el.current?.setAttribute('data-grabbing', '');
      paint(s0.x, s0.y, 0);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const s0 = st.current, d = s0.drag; if (!d || d.id !== e.pointerId) return;
      const now = performance.now(), dt = Math.max((now - d.lt) / 1000, 0.001);
      const nx = rubber(d.px + e.clientX - d.sx), ny = rubber(d.py + e.clientY - d.sy);
      s0.vx = 0.6 * s0.vx + 0.4 * ((nx - s0.x) / dt); s0.vy = 0.6 * s0.vy + 0.4 * ((ny - s0.y) / dt);
      s0.x = nx; s0.y = ny; d.lt = now;
      paint(nx, ny, s0.vx);
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      const s0 = st.current; if (!s0.drag || s0.drag.id !== e.pointerId) return;
      s0.drag = null; el.current?.removeAttribute('data-grabbing'); home();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => {
      const s0 = st.current; if (!s0.drag) return;
      s0.drag = null; el.current?.removeAttribute('data-grabbing'); home();
    },
  };
  return { el, props };
}

/** Real components in the hero: the tabs are the library's MaterialTabs, the character is ThinkerAvatar. */
export default function HeroProof() {
  const [state, setState] = useState<'idle' | 'working' | 'done'>('idle');
  const grab = useGrab();
  return (
    <div className={s.proof} data-lens data-lens-bend="1.3" data-lens-bevel="24" data-lens-scale="32" data-glass>
      <div className={s.pet}><div ref={grab.el} className={s.grab} {...grab.props}><ThinkerAvatar definition={fox} state={state as ThinkerAvatarState} color="#b9ae97" size={120} /></div></div>
      <div className={s.side}>
        <p className={s.label}>Pick a state. The character answers.</p>
        <MaterialTabs label="Character state" value={state} onChange={v => setState(v as typeof state)} items={(['idle', 'working', 'done'] as const).map(id => ({ id, label: id[0].toUpperCase() + id.slice(1), content: lines[id] }))} />
      </div>
    </div>
  );
}
