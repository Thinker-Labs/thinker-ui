'use client';
import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useThinkerTheme } from './ThemeControls';
import s from './page.module.css';

export default function SiteHeader() {
  const { light, setLight } = useThinkerTheme();
  return (
    <header className={s.header} data-lens data-lens-bevel="20" data-lens-scale="24">
      <Link className={s.brand} href="/thinker-ui" aria-label="Thinker UI home">
        <BrandMark className={s.smallBrand} />
        Thinker UI
      </Link>
      <nav className={s.nav} aria-label="Thinker UI navigation">
        <a href="#overview">Overview</a>
        <Link href="/thinker-ui/components">Components</Link>
        <Link href="https://github.com/Thinker-Labs/Thinker-toolkit-">
          Toolkit <span aria-hidden="true">↗</span>
        </Link>
      </nav>
      <div className={s.headerEnd}>
        <button
          type="button"
          role="switch"
          aria-checked={!light}
          aria-label="Dark appearance"
          className={s.themeSwitch}
          onClick={e => setLight(!light, e.currentTarget)}
        >
          <span className={s.themeThumb}>{light ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}</span>
        </button>
        <Link className={s.back} href="https://www.thinkerlab.tech">
          Thinker <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
