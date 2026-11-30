'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useThinkerTheme } from './ThemeControls';
import s from './page.module.css';

export default function SiteHeader() {
  const { light, setLight } = useThinkerTheme();
  const path = usePathname() ?? '';
  const onComponents = path.includes('/components');
  return (
    <header className={s.header} data-lens data-lens-bevel="20" data-lens-scale="24">
      <Link className={s.brand} href="/thinker-ui" aria-label="Thinker UI home">
        <BrandMark className={s.smallBrand} />
        Thinker UI
      </Link>
      <nav className={s.nav} aria-label="Thinker UI navigation">
        <a href="#overview" aria-current={!onComponents ? 'page' : undefined}>Overview</a>
        <Link className={s.primaryLink} href="/thinker-ui/components" aria-current={onComponents ? 'page' : undefined}>Components</Link>
        <a href="https://www.thinkerlab.tech">
          Thinker <span aria-hidden="true">↗</span>
        </a>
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
      </div>
    </header>
  );
}
