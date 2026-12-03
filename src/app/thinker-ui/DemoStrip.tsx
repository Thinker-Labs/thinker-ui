'use client';
import { useState } from 'react';
import { MaterialSwitch } from './components/MaterialSwitch';
import { MaterialSlider, QuantityStepper } from './components/FormControls';
import { MaterialTabs } from './components/MaterialControls';
import { HoldToConfirm } from './components/HoldToConfirm';
import s from './demo-strip.module.css';

const views = [
  { id: 'design', label: 'Design', content: 'Shape the interaction before the details.' },
  { id: 'build', label: 'Build', content: 'Every control works by pointer, touch and keyboard.' },
  { id: 'ship', label: 'Ship', content: 'Copy the source. It is yours.' },
];

/** The library, played with in place. Each card is the real component; the line below reads their shared state. */
export default function DemoStrip() {
  const [light, setLight] = useState(true);
  const [warmth, setWarmth] = useState(40);
  const [seats, setSeats] = useState(2);
  const [view, setView] = useState('design');
  const [sent, setSent] = useState(0);
  return (
    <div className={s.strip}>
      <p className={s.lead}>Not screenshots. Play with them.</p>
      <div className={s.grid}>
        <article className={s.card}><h3>Switch</h3><div className={s.body}><MaterialSwitch checked={light} onChange={setLight} label="Warm lighting" /></div></article>
        <article className={s.card}><h3>Stepper</h3><div className={s.body}><QuantityStepper label="Seats" value={seats} onChange={setSeats} min={1} max={6} /></div></article>
        <article className={s.card}><h3>Slider</h3><div className={s.body}><MaterialSlider label="Warmth" value={warmth} onChange={setWarmth} unit="%" /></div></article>
        <article className={s.card}><h3>Hold to confirm</h3><div className={s.body}><HoldToConfirm onConfirm={() => setSent(n => n + 1)} doneLabel="Booked">Hold to book</HoldToConfirm></div></article>
        <article className={`${s.card} ${s.wide}`}><h3>Tabs</h3><div className={s.body}><MaterialTabs label="Project views" value={view} onChange={setView} items={views} /></div></article>
      </div>
      <p className={s.readout} aria-live="polite">
        Lights {light ? 'on' : 'off'} · {warmth}% warm · {seats} {seats === 1 ? 'seat' : 'seats'} · {view}{sent ? ` · booked ×${sent}` : ''}
      </p>
    </div>
  );
}
