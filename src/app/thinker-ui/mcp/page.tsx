import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandMark } from '../BrandMark';
import { catalog } from '../components/catalog';
import SiteHeader from '../SiteHeader';
import McpInstall from '../McpInstall';
import styles from '../page.module.css';
import s from '../mcp.module.css';

export const metadata: Metadata = {
  title: 'MCP server | Thinker UI',
  description: 'Let Claude Code, Cursor, VS Code or any MCP client search Thinker UI, read props and copy source and theme into your project.',
  robots: { index: false, follow: false },
  openGraph: { title: 'Thinker UI MCP server', description: 'Let your editor read the Thinker UI library.', url: 'https://www.thinkerlab.tech/thinker-ui/mcp' },
};

const does = [
  ['Search', 'Find a component by what it does, not by its name.'],
  ['Read', 'Typed props, usage and the files each component needs.'],
  ['Copy', 'Full source, theme tokens and install steps, ready to paste.'],
];
const tools = [
  ['list_components', 'All components, or one category: id, name, category, description.'],
  ['search_components', 'Ranked keyword matches.'],
  ['get_component', 'Description, usage, export name, typed props and the files it needs.'],
  ['get_component_source', 'Full source of a component and its local imports, or a single file.'],
  ['get_theme_tokens', 'The theme CSS with the design tokens.'],
  ['get_install_guide', 'Copy-in steps: files, dependencies, theme, alias and import.'],
];
const asks = [
  'Which Thinker UI components handle navigation?',
  'Add the Thinker UI glass select to this project.',
  'Show me the Thinker UI theme tokens.',
];

export default function McpPage() {
  return (
    <main className={`${styles.page} thinker-ui-surface ${s.main}`}>
      <a className={styles.skip} href="#install">Skip to install</a>
      <SiteHeader />

      <section className={s.hero} aria-labelledby="mcp-h1">
        <p className={s.eyebrow}>MCP server</p>
        <h1 id="mcp-h1">
          Let your editor
          <br />
          <span>read the library.</span>
        </h1>
        <p className={s.lede}>
          Thinker UI ships an MCP server. Your assistant can search {catalog.length} components, read their props and copy the
          source and theme into your project. It is read-only, runs on your machine and makes no network calls.
        </p>
        <div className={s.actions}>
          <a className={s.primary} href="#install">Install <span aria-hidden="true">↓</span></a>
          <a className={s.secondary} href="#tools">See the tools</a>
        </div>
      </section>

      <section className={s.block} aria-label="What it does">
        <ul className={s.cards}>
          {does.map(([t, d]) => (
            <li key={t}><h3>{t}</h3><p>{d}</p></li>
          ))}
        </ul>
      </section>

      <section id="install" className={s.block} aria-labelledby="install-title">
        <h2 id="install-title">Add it to your editor</h2>
        <p className={s.sub}>Needs Node 18 or newer. Nothing to install first: npx fetches the server the first time it runs.</p>
        <McpInstall />
      </section>

      <section id="tools" className={s.block} aria-labelledby="tools-title">
        <h2 id="tools-title">Six tools, all read-only</h2>
        <ul className={s.tools}>
          {tools.map(([n, d]) => (
            <li key={n}><code>{n}</code><span>{d}</span></li>
          ))}
        </ul>
      </section>

      <section className={s.block} aria-labelledby="ask-title">
        <h2 id="ask-title">Then just ask</h2>
        <ul className={s.asks}>
          {asks.map(a => <li key={a}>{a}</li>)}
        </ul>
        <p className={s.also}>
          Also published as <a href="https://www.npmjs.com/package/thinker-ui-mcp">thinker-ui-mcp on npm ↗</a>
          {' · '}
          <a href="https://github.com/Thinker-Labs/thinker-ui/tree/main/mcp">source on GitHub ↗</a>
        </p>
      </section>

      <footer className={styles.footer}>
        <Link className={styles.brand} href="/thinker-ui">
          <BrandMark className={styles.smallBrand} />
          Thinker UI
        </Link>
        <p className={styles.footerLine}>{catalog.length} components · MIT</p>
        <a className={styles.footerTop} href="#install">Back to top ↑</a>
      </footer>
    </main>
  );
}
