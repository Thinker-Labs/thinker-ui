'use client';
import { useState } from 'react';
import { BrandMark } from './BrandMark';
import { useThinkerTheme } from './ThemeControls';
import { MaterialCalendar } from './components/DataControls';
import { MaterialDock } from './components/MaterialDock';
import { ChatComposer, PlanSteps } from './components/WorkspacePatterns';
import { ProgressRing } from './components/FeedbackControls';
import { AvatarStack, SegmentControl, StatDelta } from './components/AgenticControls';
import { InlineNotice } from './components/FeedbackControls';
import { Home, LayoutGrid, BookOpen, UserRound } from 'lucide-react';
import s from './productscreen.module.css';

const dock = [
  { id: 'home', label: 'Home', icon: <Home />, description: 'Your starting point' },
  { id: 'library', label: 'Library', icon: <LayoutGrid />, description: 'The collection' },
  { id: 'docs', label: 'Docs', icon: <BookOpen />, description: 'Read the source' },
  { id: 'you', label: 'Profile', icon: <UserRound />, description: 'Your preferences' },
];
const plan = [
  { id: 'scope', label: 'Scope the release', description: 'Four surfaces, one week.' },
  { id: 'build', label: 'Build the screens', description: 'From the collection.' },
  { id: 'ship', label: 'Ship it', description: 'Friday, behind a flag.' },
];
const pins = [
  { label: 'MaterialDock', left: '7%', top: '52%', href: '/thinker-ui/components#dock' },
  { label: 'MaterialCalendar', left: '30%', top: '24%', href: '/thinker-ui/components#material-calendar' },
  { label: 'ProgressRing', left: '78%', top: '27%', href: '/thinker-ui/components#ring' },
  { label: 'ChatComposer', left: '52%', top: '93%', href: '/thinker-ui/components#composer' },
];

/** A real screen assembled from the library. Every surface inside is the shipped
 *  component, not a mockup, and the pins name the file each one comes from. */
export default function ProductScreen() {
  const [view, setView] = useState('Board');
  const [date, setDate] = useState('2026-11-24');
  const [text, setText] = useState('');
  const [sent, setSent] = useState('');
  const [dockValue, setDockValue] = useState('home');
  const [steps, setSteps] = useState<string[]>(['scope', 'build']);
  const { light, setLight } = useThinkerTheme();

  return (
    <section className={s.section} id="screen" aria-labelledby="screen-title">
      <div className={s.head}>
        <p className={s.eyebrow}>One screen, built from parts</p>
        <h2 id="screen-title">
          Fifteen components.
          <br />
          <span>One working screen.</span>
        </h2>
        <p className={s.lede}>
          Nothing here is a mockup. The dock, the calendar, the plan, the ring and the composer are the shipped
          components, wired together with plain state. Hover to see which file each surface comes from.
        </p>
      </div>

      <div className={s.frame}>
        <header className={s.chrome}>
          <span className={s.app}><BrandMark /> Studio</span>
          <span className={s.crumb}>Projects / Autumn release</span>
          <div className={s.chromeRight}>
            <SegmentControl label="View" options={['Board', 'List', 'Week']} value={view} onChange={setView} />
            <button className={s.themeButton} type="button" onClick={() => setLight(!light)} aria-label="Switch the page theme">
              {light ? 'Dark' : 'Light'}
            </button>
            <AvatarStack names={['Maya Chen', 'Ben Ito', 'Carla Ruiz', 'David Okafor']} max={3} />
          </div>
        </header>

        <div className={s.body}>
          <aside className={s.rail}>
            <MaterialDock items={dock} value={dockValue} onChange={setDockValue} label="Studio sections" />
          </aside>

          <div className={s.main}>
            <div className={s.mainTop}>
              <h3>Autumn release</h3>
              <StatDelta label="Shipped" value="24" delta="8.4%" trend="up" />
            </div>
            <MaterialCalendar value={date} onChange={setDate} label="Release day" />
            <ChatComposer value={text} onChange={setText} onSubmit={value => { setSent(value); setText(''); }} />
          </div>

          <div className={s.side}>
            <ProgressRing value={steps.length * 33} label="Release readiness" />
            <PlanSteps items={plan} value={steps} onChange={setSteps} />
            <InlineNotice
              title={sent ? `Noted: ${sent.slice(0, 32)}` : 'Two steps are still open'}
              description={sent ? 'Held in this page only. Nothing was sent.' : 'The ring follows the plan above.'}
              tone={sent ? 'success' : 'warning'}
            />
          </div>
        </div>

        {pins.map(pin => (
          <a key={pin.label} className={s.pin} href={pin.href} style={{ left: pin.left, top: pin.top }}>
            <span className={s.dot} aria-hidden="true" />
            <span className={s.tag}>{pin.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
