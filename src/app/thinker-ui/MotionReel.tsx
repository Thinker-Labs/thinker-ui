'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MaterialSwitch } from './components/MaterialSwitch';
import { MaterialTabs } from './components/MaterialControls';
import { MaterialSlider, QuantityStepper } from './components/FormControls';
import { ProgressRing } from './components/FeedbackControls';
import { SlidingTabs } from './components/AgenticMotion';
import Fit from './Fit';
import s from './reel.module.css';

const cards = [
  { id: 'switch', name: 'Material switch', line: 'The thumb catches the light, then settles.' },
  { id: 'tabs', name: 'Material tabs', line: 'Selection moves, the panel follows.' },
  { id: 'sliding-tabs', name: 'Sliding tabs', line: 'The pill stretches along its travel and lands.' },
  { id: 'stepper', name: 'Quantity stepper', line: 'The number drops in from the direction of change.' },
  { id: 'slider', name: 'Warmth slider', line: 'The track gives, then springs back.' },
  { id: 'ring', name: 'Progress ring', line: 'The arc fills to the value. No spinner.' },
];

/** Six components driving themselves, so the motion is visible before anyone
 *  touches anything. Pauses on hover, and holds still under reduced motion. */
export default function MotionReel() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setStep(v => v + 1), 2100);
    return () => window.clearInterval(timer);
  }, [paused]);

  const view = ['one', 'two', 'three'][step % 3];
  const mode = ['Plan', 'Debug', 'Ask'][step % 3];

  const demo = (id: string) => {
    switch (id) {
      case 'switch':
        return <MaterialSwitch checked={step % 2 === 0} onChange={() => { }} label="Warm lighting" />;
      case 'tabs':
        return <MaterialTabs label="Views" value={view} onChange={() => { }} items={[{ id: 'one', label: 'Design', content: 'Shape it.' }, { id: 'two', label: 'Build', content: 'Make it work.' }, { id: 'three', label: 'Ship', content: 'Let it go.' }]} />;
      case 'sliding-tabs':
        return <SlidingTabs label="Working mode" items={['Plan', 'Debug', 'Ask']} value={mode} onChange={() => { }} />;
      case 'stepper':
        return <QuantityStepper label="Seats" value={1 + (step % 4)} onChange={() => { }} min={1} max={6} />;
      case 'slider':
        return <MaterialSlider label="Warmth" value={24 + ((step * 17) % 62)} onChange={() => { }} unit="%" />;
      default:
        return <ProgressRing value={[28, 54, 82, 100][step % 4]} label="Progress" />;
    }
  };

  return (
    <section className={s.section} id="motion" aria-labelledby="motion-title">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>Motion</p>
          <h2 id="motion-title">
            It moves like
            <br />
            <span>a thing, not a page.</span>
          </h2>
        </div>
        <p className={s.lede}>
          Springs and inertia, not easing curves. Each card runs the real component on a loop. Hover to stop it and take
          over, or open one and try it yourself.
        </p>
      </div>

      <ul className={s.reel} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {cards.map(card => (
          <li key={card.id} className={s.card}>
            <div className={s.stage}><Fit>{demo(card.id)}</Fit></div>
            <div className={s.meta}>
              <span className={s.name}>{card.name}</span>
              <Link className={s.open} href={`/thinker-ui/components#${card.id}`} aria-label={`Open ${card.name}`}>Open <span aria-hidden="true">↗</span></Link>
            </div>
            <p className={s.line}>{card.line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
