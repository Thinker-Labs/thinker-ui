'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { catalog } from './components/catalog';
import WallDemo from './components/WallDemo';
import Fit from './Fit';
import s from './wall.module.css';

const groups = ['Controls', 'Navigation', 'Overlays', 'Feedback', 'Data display', 'Patterns', 'Motion', 'Agentic'] as const;
type Group = (typeof groups)[number] | 'All';

/* Peek sizes. A wall reads as a shelf of objects, not a table of cells, so the
   span and the stage height follow the component instead of a fixed grid. */
const sized: Record<string, [number, number]> = {
  'seat-picker': [12, 470], 'material-calendar': [6, 400], 'material-table': [6, 300], 'agentic-table': [6, 250],
  'thinker-avatar': [3, 230], 'scene-gallery': [6, 260], 'focus-image': [3, 240], 'idea-object': [3, 300],
  'material-dialog': [3, 175], 'confirm-action': [3, 175], 'material-popover': [3, 200], 'quiet-tooltip': [3, 150],
  dock: [4, 150], menu: [4, 220], tabs: [4, 170], breadcrumbs: [6, 120], pagination: [4, 130],
  tags: [6, 160], choices: [6, 215], select: [3, 140], note: [3, 190], input: [3, 170], slider: [6, 140],
  composer: [6, 260], plan: [6, 235], agent: [3, 155], receipt: [6, 235], commands: [6, 265], file: [6, 200],
  empty: [6, 200], accordion: [6, 215], notice: [6, 150], snippet: [6, 140], meter: [3, 150], ring: [3, 175],
  'number-pop': [6, 150], 'marquee-row': [6, 130], 'card-fan': [3, 250], 'skeleton-reveal': [6, 200],
  'scroll-reveal': [6, 200], 'settling-text': [6, 190], 'text-swap': [3, 130], 'detail-surface': [3, 190],
  'material-compare': [6, 210], 'thought-deck': [6, 265], 'agentic-usage': [6, 195], 'agentic-steps': [6, 215],
  'agentic-stat': [3, 150], 'agentic-avatars': [3, 130], 'radius-scale': [6, 190], 'search-choices': [6, 220],
  buttons: [3, 150], 'hold-confirm': [3, 150], checkbox: [3, 140], stepper: [3, 140], rating: [3, 140],
  'kinetic-button': [3, 150], toast: [3, 150], 'agentic-badge': [3, 130],
  'agentic-setting': [3, 195], 'agentic-actions': [3, 150], 'agentic-track': [3, 140], 'agentic-segments': [3, 130],
};
const byCategory: Record<string, [number, number]> = {
  Controls: [3, 150], Navigation: [3, 150], Overlays: [3, 165], Feedback: [3, 165],
  'Data display': [6, 225], Patterns: [6, 235], Motion: [3, 175], Agentic: [3, 155],
};

function Tile({ item }: { item: (typeof catalog)[number] }) {
  const ref = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setLive(true); return; }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setLive(true); io.disconnect(); }
    }, { rootMargin: '700px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [rawSpan, height] = sized[item.id] || byCategory[item.category] || [3, 170];
  // Spans stay on a 3-column rhythm so every row fills exactly, with no holes.
  const span = rawSpan >= 12 ? 12 : rawSpan >= 6 ? 6 : 3;

  return (
    <article ref={ref} className={`${s.tile} ${s['span' + span]}`}>
      <div className={s.stage} style={{ minHeight: height }}>
        {live ? <Fit className={s.fit}><WallDemo id={item.id} /></Fit> : <span className={s.waiting} aria-hidden="true" />}
      </div>
      <div className={s.meta}>
        <span className={s.name}>{item.plain}</span>
        <Link className={s.open} href={`/thinker-ui/components#${item.id}`} aria-label={`Open ${item.plain} in the collection`}>
          Open <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}

/** The wall: every component in the library, live, grouped and filterable. */
export default function ComponentWall() {
  const [group, setGroup] = useState<Group>('All');
  const items = useMemo(() => (group === 'All' ? catalog : catalog.filter(c => c.category === group)), [group]);
  const count = (g: Group) => (g === 'All' ? catalog.length : catalog.filter(c => c.category === g).length);

  return (
    <section className={s.section} id="wall" aria-labelledby="wall-title">
      <div className={s.head}>
        <div className={s.headCopy}>
          <p className={s.eyebrow}>The collection, running</p>
          <h2 id="wall-title">
            Every part.
            <br />
            <span>Nothing staged.</span>
          </h2>
        </div>
        <div className={s.headSide}>
          <p>{catalog.length} components, each one running on this page. Filter by what you need, open one, and take its source.</p>
          <Link className={s.all} href="/thinker-ui/components">
            The full collection <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      <div className={s.bar}>
        <div className={s.chips} role="group" aria-label="Filter components by group">
          {(['All', ...groups] as Group[]).map(g => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>
              {g}<em>{count(g)}</em>
            </button>
          ))}
        </div>
      </div>

      <div className={s.grid} key={group}>
        {items.map(item => <Tile key={item.id} item={item} />)}
      </div>
    </section>
  );
}
