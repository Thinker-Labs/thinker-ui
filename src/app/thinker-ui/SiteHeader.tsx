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
  const onMcp = path.includes('/thinker-ui/mcp');
  const bar = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const target = useRef<{ l: number; w: number } | null>(null);
  const started = useRef(false);

  // One filled silhouette: a raised head block over the brand whose right edge
  // swoops in an S-curve down into a lower band that holds the tabs and toggle.
  const shape = useCallback(() => {
    const h = bar.current;
    const br = brandRef.current;
    const p = pathRef.current;
    if (!h || !br || !p) return;
    const W = h.offsetWidth, H = h.offsetHeight;
    const hw = br.offsetLeft + br.offsetWidth + 6;
    const bt = 9, r = 24, rb = (H - bt) / 2;
    p.setAttribute('d',
      `M${r} 0 H${hw - 14} C${hw + 14} 0 ${hw + 10} ${bt} ${hw + 34} ${bt} H${W - rb} ` +
      `A${rb} ${rb} 0 0 1 ${W - rb} ${H} H${r} A${r} ${r} 0 0 1 0 ${H - r} V${r} A${r} ${r} 0 0 1 ${r} 0Z`);
    if (glassRef.current) glassRef.current.style.clipPath = `path('${p.getAttribute('d')}')`;
    const q = (id: string) => h.querySelector(`[data-fx="${id}"]`);
    q('caustic')?.setAttribute('cx', String(hw + 30));
    q('caustic')?.setAttribute('cy', String(bt + 2));
    const sh = q('sheen');
    if (sh) {
      sh.setAttribute('height', String(H));
      sh.querySelector('animate')?.setAttribute('values', `${-W * 0.5};${W}`);
    }
    q('gloss')?.setAttribute('width', String(W));
    q('gloss')?.setAttribute('height', String(H * 0.5));
    h.querySelector('svg')?.setAttribute('viewBox', `0 0 ${W} ${H}`);
  }, []);

  // Liquid tab indicator: glides between tabs, stretching along its travel.
  const glide = useSpring(0, (x, v) => {
    const el = pillRef.current;
    if (!el) return;
    const tg = target.current;
    if (!tg) { el.style.opacity = '0'; return; }
    const k = Math.min(Math.abs(v) / 90, 1);
    el.style.opacity = '1';
    el.style.width = `${(tg.w + k * 26).toFixed(1)}px`;
    el.style.transform = `translateX(${(x - k * 13).toFixed(1)}px) scaleY(${(1 - k * 0.1).toFixed(3)})`;
  }, { stiffness: 230, damping: 13, precision: 0.001 });

  const measure = useCallback((el: Element | null | undefined) =>
    el instanceof HTMLElement ? { l: el.offsetLeft, w: el.offsetWidth } : null, []);
  const activeTab = useCallback(
    () => navRef.current?.querySelector('[data-tab][aria-current="page"]') ?? null, []);
  const aim = useCallback((tg: { l: number; w: number } | null, snap: boolean) => {
    target.current = tg;
    if (!tg) { if (pillRef.current) pillRef.current.style.opacity = '0'; started.current = false; return; }
    if (snap || !started.current) { glide.jump(tg.l); started.current = true; }
    else glide.set(tg.l);
  }, [glide]);
  const onTabOver = useCallback((e: React.PointerEvent) => {
    const el = (e.target as HTMLElement).closest('[data-tab]');
    if (el) aim(measure(el), false);
  }, [aim, measure]);
  const onNavLeave = useCallback(() => aim(measure(activeTab()), false), [aim, measure, activeTab]);

  useEffect(() => {
    const fit = () => { shape(); aim(measure(activeTab()), true); };
    fit();
    const ro = new ResizeObserver(fit);
    if (bar.current) ro.observe(bar.current);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [shape, aim, measure, activeTab, onComponents, onMcp]);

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
    <header ref={bar} className={s.header}>
      <div ref={glassRef} className={s.glassBody} data-lens data-lens-bend="1.9" data-lens-bevel="30" data-lens-scale="52" data-lens-dispersion="1" aria-hidden="true" />
      <svg className={s.lineSvg} aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <path ref={pathRef} id="tnShape" />
          <clipPath id="tnClip"><use href="#tnShape" /></clipPath>
          <linearGradient id="tnBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className={s.stopA} /><stop offset="1" className={s.stopB} /></linearGradient>
          <linearGradient id="tnRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className={s.rimHi} /><stop offset=".45" className={s.rimMid} /><stop offset="1" className={s.rimLo} /></linearGradient>
          <linearGradient id="tnGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".07" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <linearGradient id="tnSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="tnCaustic"><stop offset="0" stopColor="#fff" stopOpacity=".09" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>
        <use href="#tnShape" className={s.shapeBody} />
        <g clipPath="url(#tnClip)">
          <rect data-fx="gloss" x="0" y="0" fill="url(#tnGloss)" />
          <rect data-fx="sheen" x="0" y="0" width="140" fill="url(#tnSheen)" transform="skewX(-18)">
            <animate attributeName="x" values="-300;900" dur="6.5s" repeatCount="indefinite" />
          </rect>
          <ellipse data-fx="caustic" rx="34" ry="14" fill="url(#tnCaustic)" />
        </g>
        <use href="#tnShape" fill="none" stroke="url(#tnRim)" strokeWidth="1.5" className={s.shapeRim} />
      </svg>
      <Link ref={brandRef} className={s.brand} href="/thinker-ui" aria-label="Thinker UI home">
        <BrandMark className={s.smallBrand} />
        <span className={s.brandWord}>Thinker UI</span>
      </Link>
      <nav className={s.nav} aria-label="Thinker UI navigation" ref={navRef} onPointerOver={onTabOver} onPointerLeave={onNavLeave}>
        <span ref={pillRef} className={s.navPill} aria-hidden="true" />
        <Link data-tab className={s.primaryLink} href="/thinker-ui/components" aria-current={onComponents ? 'page' : undefined}>Components</Link>
        <Link data-tab href="/thinker-ui/mcp" aria-current={onMcp ? 'page' : undefined}>MCP</Link>
        <a data-tab className={s.thinkerLabTab} href="/">
          <span className={s.labPrefix}>{'Thinker\u00a0'}</span>Lab
        </a>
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
      </nav>
    </header>
  );
}
