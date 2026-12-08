'use client';

import Link from '@/components/IntentLink';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NAV, PHONE_MAIN } from '@/lib/site';
import useChristmas from '@/christmas/useChristmas';
import LogoDecor from '@/christmas/LogoDecor';

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const christmas = useChristmas();

  // Expose the header height to CSS (hero min-height, sticky HUD).
  useEffect(() => {
    const el = ref.current;
    const set = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header" ref={ref}>
      <div className="site-header__bar">
        <Link href="/" className="site-header__logo" aria-label="Joshua Meuzelaar LLC — Home">
          {/* One <picture> so phones download only the small mark, not both logos. */}
          <picture>
            <source media="(max-width: 559px)" srcSet="/assets/jm-mark-white.webp" width="223" height="112" />
            <img src="/assets/jm-lockup-white.webp" alt="Joshua Meuzelaar Express Trucking" width="585" height="112" fetchPriority="high" />
          </picture>
          {christmas && <LogoDecor />}
        </Link>
        <nav className="site-nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="site-nav__link" aria-current={pathname === n.href ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__right">
          <a className="site-header__phone" href={PHONE_MAIN.tel}>
            <small>( Any time 24/7 )</small>
            <span className="tnum">{PHONE_MAIN.label}</span>
          </a>
          <Link href="/apply" className="btn btn-white btn-sm">Driver Application</Link>
          <button
            type="button"
            className="burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
      <div id="mobile-drawer" className="drawer" data-open={open}>
        <nav aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="drawer__link" aria-current={pathname === n.href ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
          <Link href="/apply" className="drawer__link">Driver Application</Link>
          <a href={PHONE_MAIN.tel} className="drawer__link drawer__call">Call {PHONE_MAIN.label}</a>
        </nav>
      </div>
    </header>
  );
}
