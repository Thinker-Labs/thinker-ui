'use client';
import { useEffect, useRef, useState } from 'react';
import f from './Fit.module.css';

/** Scales a live component down until it fits its box, and only down.
 *  It measures the component's own overflow, so a wide table or a tall receipt
 *  lands inside the tile instead of being cropped. */
export default function Fit({ children, className }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const b = box.current;
    const i = inner.current;
    if (!b || !i) return;
    const measure = () => {
      const child = i.firstElementChild as HTMLElement | null;
      if (!child) return;
      const bw = b.clientWidth;
      const bh = b.clientHeight;
      const iw = Math.max(child.scrollWidth, child.offsetWidth);
      const ih = Math.max(child.scrollHeight, child.offsetHeight);
      if (!bw || !bh || !iw || !ih) return;
      setScale(Math.min(1, (bw - 12) / iw, (bh - 12) / ih));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className={`${f.box} ${className || ''}`}>
      <div ref={inner} className={f.inner} style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
