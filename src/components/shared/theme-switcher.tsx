'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useLanguage } from '@/components/shared/language-provider';

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

export function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme();
  const { lang } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const transitioningRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';
  const label = isDark
    ? lang === 'en'
      ? 'Switch to light mode'
      : 'Ganti ke mode terang'
    : lang === 'en'
      ? 'Switch to dark mode'
      : 'Ganti ke mode gelap';

  const applyThemeDom = (nextTheme: 'light' | 'dark') => {
    flushSync(() => {
      setTheme(nextTheme);
    });
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    document.documentElement.style.colorScheme = nextTheme;
  };

  const runFallbackWipe = (x: number, y: number, endRadius: number, nextTheme: 'light' | 'dark') => {
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.zIndex = '9999';
    overlay.style.pointerEvents = 'none';
    overlay.style.backgroundColor = nextTheme === 'dark' ? '#0B0B0D' : '#FAF9F6';
    overlay.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    document.body.appendChild(overlay);

    const expand = overlay.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` },
      ],
      {
        duration: 380,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    expand.finished
      .then(() => {
        applyThemeDom(nextTheme);
        return overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 260,
          easing: 'ease-out',
          fill: 'forwards',
        }).finished;
      })
      .catch(() => {
        applyThemeDom(nextTheme);
      })
      .finally(() => {
        overlay.remove();
        transitioningRef.current = false;
      });
  };

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (transitioningRef.current) return;
    transitioningRef.current = true;

    const nextTheme: 'light' | 'dark' = isDark ? 'light' : 'dark';
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const doc = document as DocumentWithViewTransition;

    if (typeof doc.startViewTransition === 'function') {
      try {
        const transition = doc.startViewTransition(() => {
          applyThemeDom(nextTheme);
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 680,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Biarkan tema tetap berubah walau animasi dibatalkan browser
          });

        transition.finished
          .catch(() => {
            // Abaikan error pembatalan transition
          })
          .finally(() => {
            transitioningRef.current = false;
          });
        return;
      } catch {
        // Fallback jika startViewTransition gagal
      }
    }

    runFallbackWipe(x, y, endRadius, nextTheme);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-text shadow-sm transition-all duration-200 hover:border-accent hover:text-accent active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-surface"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-4 w-4 transition-transform duration-300" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 transition-transform duration-300" aria-hidden="true" />
        )
      ) : (
        <span className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
