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
  const pathRef = useRef<SVGPathElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const geo = useRef({ l: 0, w: 0, W: 0, end: 0, top: 3, base: 46 });
  const aimed = useRef({ l: 0, w: 0 });
  const started = useRef(false);

  // The nav is one thin line. It runs low under the tabs and rises as a liquid
  // bump over one item (the brand at rest). Position and width are two springs,
  // so the bump stretches and wobbles as it glides to whatever you hover.
  const draw = useCallback((v: number) => {
    const p = pathRef.current;
    const g = geo.current;
    if (!p || !g.W) return;
    const k = Math.min(Math.abs(v) / 120, 1);
    const pad = 12 + k * 10;
    const x0 = g.l - pad;
    const x1 = g.l + g.w + pad;
    const top = g.top + k * 6;
    const B = g.base;
    const sh = 26;
    const d =
      `M0 ${B} H${(x0 - sh).toFixed(1)} ` +
      `C${(x0 - sh * 0.35).toFixed(1)} ${B} ${(x0 - sh * 0.45).toFixed(1)} ${top.toFixed(1)} ${(x0 + 8).toFixed(1)} ${top.toFixed(1)} ` +
      `H${(x1 - 8).toFixed(1)} ` +
      `C${(x1 + sh * 0.45).toFixed(1)} ${top.toFixed(1)} ${(x1 + sh * 0.35).toFixed(1)} ${B} ${(x1 + sh).toFixed(1)} ${B} ` +
      `H${g.end.toFixed(1)}`;
    p.setAttribute('d', d);
  }, []);
  const posSpring = useSpring(0, (x, v) => { geo.current.l = x; draw(v); }, { stiffness: 260, damping: 15, precision: 0.01 });
  const widSpring = useSpring(0, (x) => { geo.current.w = x; draw(0); }, { stiffness: 300, damping: 17, precision: 0.01 });

  const measure = useCallback((el: Element | null | undefined) => {
    const h = bar.current;
    if (!h || !(el instanceof HTMLElement)) return null;
    const hr = h.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { l: r.left - hr.left, w: r.width };
  }, []);

  const refit = useCallback(() => {
    const h = bar.current;
    const e = endRef.current;
    if (!h || !e) return;
    const hr = h.getBoundingClientRect();
    geo.current.W = hr.width;
    geo.current.base = hr.height - 4;
    geo.current.end = e.getBoundingClientRect().left - hr.left - 2;
    const svg = h.querySelector('svg');
    if (svg) svg.setAttribute('viewBox', `0 0 ${hr.width} ${hr.height}`);
  }, []);

  const aim = useCallback((t: { l: number; w: number } | null, snap: boolean) => {
    if (!t) return;
    aimed.current = t;
    if (snap || !started.current) { posSpring.jump(t.l); widSpring.jump(t.w); started.current = true; }
    else { posSpring.set(t.l); widSpring.set(t.w); }
  }, [posSpring, widSpring]);

  const home = useCallback(() => measure(brandRef.current), [measure]);

  const onTabOver = useCallback((e: React.PointerEvent) => {
    const t = (e.target as HTMLElement).closest('[data-tab]');
    if (t) aim(measure(t), false);
  }, [aim, measure]);
  const onLeave = useCallback(() => aim(home(), false), [aim, home]);

  useEffect(() => {
    const fit = () => { refit(); aim(home(), true); };
    fit();
    const ro = new ResizeObserver(fit);
    if (bar.current) ro.observe(bar.current);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [refit, aim, home]);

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
    <header ref={bar} className={s.header} onPointerLeave={onLeave}>
      <svg className={s.lineSvg} aria-hidden="true" preserveAspectRatio="none">
        <path ref={pathRef} className={s.linePath} />
      </svg>
      <Link ref={brandRef} data-tab className={s.brand} href="/thinker-ui" aria-label="Thinker UI home" onPointerOver={onTabOver}>
        <BrandMark className={s.smallBrand} />
        <span className={s.brandWord}>Thinker UI</span>
      </Link>
      <nav className={s.nav} aria-label="Thinker UI navigation" onPointerOver={onTabOver}>
        <Link data-tab className={s.primaryLink} href="/thinker-ui/components" aria-current={onComponents ? 'page' : undefined}>Components</Link>
        <Link data-tab className={s.soonTab} href="/thinker-ui">
          MCP <span className={s.soonChip}>Soon</span>
        </Link>
        <a data-tab className={s.thinkerLabTab} href="/">
          Labs <span aria-hidden="true">↗</span>
        </a>
      </nav>
      <div className={s.headerEnd} ref={endRef}>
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
