'use client';
import { useId, useState } from 'react';
import type { CSSProperties } from 'react';
import { MaterialSwitch } from './components/MaterialSwitch';
import { MaterialSlider } from './components/FormControls';
import { MaterialTabs } from './components/MaterialControls';
import GlassLens from './glass/GlassLens';
import s from './glass-lab.module.css';

const tints = [
  { id: 'clear', label: 'Clear', tint: 'transparent' },
  { id: 'teal', label: 'Teal', tint: 'rgb(52 211 228 / .22)' },
  { id: 'amber', label: 'Amber', tint: 'rgb(255 170 60 / .24)' },
] as const;

/** One lens, four controls. Every control changes the glass the moment you touch it. */
export default function GlassLab() {
  const id = useId();
  const [bend, setBend] = useState(70);
  const [blur, setBlur] = useState(8);
  const [split, setSplit] = useState(50);
  const [on, setOn] = useState(true);
  const [tint, setTint] = useState<(typeof tints)[number]['id']>('clear');
  const t = tints.find(x => x.id === tint)!;
  const vars = { '--lab-blur': `${blur}px`, '--lab-tint': t.tint } as CSSProperties;
  return (
    <section className={s.section} aria-labelledby="lab-title">
      <div className={s.copy}>
        <h2 id="lab-title">
          Tune the glass.
          <br />
          <span>Watch it bend.</span>
        </h2>
        <p>Bend, frost, colour split and tint are four values. Drag the lens across the type.</p>
      </div>
      <div className={s.lab}>
        <div className={s.view} style={vars}>
          <p className={s.words} aria-hidden="true">
            Thinker
            <br />
            UI
          </p>
          <div className={s.lensFrame}>
            {/* key remounts the lens so the new bend, dispersion and bevel redraw its map */}
            <GlassLens key={`${on}-${bend}-${split}`} size={220} bend={on ? bend / 40 : 0} dispersion={split / 50} start={{ x: 0.5, y: 0.45 }} label="Lens in the glass lab. Drag to move it." />
          </div>
          <div className={s.tintLayer} aria-hidden="true" />
        </div>
        <div className={s.panel} data-lens data-lens-bevel="22" data-lens-scale="22">
          <div className={s.row}>
            <MaterialSwitch checked={on} onChange={setOn} label="Refraction" />
            <span className={s.rowText}>
              <strong>Refraction</strong>
              <small>{on ? 'On. The rim bends the type.' : 'Off. Frost only.'}</small>
            </span>
          </div>
          <MaterialSlider label="Bend" value={bend} onChange={setBend} min={0} max={100} unit="%" />
          <MaterialSlider label="Frost" value={blur} onChange={setBlur} min={0} max={24} unit="px" />
          <MaterialSlider label="Colour split" value={split} onChange={setSplit} min={0} max={100} unit="%" />
          <MaterialTabs label="Tint" value={tint} onChange={v => setTint(v as typeof tint)} items={tints.map(x => ({ id: x.id, label: x.label, content: '' }))} />
        </div>
      </div>
      <p className={s.note} id={id}>Local state only. Nothing is sent or saved.</p>
    </section>
  );
}
