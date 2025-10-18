"use client";

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import ThemeToggle from './theme-toggle';
import useActiveSection from '@/hooks/use-active-section';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '#home', label: 'Home' },
  { href: '#services', label: 'Services' },
  { href: '#solutions', label: 'Solutions' },
  { href: '#case-studies', label: 'Case Studies' },
  { href: '#process', label: 'Process' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar() {
  const active = useActiveSection(NAV_ITEMS.map((n) => n.href.replace('#', '')));
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  useEffect(() => {
    const onHashChange = () => setOpen(false);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <header className="sticky top-4 z-50">
      <div
        ref={ref}
        className="container-wrap flex items-center justify-between rounded-2xl border border-border/60 bg-bg/70 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-bg/60"
      >
        <Link href="#home" className="text-xl font-extrabold tracking-wider">
          binix<span className="text-accent">.</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-5 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'nav-link relative px-1',
                active === item.href.replace('#', '') &&
                  'text-foreground after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-accent'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card"
            aria-label="Toggle navigation"
            aria-controls="mobile-nav"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">Toggle navigation</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          'md:hidden container-wrap mt-2 overflow-hidden rounded-2xl border border-border/60 bg-bg/80 backdrop-blur transition-[max-height] duration-300',
          open ? 'max-h-96' : 'max-h-0'
        )}
      >
        <div className="grid gap-1 p-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn('nav-link rounded-md px-3 py-2', active === item.href.replace('#', '') && 'bg-accent/10 text-foreground')}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
