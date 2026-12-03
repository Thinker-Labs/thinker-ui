'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { BrandMark } from './BrandMark';
import { useThinkerTheme } from './ThemeControls';
import s from './page.module.css';

export default function SiteHeader() {
  const { light, setLight } = useThinkerTheme();
  const path = usePathname() ?? '';
  const onComponents = path.includes('/components');
  const bar = useRef<HTMLElement>(null);

  // Draggable pill: grab the bar's own background (never its links or the theme
  // switch), drag it around with rubber-band resistance, and on release it
  // springs back to its docked spot with a wobble. Pointer-only; keyboard use
  // and the sticky layout are untouched.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let drag: { id: number; x0: number; y0: number; dx: number; dy: number; vx: number; vy: number } | null = null;
    let raf = 0;
    const rubber = (v: number) => Math.sign(v) * 150 * (1 - Math.exp(-Math.abs(v) / 150));

    const paint = (x: number, y: number) => {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(x * 0.018).toFixed(2)}deg)`;
    };

    const settle = (x0: number, y0: number, vx0: number, vy0: number) => {
      if (reduce) { el.style.transform = ''; return; }
      let x = x0, y = y0, vx = vx0, vy = vy0;
      let last = performance.now();
      const K = 0.16, D = 0.76; // spring pull + damping, per 16.67ms frame
      const tick = (t: number) => {
        const dt = Math.min((t - last) / 16.67 || 1, 2.5);
        last = t;
        vx = (vx - x * K * dt) * Math.pow(D, dt);
        vy = (vy - y * K * dt) * Math.pow(D, dt);
        x += vx * dt;
        y += vy * dt;
        paint(x, y);
        if (Math.abs(x) + Math.abs(y) > 0.3 || Math.abs(vx) + Math.abs(vy) > 0.3) {
          raf = requestAnimationFrame(tick);
        } else {
          el.style.transform = '';
          raf = 0;
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement | null)?.closest('a,button')) return;
      e.preventDefault(); // stop native text selection / drag takeover, which would cancel the pointer
      cancelAnimationFrame(raf);
      raf = 0;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, vx: 0, vy: 0 };
      try { el.setPointerCapture(e.pointerId); } catch {}
      el.dataset.dragging = '';
    };
    const onMove = (e: PointerEvent) => {
      const d = drag;
      if (!d || e.pointerId !== d.id) return;
      const nx = rubber(e.clientX - d.x0);
      const ny = rubber(e.clientY - d.y0);
      d.vx = nx - d.dx;
      d.vy = ny - d.dy;
      d.dx = nx;
      d.dy = ny;
      paint(nx, ny);
    };
    const onUp = (e: PointerEvent) => {
      const d = drag;
      if (!d || e.pointerId !== d.id) return;
      drag = null;
      delete el.dataset.dragging;
      try { el.releasePointerCapture(e.pointerId); } catch {}
      settle(d.dx, d.dy, d.vx, d.vy);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <header
      ref={bar}
      className={s.header}
      data-lens
      data-lens-bend="1.5"
      data-lens-bevel="26"
      data-lens-scale="40"
      data-lens-dispersion="0.85"
      data-glass
    >
      <Link className={s.brand} href="/thinker-ui" aria-label="Thinker UI home">
        <BrandMark className={s.smallBrand} />
        Thinker UI
      </Link>
      <nav className={s.nav} aria-label="Thinker UI navigation">
        <a href="#overview" aria-current={!onComponents ? 'page' : undefined}>Overview</a>
        <Link className={s.primaryLink} href="/thinker-ui/components" aria-current={onComponents ? 'page' : undefined}>Components</Link>
        <a href="/">
          Thinker <span aria-hidden="true">↗</span>
        </a>
      </nav>
      <div className={s.headerEnd}>
        <button
          type="button"
          role="switch"
          aria-checked={!light}
          aria-label="Dark appearance"
          className={s.themeSwitch}
          onClick={e => setLight(!light, e.currentTarget)}
        >
          <span className={s.themeThumb}>{light ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}</span>
        </button>
      </div>
    </header>
  );
}
