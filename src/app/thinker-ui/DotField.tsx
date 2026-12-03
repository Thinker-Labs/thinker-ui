'use client';
import { useEffect, useRef } from 'react';

type Dot = { x: number; y: number; ox: number; oy: number; vx: number; vy: number; s: number };

const GAP = 26;
const RADIUS = 150;

export default function DotField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, running = false;
    let dots: Dot[] = [];
    const ptr = { x: -9999, y: -9999, active: false };
    const waves: { x: number; y: number; t: number }[] = [];
    let color = '0,0,0', accent = '0,136,255';

    const readTheme = () => {
      const dark = document.documentElement.getAttribute('data-thinker-theme') === 'dark';
      color = dark ? '255,255,255' : '10,10,10';
      accent = '0,136,255';
    };

    const build = () => {
      const r = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const cols = Math.ceil(w / GAP) + 1, rows = Math.ceil(h / GAP) + 1;
      const ox = (w - (cols - 1) * GAP) / 2, oy = (h - (rows - 1) * GAP) / 2;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const x = ox + i * GAP, y = oy + j * GAP;
        dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, s: 0 });
      }
      draw();
    };

    const step = (dt: number) => {
      const k = 0.085, damp = 0.86;
      const now = performance.now();
      for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].t > 1400) waves.splice(i, 1);
      let moving = false;
      for (const d of dots) {
        let fx = (d.ox - d.x) * k, fy = (d.oy - d.y) * k;
        if (ptr.active) {
          const dx = d.x - ptr.x, dy = d.y - ptr.y, dist = Math.hypot(dx, dy);
          if (dist < RADIUS && dist > 0.01) {
            const p = 1 - dist / RADIUS, f = p * p * 5.5;
            fx += (dx / dist) * f; fy += (dy / dist) * f;
          }
        }
        for (const wv of waves) {
          const age = (now - wv.t) / 1000, front = age * 520;
          const dx = d.ox - wv.x, dy = d.oy - wv.y, dist = Math.hypot(dx, dy);
          const band = Math.abs(dist - front);
          if (band < 60 && dist > 0.01) {
            const f = (1 - band / 60) * 7 * Math.max(0, 1 - age / 1.4);
            fx += (dx / dist) * f; fy += (dy / dist) * f;
          }
        }
        d.vx = (d.vx + fx * dt) * damp; d.vy = (d.vy + fy * dt) * damp;
        d.x += d.vx * dt; d.y += d.vy * dt;
        const disp = Math.hypot(d.x - d.ox, d.y - d.oy);
        d.s += (Math.min(disp / 40, 1) - d.s) * 0.25;
        if (disp > 0.05 || Math.abs(d.vx) + Math.abs(d.vy) > 0.05) moving = true;
      }
      return moving || ptr.active || waves.length > 0;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const fade = Math.min(1, Math.max(0.25, 1 - Math.abs(d.oy - h * 0.45) / (h * 0.75)));
        const near = ptr.active ? Math.max(0, 1 - Math.hypot(d.x - ptr.x, d.y - ptr.y) / RADIUS) : 0;
        const t = Math.max(d.s, near);
        const r = 1.25 + t * 1.9;
        ctx.fillStyle = t > 0.08
          ? `rgba(${accent},${(0.35 + t * 0.55).toFixed(3)})`
          : `rgba(${color},${(0.2 * fade).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 6.2832); ctx.fill();
      }
    };

    let last = 0;
    const loop = (ts: number) => {
      const dt = Math.min((ts - last) / 16.67 || 1, 2.5); last = ts;
      const more = step(dt);
      draw();
      if (more && visible) raf = requestAnimationFrame(loop); else running = false;
    };
    const kick = () => { if (!running && visible && !reduce) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } };

    const toLocal = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      ptr.active = p.inside; ptr.x = p.x; ptr.y = p.y; kick();
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!p.inside || reduce) return;
      waves.push({ x: p.x, y: p.y, t: performance.now() }); kick();
    };
    const onLeave = () => { ptr.active = false; kick(); };

    readTheme(); build();
    const ro = new ResizeObserver(build); ro.observe(host);
    const mo = new MutationObserver(() => { readTheme(); draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-thinker-theme'] });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); });
    io.observe(host);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
