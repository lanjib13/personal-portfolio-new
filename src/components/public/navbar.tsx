'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useLanguage } from '@/components/shared/language-provider';
import { ThemeSwitcher } from '@/components/shared/theme-switcher';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', labelId: 'Beranda', labelEn: 'Home' },
  { href: '/about', labelId: 'Tentang', labelEn: 'About' },
  { href: '/projects', labelId: 'Proyek', labelEn: 'Projects' },
  { href: '/skills', labelId: 'Keahlian', labelEn: 'Skills' },
  { href: '/experience', labelId: 'Pengalaman', labelEn: 'Experience' },
  { href: '/achievements', labelId: 'Prestasi', labelEn: 'Achievements' },
  { href: '/gallery', labelId: 'Galeri', labelEn: 'Gallery' },
];

interface NavbarProps {
  brandName: string;
}

export function Navbar({ brandName }: NavbarProps) {
  const pathname = usePathname();
  const { lang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-0 transition-all duration-300',
        scrolled
          ? 'bg-[#FAF9F6]/92 shadow-[0_4px_20px_rgba(17,17,17,0.06)] backdrop-blur-md dark:bg-[#0B0B0D]/90 dark:shadow-[0_4px_20px_rgba(0,0,0,0.45)]'
          : 'bg-transparent'
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4 sm:h-[76px]">
        <Link
          href="/"
          className="inline-flex items-start font-heading text-lg font-extrabold tracking-tight text-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-xl"
        >
          <span>{brandName}</span>
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label={t('Navigasi utama', 'Main navigation')}
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  active
                    ? 'bg-[#ECEBE6] text-text dark:bg-white/15 dark:text-white'
                    : 'text-muted hover:text-text'
                )}
              >
                {lang === 'en' ? item.labelEn : item.labelId}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <ThemeSwitcher />
          </div>

          <Link
            href={pathname === '/' ? '#kontak' : '/#kontak'}
            className="hidden items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#26262b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-white dark:text-[#111111] dark:hover:bg-white/90 sm:inline-flex"
          >
            <span>{t('Hubungi Saya', 'Contact Me')}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen
                ? t('Tutup menu navigasi', 'Close navigation menu')
                : t('Buka menu navigasi', 'Open navigation menu')
            }
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-surface lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-b border-border bg-[#FAF9F6] shadow-lg dark:bg-[#0B0B0D] lg:hidden">
          <nav
            className="container flex flex-col gap-1.5 py-4"
            aria-label={t('Navigasi seluler', 'Mobile navigation')}
          >
            <div className="mb-2 flex items-center justify-end border-b border-border pb-3">
              <ThemeSwitcher />
            </div>

            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-full px-4 py-2.5 text-sm font-semibold transition-colors',
                    active
                      ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                      : 'text-text hover:bg-surface'
                  )}
                >
                  {lang === 'en' ? item.labelEn : item.labelId}
                </Link>
              );
            })}
            <Link
              href="/education"
              onClick={() => setMobileOpen(false)}
              className={cn(
                'rounded-full px-4 py-2.5 text-sm font-semibold transition-colors',
                isActive('/education')
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'text-text hover:bg-surface'
              )}
            >
              {t('Pendidikan', 'Education')}
            </Link>
            <Link
              href={pathname === '/' ? '#kontak' : '/#kontak'}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-[#111111]"
            >
              <span>{t('Hubungi Saya', 'Contact Me')}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
