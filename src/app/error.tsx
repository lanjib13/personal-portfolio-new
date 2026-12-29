'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Error</p>
      <h1 className="mt-3 font-heading text-3xl font-bold text-text sm:text-4xl">
        Terjadi kesalahan saat memuat halaman
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        Silakan coba muat ulang halaman atau kembali ke beranda.
      </p>
      <Button onClick={reset} className="mt-6">
        Coba Lagi
      </Button>
    </div>
  );
}
