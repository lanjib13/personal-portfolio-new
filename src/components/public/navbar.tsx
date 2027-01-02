'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Home,
  Images,
  Mail,
  User,
} from 'lucide-react';
import { useLanguage } from '@/components/shared/language-provider';
import { ThemeSwitcher } from '@/components/shared/theme-switcher';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', labelId: 'Beranda', labelEn: 'Home', icon: Home },
  { href: '/about', labelId: 'About', labelEn: 'About', icon: User },
  { href: '/projects', labelId: 'Proyek', labelEn: 'Projects', icon: FolderKanban },
  { href: '/experience', labelId: 'Pengalaman', labelEn: 'Experience', icon: Briefcase },
  { href: '/achievements', labelId: 'Prestasi', labelEn: 'Achievements', icon: Award },
  { href: '/gallery', labelId: 'Galeri', labelEn: 'Gallery', icon: Images },
];

const DRAWER_ITEMS = [
  ...NAV_ITEMS,
  { href: '/education', labelId: 'Pendidikan', labelEn: 'Education', icon: GraduationCap },
];

interface NavbarProps {
  brandName: string;
}

export function Navbar({ brandName }: NavbarProps) {
  const pathname = usePathname();
  const { lang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const isScrolled = window.scrollY > 40;
      setScrolled(isScrolled);
      if (!isScrolled && window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const showFloatingButton = scrolled || menuOpen;
  const contactHref = pathname === '/' ? '#kontak' : '/#kontak';

  return (
    <>
      {/* Bar navigasi atas — menghilang mulus saat halaman di-scroll */}
      <header
        aria-hidden={scrolled || menuOpen}
        className={cn(
          'fixed inset-x-0 top-0 z-30 border-0 bg-transparent transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
          scrolled || menuOpen
            ? 'pointer-events-none -translate-y-full opacity-0'
            : 'pointer-events-auto translate-y-0 opacity-100'
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-4 sm:h-[76px]">
          <Link
            href="/"
            tabIndex={scrolled || menuOpen ? -1 : 0}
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
                  tabIndex={scrolled || menuOpen ? -1 : 0}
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
              href={contactHref}
              tabIndex={scrolled || menuOpen ? -1 : 0}
              className="hidden items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#26262b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-white dark:text-[#111111] dark:hover:bg-white/90 sm:inline-flex"
            >
              <span>{t('Hubungi Saya', 'Contact Me')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              tabIndex={scrolled || menuOpen ? -1 : 0}
              aria-label={t('Buka menu navigasi', 'Open navigation menu')}
              aria-expanded={menuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text shadow-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-surface lg:hidden"
            >
              <span className="flex w-[18px] flex-col gap-[4px]" aria-hidden="true">
                <span className="h-[2px] w-full rounded-full bg-current" />
                <span className="h-[2px] w-3 self-end rounded-full bg-current" />
                <span className="h-[2px] w-full rounded-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Tombol hamburger melayang — muncul dengan animasi saat scroll atau drawer terbuka */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={
          menuOpen
            ? t('Tutup menu navigasi', 'Close navigation menu')
            : t('Buka menu navigasi', 'Open navigation menu')
        }
        aria-expanded={menuOpen}
        aria-controls="floating-nav-drawer"
        tabIndex={showFloatingButton ? 0 : -1}
        className={cn(
          'fixed right-4 top-3.5 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white shadow-[0_10px_30px_rgba(0,0,0,0.22)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-95 dark:bg-white dark:text-[#111111] dark:shadow-[0_10px_30px_rgba(0,0,0,0.55)] sm:right-6 sm:top-5',
          showFloatingButton
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-4 scale-50 opacity-0'
        )}
      >
        <span className="flex w-5 flex-col gap-[4px]" aria-hidden="true">
          <span
            className={cn(
              'h-[2px] w-5 origin-center rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              menuOpen ? 'translate-y-[6px] rotate-45' : ''
            )}
          />
          <span
            className={cn(
              'h-[2px] origin-right rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              menuOpen ? 'w-5 scale-x-0 opacity-0' : 'w-3.5 self-end opacity-100'
            )}
          />
          <span
            className={cn(
              'h-[2px] w-5 origin-center rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              menuOpen ? '-translate-y-[6px] -rotate-45' : ''
            )}
          />
        </span>
      </button>

      {/* Backdrop blur saat drawer terbuka */}
      <div
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={cn(
          'fixed inset-0 z-40 bg-black/35 backdrop-blur-[3px] transition-opacity duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
      />

      {/* Drawer menu mengambang dengan ikon, animasi slide & stagger */}
      <aside
        id="floating-nav-drawer"
        aria-label={t('Menu navigasi', 'Navigation menu')}
        aria-hidden={!menuOpen}
        className={cn(
          'fixed inset-y-3 right-3 z-40 flex w-[calc(100vw-1.5rem)] max-w-[340px] flex-col rounded-[28px] border border-border bg-[#FAF9F6]/96 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform dark:bg-[#0B0B0D]/96 sm:inset-y-4 sm:right-4',
          menuOpen
            ? 'pointer-events-auto translate-x-0 scale-100 opacity-100'
            : 'pointer-events-none translate-x-[115%] scale-[0.97] opacity-0'
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-6 pb-4 pr-16 pt-5">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            tabIndex={menuOpen ? 0 : -1}
            className="font-heading text-xl font-extrabold tracking-tight text-text transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {brandName}
          </Link>
        </div>

        <nav
          className="flex flex-1 flex-col justify-center gap-1.5 overflow-y-auto px-5 py-6"
          aria-label={t('Daftar halaman', 'Page list')}
        >
          {DRAWER_ITEMS.map((item, idx) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                tabIndex={menuOpen ? 0 : -1}
                style={{
                  transitionDelay: menuOpen ? `${90 + idx * 45}ms` : '0ms',
                }}
                className={cn(
                  'group flex items-center justify-between rounded-2xl px-3 py-2.5 font-heading text-base font-bold tracking-tight transition-all duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-lg',
                  menuOpen ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0',
                  active
                    ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                    : 'text-text hover:translate-x-1.5 hover:bg-surface'
                )}
              >
                <span className="flex items-center gap-3.5">
                  <span
                    className={cn(
                      'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200',
                      active
                        ? 'bg-white/15 text-white dark:bg-[#111111]/15 dark:text-[#111111]'
                        : 'bg-surface text-muted group-hover:bg-accent/10 group-hover:text-accent'
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span>{lang === 'en' ? item.labelEn : item.labelId}</span>
                </span>

                {active ? (
                  <span
                    className="mr-1 h-2 w-2 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUpRight
                    className="mr-1 h-4 w-4 text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div
          style={{
            transitionDelay: menuOpen ? `${90 + DRAWER_ITEMS.length * 45}ms` : '0ms',
          }}
          className={cn(
            'space-y-4 border-t border-border px-6 pb-6 pt-5 transition-all duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
            menuOpen ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              {t('Tampilan', 'Appearance')}
            </span>
            <ThemeSwitcher />
          </div>

          <Link
            href={contactHref}
            onClick={() => setMenuOpen(false)}
            tabIndex={menuOpen ? 0 : -1}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#26262b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-white dark:text-[#111111] dark:hover:bg-white/90"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{t('Hubungi Saya', 'Contact Me')}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </>
  );
}
