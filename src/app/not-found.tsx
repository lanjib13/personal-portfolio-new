import Link from 'next/link';
import { buttonClasses } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="container flex min-h-[75vh] flex-col items-center justify-center pb-20 pt-28 text-center">
      <p className="font-mono text-sm font-semibold uppercase tracking-[0.25em] text-accent">
        404
      </p>
      <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-text sm:text-5xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-base text-muted">
        URL yang Anda tuju tidak tersedia atau proyek yang dicari belum dipublikasikan.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses({ variant: 'primary', className: 'rounded-full' })}>
          Kembali ke Beranda
        </Link>
        <Link href="/projects" className={buttonClasses({ variant: 'outline', className: 'rounded-full' })}>
          Lihat Proyek
        </Link>
      </div>
    </div>
  );
}
