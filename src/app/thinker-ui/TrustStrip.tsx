import s from './trust.module.css';

const facts = ['Keyboard and ARIA on every component', 'Reduced motion respected', 'No runtime dependency', 'MIT licensed', 'MCP server on npm'];

/** One line above the footer: what a team needs to know before it commits. */
export default function TrustStrip() {
  return (
    <section className={s.strip} aria-label="What every component includes">
      <ul className={s.facts}>
        {facts.map(fact => <li key={fact}>{fact}</li>)}
      </ul>
      <a className={s.link} href="https://github.com/Thinker-Labs/thinker-ui">Read the source <span aria-hidden="true">↗</span></a>
    </section>
  );
}
