'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';
import { BrandMark } from './BrandMark';
import { useThinkerTheme } from './ThemeControls';
import { useSpring } from './components/useSpring';
import s from './page.module.css';

export default function SiteHeader() {
  const { light, setLight } = useThinkerTheme();
  const path = usePathname() ?? '';
  const onComponents = path.includes('/components');
  const bar = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const target = useRef<{ l: number; w: number } | null>(null);
  const started = useRef(false);

  // Liquid tab indicator: a glass blob that glides between tabs, stretching
  // along its travel and squashing a touch, then settling with overshoot.
  const glide = useSpring(0, (x, v) => {
    const el = pillRef.current;
    if (!el) return;
    const t = target.current;
    if (!t) { el.style.opacity = '0'; return; }
    const k = Math.min(Math.abs(v) / 90, 1);
    el.style.opacity = '1';
    el.style.width = `${(t.w + k * 30).toFixed(1)}px`;
    el.style.transform = `translateX(${(x - k * 15).toFixed(1)}px) scaleY(${(1 - k * 0.1).toFixed(3)})`;
  }, { stiffness: 340, damping: 19, precision: 0.001 });

  const measure = useCallback((el: Element | null | undefined) =>
    el instanceof HTMLElement ? { l: el.offsetLeft, w: el.offsetWidth } : null, []);

  const activeTab = useCallback(
    () => navRef.current?.querySelector('[data-tab][aria-current="page"]') ?? null,
    [],
  );

  const aim = useCallback((t: { l: number; w: number } | null, snap: boolean) => {
    target.current = t;
    if (!t) { if (pillRef.current) pillRef.current.style.opacity = '0'; started.current = false; return; }
    if (snap || !started.current) { glide.jump(t.l); started.current = true; }
    else glide.set(t.l);
  }, [glide]);

  const onTabOver = useCallback((e: React.PointerEvent) => {
    const t = (e.target as HTMLElement).closest('[data-tab]');
    if (!t) return;
    aim(measure(t), false);
  }, [aim, measure]);

  const onNavLeave = useCallback(() => {
    aim(measure(activeTab()), false);
  }, [aim, measure, activeTab]);

  // Rest on the active tab; hidden on pages with no active tab. Re-snap on resize.
  useEffect(() => {
    aim(measure(activeTab()), true);
    const onResize = () => aim(measure(navRef.current?.querySelector('[data-tab][data-hover]') ?? activeTab()), true);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [aim, measure, activeTab, onComponents]);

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
      data-lens-bend="1.9"
      data-lens-bevel="30"
      data-lens-scale="52"
      data-lens-dispersion="1"
      data-glass
    >
      <Link className={`${s.brand} ${s.brandBulge}`} href="/thinker-ui" aria-label="Thinker UI home">
        <BrandMark className={s.smallBrand} />
        Thinker UI
      </Link>
      <nav className={s.nav} aria-label="Thinker UI navigation" ref={navRef} onPointerOver={onTabOver} onPointerLeave={onNavLeave}>
        <span ref={pillRef} className={s.navPill} aria-hidden="true" />
        <Link data-tab className={s.primaryLink} href="/thinker-ui/components" aria-current={onComponents ? 'page' : undefined}>Components</Link>
        <Link data-tab className={s.soonTab} href="/thinker-ui">
          MCP <span className={s.soonChip}>Soon</span>
        </Link>
        <a data-tab className={s.thinkerLabTab} href="/">
          Labs <span aria-hidden="true">↗</span>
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
