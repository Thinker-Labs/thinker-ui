import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandMark } from './BrandMark';
import { catalog } from './components/catalog';
import SiteHeader from './SiteHeader';
import LivingSections from './LivingSections';
import GlassLab from './GlassLab';
import AvatarCrowd from './AvatarCrowd';
import HeroProof from './HeroProof';
import GlassLens from './glass/GlassLens';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Thinker UI | React components with depth',
  description: 'React components with real depth and motion. Live previews, connected interactions and copyable CSS Modules.',
  robots: { index: false, follow: false },
  openGraph: { title: 'Thinker UI', description: 'Interactive React components with real depth and motion, with copyable source.', url: 'https://www.thinkerlab.tech/thinker-ui' },
};

export default function ThinkerUIPage() {
  return (
    <main className={`${styles.page} thinker-ui-surface`}>
      <a className={styles.skip} href="#overview">Skip to content</a>
      <SiteHeader />

      <section id="overview" className={styles.hero} aria-labelledby="ui-title">
        <div className={styles.heroStage}>
          <h1 id="ui-title">
            Interface
            <br />
            <span>with depth.</span>
          </h1>
          <GlassLens size={230} start={{ x: 0.62, y: 0.3 }} />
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

      <AvatarCrowd />
      <GlassLab />
      <LivingSections />

      <footer className={styles.footer}>
        <Link className={styles.brand} href="https://www.thinkerlab.tech">
          <BrandMark className={styles.smallBrand} />
          Thinker
        </Link>
        <nav className={styles.footerLinks} aria-label="Footer">
          <Link href="/thinker-ui/components">Components</Link>
          <a href="https://github.com/Thinker-Labs/thinker-ui">GitHub</a>
          <a href="https://github.com/Thinker-Labs/thinker-ui/blob/main/LICENSE">License</a>
        </nav>
        <p>Thinker UI · Open source under MIT</p>
        <a href="#overview">Back to top ↑</a>
      </footer>
    </main>
  );
}
