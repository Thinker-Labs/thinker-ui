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
  const [plain, setPlain] = useState(false);
  const { light, setLight } = useThinkerTheme();
  const t = tints.find(x => x.id === tint)!;
  const style = {
    borderRadius: `${radius}px`,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    ['--tint' as string]: t.css,
  } as CSSProperties;
  const fill = tint === 'clear'
    ? 'var(--tg-fill)'
    : `linear-gradient(${t.css}, ${t.css}), var(--tg-fill)`;
  const code = `.surface {
  border-radius: ${radius}px;
  backdrop-filter: ${plain ? 'none' : `blur(${blur}px)`};
  background: ${fill};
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
          <span className={s.blobA} aria-hidden="true" />
          <span className={s.blobB} aria-hidden="true" />
          <span className={s.gridLines} aria-hidden="true" />
          <div className={`${s.surface} ${plain ? s.plain : ''}`} style={style}>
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
          <div className={s.switchRow}>
            <div className={s.surfaceChoice} role="group" aria-label="Glass or plain">
              <button type="button" aria-pressed={!plain} onClick={() => setPlain(false)}>Glass</button>
              <button type="button" aria-pressed={plain} onClick={() => setPlain(true)}>Plain</button>
            </div>
            <span className={s.surfaceText}>
              <strong>{plain ? 'Plain' : 'Glass'}</strong>
              <small>{plain ? 'No frost, no rim' : 'Frost and a lit rim'}</small>
            </span>
          </div>
          <div className={s.switchRow}>
            <MaterialSwitch checked={light} onChange={setLight} label="Theme" />
            <span className={s.surfaceText}>
              <strong>Theme</strong>
              <small>{light ? 'Light surface' : 'Dark surface'}</small>
            </span>
          </div>
          <p className={s.panelNote}>Local state. Nothing is sent or saved.</p>
        </div>
      </div>
      <pre className={s.code} tabIndex={0}>
        <code>{code}</code>
      </pre>
    </section>
  );
}
