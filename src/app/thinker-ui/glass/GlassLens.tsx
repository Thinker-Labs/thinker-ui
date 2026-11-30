'use client';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import s from './lens.module.css';

/**
 * A draggable lens. It bends whatever sits behind it, so put it over type or an image.
 * It drifts on its own until you touch it, and holds still under reduced motion.
 */
export default function GlassLens({
  size = 210,
  bend = 1.5,
  dispersion = 0.8,
  label = 'Glass lens. Drag to move it.',
  start = { x: 0.5, y: 0.5 },
  drift = true,
}: {
  size?: number;
  bend?: number;
  dispersion?: number;
  label?: string;
  start?: { x: number; y: number };
  drift?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pressed, setPressed] = useState(false);
  const pos = useRef({ x: 0, y: 0, ready: false });
  const touched = useRef(false);
  const grab = useRef({ dx: 0, dy: 0 });

  const place = (x: number, y: number) => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const maxX = parent.clientWidth - size;
    const maxY = parent.clientHeight - size;
    pos.current.x = Math.min(Math.max(x, 0), Math.max(maxX, 0));
    pos.current.y = Math.min(Math.max(y, 0), Math.max(maxY, 0));
    el.style.transform = `translate3d(${pos.current.x}px,${pos.current.y}px,0)`;
  };

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const home = () => place((parent.clientWidth - size) * start.x, (parent.clientHeight - size) * start.y);
    home();
    pos.current.ready = true;
    const ro = new ResizeObserver(() => (touched.current ? place(pos.current.x, pos.current.y) : home()));
    ro.observe(parent);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    if (drift && !reduce) {
      const t0 = performance.now();
      const tick = (t: number) => {
        if (touched.current) return;
        const k = (t - t0) / 1000;
        const w = parent.clientWidth - size;
        const h = parent.clientHeight - size;
        place(w * (start.x + Math.sin(k * 0.55) * 0.2), h * (start.y + Math.sin(k * 0.8 + 1) * 0.12));
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, start.x, start.y, drift]);

  function down(e: PointerEvent<HTMLButtonElement>) {
    touched.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { dx: e.clientX - pos.current.x, dy: e.clientY - pos.current.y };
    setPressed(true);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    place(e.clientX - grab.current.dx, e.clientY - grab.current.dy);
  }
  function key(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 48 : 16;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = d[e.key];
    if (!m) return;
    e.preventDefault();
    touched.current = true;
    place(pos.current.x + m[0], pos.current.y + m[1]);
  }

  return (
    <button
      ref={ref}
      type="button"
      className={s.lens}
      data-lens
      data-lens-bend={bend}
      data-lens-bevel={Math.round(size * 0.46)}
      data-lens-dispersion={dispersion}
      data-lens-scale={Math.round(size * 0.22)}
      data-pressed={pressed || undefined}
      aria-label={label}
      style={{ '--lens-size': `${size}px` } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onKeyDown={key}
    />
  );
}
