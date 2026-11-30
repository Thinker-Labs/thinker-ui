import Link from 'next/link';
import { catalog } from './components/catalog';
import s from './source.module.css';

const groups = ['Controls', 'Navigation', 'Overlays', 'Feedback', 'Data display', 'Patterns', 'Motion', 'Agentic'];
const snippet = `.switch {
  width: 64px;
  height: 38px;
  border-radius: 999px;
  background: var(--tg-track-well);
  backdrop-filter: blur(8px) saturate(var(--tg-sat));
  transition: background-color .35s var(--tg-ease);
}`;

/** The source and the breadth, together: what you copy, and how much of it there is. */
export default function SourceBreadth() {
  return (
    <section className={s.section} aria-labelledby="source-title">
      <div className={s.copy}>
        <p className={s.eyebrow}>The source, not a screenshot</p>
        <h2 id="source-title">
          You copy the source.
          <br />
          <span>Every file, whole.</span>
        </h2>
        <p className={s.lede}>
          Two files per component: a React component and its CSS Module. No package to install, no build step, no
          runtime to adopt. Read it, keep what fits, delete the rest.
        </p>
        <Link className={s.link} href="/thinker-ui/components#gallery">
          Open the collection <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className={s.right}>
        <pre className={s.code} tabIndex={0} aria-label="Excerpt from switch.module.css">
          <code>{snippet}</code>
        </pre>
        <ul className={s.breadth} aria-label="What is in the collection">
          {groups.map(name => (
            <li key={name}>
              <span>{name}</span>
              <em>{catalog.filter(c => c.category === name).length}</em>
            </li>
          ))}
        </ul>
        <p className={s.total}>{catalog.length} components, one vocabulary.</p>
      </div>
    </section>
  );
}
