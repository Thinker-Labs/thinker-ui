'use client';
import { useEffect } from 'react';
import { buildFilter, supportsLens, type LensOptions } from './lens';

const num = (v: string | undefined, d: number) => (v !== undefined && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : d);

/**
 * Mount once per page. It draws a lens filter for every element marked data-lens,
 * keeps it sized with the element, and lights glass under the pointer.
 * Without it, glass still frosts and tints; it just does not bend.
 */
export default function GlassRuntime() {
  // "/" jumps to the collection search, the way a docs site should.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const search = document.querySelector<HTMLInputElement>('#collection-browser input[type="search"]');
      if (!search) return;
      e.preventDefault();
      search.focus();
      search.select();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-transparency: reduce)').matches;
    const lens = supportsLens() && !reduced;
    let svg: SVGSVGElement | null = null;
    const ro = new ResizeObserver(entries => entries.forEach(e => queue(e.target as HTMLElement)));
    const live = new Map<HTMLElement, { id: string; w: number; h: number; key: string }>();
    const pending = new Set<HTMLElement>();
    let frame = 0;
    let seq = 0;

    function queue(el: HTMLElement) {
      pending.add(el);
      if (!frame) frame = requestAnimationFrame(flush);
    }

    function options(el: HTMLElement): LensOptions {
      const d = el.dataset;
      return { bend: num(d.lensBend, 1), bevel: num(d.lensBevel, 22), dispersion: num(d.lensDispersion, 0.6), scale: num(d.lensScale, 26) };
    }

    function paint(el: HTMLElement) {
      if (!el.isConnected) return;
      const box = el.getBoundingClientRect();
      const w = Math.round(el.offsetWidth || box.width);
      const h = Math.round(el.offsetHeight || box.height);
      if (w < 8 || h < 8) return;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const o = options(el);
      const key = `${w}x${h}r${Math.round(radius)}:${o.bend},${o.bevel},${o.dispersion},${o.scale}`;
      const prev = live.get(el);
      if (prev && prev.key === key) return;
      svg ??= (() => {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('aria-hidden', 'true');
        s.setAttribute('width', '0');
        s.setAttribute('height', '0');
        s.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
        s.append(document.createElementNS('http://www.w3.org/2000/svg', 'defs'));
        document.body.append(s);
        return s;
      })();
      const id = prev?.id ?? `tg-lens-${++seq}`;
      const defs = svg.firstElementChild as SVGDefsElement;
      defs.querySelector(`#${id}`)?.remove();
      defs.append(buildFilter(id, w, h, radius, o));
      live.set(el, { id, w, h, key });
      el.style.setProperty('--tg-lens', `url(#${id})`);
    }

    function flush() {
      frame = 0;
      pending.forEach(paint);
      pending.clear();
      live.forEach((v, el) => {
        if (el.isConnected) return;
        svg?.querySelector(`#${v.id}`)?.remove();
        ro.unobserve(el);
        live.delete(el);
      });
    }

    function scan(node: ParentNode) {
      node.querySelectorAll<HTMLElement>('[data-lens]').forEach(el => {
        if (live.has(el) || pending.has(el)) return;
        ro.observe(el);
        queue(el);
      });
    }

    if (lens) {
      root.dataset.tgLens = 'on';
      scan(document);
    }
    const mo = new MutationObserver(records => {
      for (const r of records) {
        if (lens) {
          r.addedNodes.forEach(n => {
            if (!(n instanceof HTMLElement)) return;
            if (n.hasAttribute('data-lens') && !live.has(n)) { ro.observe(n); queue(n); }
            scan(n);
          });
          if (r.type === 'attributes' && r.target instanceof HTMLElement && r.attributeName?.startsWith('data-lens')) queue(r.target);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-lens-bend', 'data-lens-bevel', 'data-lens-scale', 'data-lens-dispersion'] });

    // Light under the pointer, for any element that carries data-glass.
    const onMove = (e: PointerEvent) => {
      const t = (e.target as HTMLElement | null)?.closest?.('[data-glass]') as HTMLElement | null;
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--tg-x', `${e.clientX - r.left}px`);
      t.style.setProperty('--tg-y', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      mo.disconnect();
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
      svg?.remove();
      delete root.dataset.tgLens;
    };
  }, []);
  return null;
}
