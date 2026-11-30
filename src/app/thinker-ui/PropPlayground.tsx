'use client';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { MaterialSlider } from './components/FormControls';
import { MaterialTabs } from './components/MaterialControls';
import { MaterialSwitch } from './components/MaterialSwitch';
import { useThinkerTheme } from './ThemeControls';
import s from './playground.module.css';

const tints = [
  { id: 'clear', label: 'Clear', css: 'transparent' },
  { id: 'blue', label: 'Blue', css: 'rgb(0 136 255 / .18)' },
  { id: 'warm', label: 'Warm', css: 'rgb(232 217 181 / .2)' },
] as const;

/** The signature moment: four values, one real component, and the code that makes it. */
export default function PropPlayground() {
  const [radius, setRadius] = useState(22);
  const [blur, setBlur] = useState(14);
  const [tint, setTint] = useState<(typeof tints)[number]['id']>('clear');
  const [on, setOn] = useState(true);
  const { light, setLight } = useThinkerTheme();
  const t = tints.find(x => x.id === tint)!;
  const style = {
    borderRadius: `${radius}px`,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    background: t.css,
  } as CSSProperties;
  const code = `.surface {
  border-radius: ${radius}px;
  backdrop-filter: blur(${blur}px);
  background: ${t.css};
  border: 1px solid var(--tg-edge);
}`;
  return (
    <section className={s.section} aria-labelledby="lab-title">
      <div className={s.copy}>
        <h2 id="lab-title">
          Set the surface.
          <br />
          <span>Copy the code.</span>
        </h2>
        <p>Four values. A real component and the CSS it produces, updated as you move them.</p>
      </div>
      <div className={s.grid}>
        <div className={s.stage}>
          <p className={s.backdropWords} aria-hidden="true">
            Thinker
            <br />
            UI
          </p>
          <div className={s.surface} style={style}>
            <div className={s.surfaceRow}>
              <MaterialSwitch checked={on} onChange={setOn} label="Surface on" />
              <span className={s.surfaceText}>
                <strong>{on ? 'Surface on' : 'Surface off'}</strong>
                <small>{on ? `${radius}px radius · ${blur}px blur` : 'Frost only'}</small>
              </span>
            </div>
          </div>
        </div>
        <div className={s.panel}>
          <MaterialSlider label="Radius" value={radius} onChange={setRadius} min={0} max={40} unit="px" />
          <MaterialSlider label="Blur" value={blur} onChange={setBlur} min={0} max={30} unit="px" />
          <MaterialTabs
            label="Tint"
            value={tint}
            onChange={v => setTint(v as typeof tint)}
            items={tints.map(x => ({ id: x.id, label: x.label, content: '' }))}
          />
          <MaterialTabs
            label="Theme"
            value={light ? 'light' : 'dark'}
            onChange={v => setLight(v === 'light')}
            items={[
              { id: 'dark', label: 'Dark', content: '' },
              { id: 'light', label: 'Light', content: '' },
            ]}
          />
          <p className={s.panelNote}>Local state. Nothing is sent or saved.</p>
        </div>
      </div>
      <pre className={s.code} tabIndex={0}>
        <code>{code}</code>
      </pre>
    </section>
  );
}
