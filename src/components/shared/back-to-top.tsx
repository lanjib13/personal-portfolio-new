'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { smoothScrollTo } from '@/components/shared/smooth-scroll';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => smoothScrollTo(0)}
      aria-label="Kembali ke atas"
      className="fixed bottom-6 right-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface text-text shadow-lg transition-transform hover:-translate-y-0.5 hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
