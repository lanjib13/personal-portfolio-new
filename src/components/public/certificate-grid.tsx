'use client';

import * as React from 'react';
import Image from 'next/image';
import { Award, ChevronLeft, ChevronRight, ExternalLink, FileText, X, ZoomIn } from 'lucide-react';
import { useLanguage } from '@/components/shared/language-provider';
import { cn, formatMonthYear, isValidHttpUrl } from '@/lib/utils';
import type { Achievement } from '@/types/api';

interface CertificateGridProps {
  items: Achievement[];
  cardBg?: 'white' | 'surface';
}

export function CertificateGrid({ items, cardBg = 'white' }: CertificateGridProps) {
  const { t } = useLanguage();
  const imageItems = React.useMemo(
    () =>
      items.filter(
        (item) =>
          isValidHttpUrl(item.imageUrl) && !item.imageUrl!.toLowerCase().endsWith('.pdf')
      ),
    [items]
  );

  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const closeLightbox = React.useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrev = React.useCallback(() => {
    if (imageItems.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + imageItems.length) % imageItems.length
    );
  }, [imageItems.length]);

  const showNext = React.useCallback(() => {
    if (imageItems.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % imageItems.length
    );
  }, [imageItems.length]);

  React.useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activeItem = lightboxIndex !== null ? imageItems[lightboxIndex] : null;

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const hasMedia = isValidHttpUrl(item.imageUrl);
          const isPdf = hasMedia && item.imageUrl!.toLowerCase().endsWith('.pdf');
          const imgIdx =
            hasMedia && !isPdf ? imageItems.findIndex((i) => i.id === item.id) : -1;

          return (
            <article
              key={item.id}
              className={cn(
                'group flex h-full flex-col overflow-hidden rounded-none border border-border transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-md',
                cardBg === 'surface' ? 'bg-surface' : 'bg-white dark:bg-surface'
              )}
            >
              {hasMedia && !isPdf ? (
                <button
                  type="button"
                  onClick={() => setLightboxIndex(imgIdx >= 0 ? imgIdx : 0)}
                  aria-label={`Perbesar sertifikat ${item.title}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border/70 bg-[#FAF9F6] p-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent dark:bg-[#1a1a21]"
                >
                  <Image
                    src={item.imageUrl!}
                    alt={item.title}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-contain object-center p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                  />

                  <span className="absolute left-3.5 top-3.5 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {formatMonthYear(item.achievementDate)}
                  </span>

                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/35">
                    <span className="inline-flex translate-y-2 items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-[#111111] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ZoomIn className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      <span>{t('Lihat sertifikat', 'View certificate')}</span>
                    </span>
                  </div>
                </button>
              ) : isPdf ? (
                <a
                  href={item.imageUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 border-b border-border/70 bg-gradient-to-br from-[#0B0B0D] via-[#15151a] to-accent/25 text-white transition-opacity hover:opacity-95"
                >
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {formatMonthYear(item.achievementDate)}
                  </span>
                  <FileText className="h-10 w-10 text-accent" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/85">
                    {t('Buka PDF Sertifikat', 'Open Certificate PDF')}
                  </span>
                </a>
              ) : (
                <div className="relative flex aspect-[4/3] w-full items-center justify-center border-b border-border/70 bg-gradient-to-br from-[#0B0B0D] via-[#15151a] to-accent/25">
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {formatMonthYear(item.achievementDate)}
                  </span>
                  <Award className="h-10 w-10 text-accent" aria-hidden="true" />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-semibold text-accent">
                    {formatMonthYear(item.achievementDate)}
                  </p>
                  <h3 className="mt-1.5 font-heading text-lg font-bold leading-snug text-text">
                    {item.title}
                  </h3>
                  {item.organizer ? (
                    <p className="mt-1 text-sm text-muted">{item.organizer}</p>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {activeItem && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau sertifikat ${activeItem.title}`}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Tutup pratinjau sertifikat"
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {imageItems.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Sertifikat sebelumnya"
                className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Sertifikat berikutnya"
                className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          ) : null}

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0f1115] text-white shadow-2xl"
          >
            <div className="relative h-[62vh] w-full bg-black sm:h-[70vh]">
              <Image
                src={activeItem.imageUrl!}
                alt={activeItem.title}
                fill
                unoptimized
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-white/10 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-accent">
                  {formatMonthYear(activeItem.achievementDate)}
                  {imageItems.length > 1 ? ` · ${lightboxIndex + 1} / ${imageItems.length}` : ''}
                </p>
                <h3 className="mt-0.5 truncate font-heading text-lg font-bold text-white">
                  {activeItem.title}
                </h3>
                {activeItem.organizer ? (
                  <p className="truncate text-sm text-white/70">{activeItem.organizer}</p>
                ) : null}
              </div>

              <a
                href={activeItem.imageUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <span>{t('Buka gambar penuh', 'Open full image')}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
