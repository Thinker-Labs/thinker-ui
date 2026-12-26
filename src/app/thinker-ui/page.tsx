import type { Metadata } from 'next';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import Link from 'next/link';
import { BrandMark } from './BrandMark';
import { catalog } from './components/catalog';
import SiteHeader from './SiteHeader';
import LivingSections from './LivingSections';
import PropPlayground from './PropPlayground';
import SourceBreadth from './SourceBreadth';
import HeroProof from './HeroProof';
import McpSection from './McpSection';
import DotField from './DotField';
import ComponentWall from './ComponentWall';
import PreviewCode from './PreviewCode';
import ProductScreen from './ProductScreen';
import MotionReel from './MotionReel';
import TrustStrip from './TrustStrip';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Thinker UI | React components with depth',
  description: 'React components with real depth and motion. Live previews, connected interactions and copyable CSS Modules.',
  robots: { index: false, follow: false },
  openGraph: { title: 'Thinker UI', description: 'Interactive React components with real depth and motion, with copyable source.', url: 'https://www.thinkerlab.tech/thinker-ui' },
};

const sourceFiles = ['MaterialSwitch.tsx', 'switch.module.css', 'HoldToConfirm.tsx', 'hold-confirm.module.css', 'MaterialDock.tsx', 'dock.module.css'];

export default async function ThinkerUIPage() {
  const dir = path.join(process.cwd(), 'src/app/thinker-ui/components');
  const sources = Object.fromEntries(
    await Promise.all(sourceFiles.map(async file => [file, await readFile(path.join(dir, file), 'utf8')])),
  );
  return (
    <main className={`${styles.page} thinker-ui-surface`}>
      <a className={styles.skip} href="#overview">Skip to content</a>
      <SiteHeader />

      <section id="overview" className={styles.hero} aria-labelledby="ui-title">
        <DotField className={styles.dots} />
        <div className={styles.heroStage}>
          <h1 id="ui-title">
            Interface
            <br />
            <span>with depth.</span>
          </h1>
        </div>
        <p className={styles.intro}>
          {catalog.length} components that bend, frost and light what is behind them. Copyable React and CSS. Open source under MIT.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/thinker-ui/components#gallery">
            Explore the collection <span aria-hidden="true">↗</span>
          </Link>
          <a className={styles.secondary} href="#lab-title" data-glass>
            Try the material lab <span aria-hidden="true">↓</span>
          </a>
        </div>
        <HeroProof />
      </section>

      <ComponentWall />
      <PreviewCode sources={sources} />
      <ProductScreen />
      <MotionReel />
      <PropPlayground />
      <SourceBreadth />
      <McpSection />
      <LivingSections />

      <TrustStrip />

      <footer className={styles.footer}>
        <Link className={styles.brand} href="https://www.thinkerlab.tech">
          <BrandMark className={styles.smallBrand} />
          Thinker UI
        </Link>
        <p className={styles.footerLine}>
          {catalog.length} components · MIT ·{' '}
          <a href="https://github.com/Thinker-Labs/thinker-ui">source on GitHub</a>
        </p>
        <a className={styles.footerTop} href="#overview">Back to top ↑</a>
      </footer>
    </main>
  );
}
