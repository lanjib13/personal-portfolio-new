'use client';

import * as React from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useLanguage } from '@/components/shared/language-provider';
import { isValidHttpUrl } from '@/lib/utils';
import type { GalleryItem } from '@/types/api';

interface GalleryGridProps {
  items: GalleryItem[];
}

interface IndexedGalleryItem {
  item: GalleryItem;
  origIdx: number;
}

function buildRepeatedHalf(items: IndexedGalleryItem[], minLength = 8): IndexedGalleryItem[] {
  if (items.length === 0) return [];
  const repeats = Math.max(1, Math.ceil(minLength / items.length));
  const out: IndexedGalleryItem[] = [];
  for (let i = 0; i < repeats; i += 1) {
    out.push(...items);
  }
  return out;
}

const FADE_MASK_STYLE: React.CSSProperties = {
  maskImage:
    'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
  WebkitMaskImage:
    'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
};

export function GalleryGrid({ items }: GalleryGridProps) {
  const { t } = useLanguage();
  const validItems = React.useMemo(
    () => items.filter((item) => isValidHttpUrl(item.imageUrl)),
    [items]
  );

  const row1Ref = React.useRef<HTMLDivElement | null>(null);
  const row2Ref = React.useRef<HTMLDivElement | null>(null);
  const hoveredRef = React.useRef(false);
  const modalOpenRef = React.useRef(false);

  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    modalOpenRef.current = activeIndex !== null;
  }, [activeIndex]);

  const { row1Items, row2Items } = React.useMemo(() => {
    if (validItems.length === 0) {
      return { row1Items: [], row2Items: [] };
    }
    const indexed: IndexedGalleryItem[] = validItems.map((item, origIdx) => ({
      item,
      origIdx,
    }));
    const mid = Math.ceil(indexed.length / 2);
    const first = indexed.slice(0, mid);
    const second = indexed.length > 1 ? indexed.slice(mid) : indexed;

    const half1 = buildRepeatedHalf(first, 8);
    const half2 = buildRepeatedHalf(second, 8);

    return {
      row1Items: [0, 1].flatMap((copyIdx) =>
        half1.map((entry, idx) => ({
          ...entry,
          key: `g1-${entry.item.id}-c${copyIdx}-${idx}`,
        }))
      ),
      row2Items: [0, 1].flatMap((copyIdx) =>
        half2.map((entry, idx) => ({
          ...entry,
          key: `g2-${entry.item.id}-c${copyIdx}-${idx}`,
        }))
      ),
    };
  }, [validItems]);

  React.useEffect(() => {
    if (row1Items.length === 0) return;

    let offset1 = 0;
    let offset2 = 0;
    let speed1 = 36;
    let speed2 = 32;
    let initializedRow2 = false;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isPaused = hoveredRef.current || modalOpenRef.current;
      const target1 = isPaused ? 0 : 36;
      const target2 = isPaused ? 0 : 32;
      speed1 += (target1 - speed1) * Math.min(1, dt * 6);
      speed2 += (target2 - speed2) * Math.min(1, dt * 6);

      const el1 = row1Ref.current;
      if (el1) {
        const half1 = el1.scrollWidth / 2;
        if (half1 > 0) {
          offset1 = (offset1 + speed1 * dt) % half1;
          el1.style.transform = `translate3d(-${offset1.toFixed(2)}px, 0, 0)`;
        }
      }

      const el2 = row2Ref.current;
      if (el2) {
        const half2 = el2.scrollWidth / 2;
        if (half2 > 0) {
          if (!initializedRow2) {
            offset2 = half2;
            initializedRow2 = true;
          }
          offset2 -= speed2 * dt;
          if (offset2 < 0) {
            offset2 += half2;
          }
          el2.style.transform = `translate3d(-${offset2.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [row1Items.length, row2Items.length]);

  React.useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % validItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + validItems.length) % validItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, validItems.length]);

  if (validItems.length === 0) {
    return (
      <div className="rounded-none border border-border bg-[#FAF9F6] p-10 text-center text-sm text-muted dark:bg-surface">
        {t(
          'Belum ada foto yang ditambahkan ke galeri.',
          'No photos have been added to the gallery yet.'
        )}
      </div>
    );
  }

  const activeItem = activeIndex !== null ? validItems[activeIndex] : null;

  const renderTile = (entry: { item: GalleryItem; origIdx: number; key: string }) => (
    <div key={entry.key} className="shrink-0 pr-2 sm:pr-2.5">
      <button
        type="button"
        onClick={() => setActiveIndex(entry.origIdx)}
        aria-label={`Lihat foto ${entry.item.title}`}
        className="group relative block h-[120px] w-[120px] overflow-hidden rounded-none bg-[#F2EBE5] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-surface sm:h-[142px] sm:w-[142px] md:h-[156px] md:w-[156px] lg:h-[164px] lg:w-[164px]"
      >
        <Image
          src={entry.item.imageUrl}
          alt={entry.item.title}
          fill
          unoptimized
          decoding="async"
          sizes="180px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/15 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-text shadow-sm backdrop-blur-sm">
            <Expand className="h-3 w-3" aria-hidden="true" />
          </span>
          <p className="line-clamp-2 font-heading text-[11px] font-bold leading-snug text-white sm:text-xs">
            {entry.item.title}
          </p>
        </div>
      </button>
    </div>
  );

  return (
    <>
      <div
        className="space-y-2 sm:space-y-2.5"
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
        }}
      >
        {/* Baris 1 — Bergerak halus terus-menerus ke kiri */}
        <div className="overflow-hidden" style={FADE_MASK_STYLE}>
          <div ref={row1Ref} className="flex w-max will-change-transform">
            {row1Items.map(renderTile)}
          </div>
        </div>

        {/* Baris 2 — Bergerak halus terus-menerus ke kanan */}
        <div className="overflow-hidden" style={FADE_MASK_STYLE}>
          <div ref={row2Ref} className="flex w-max will-change-transform">
            {row2Items.map(renderTile)}
          </div>
        </div>
      </div>

      {activeItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-none bg-white shadow-2xl dark:bg-surface"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Tutup pratinjau foto"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-[#111111]">
              <Image
                src={activeItem.imageUrl}
                alt={activeItem.title}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />

              {validItems.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === null ? 0 : (prev - 1 + validItems.length) % validItems.length
                      )
                    }
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % validItems.length))
                    }
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>

            <div className="border-t border-border bg-white p-6 dark:bg-surface">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-xl font-bold text-text">{activeItem.title}</h3>
                  {activeItem.description ? (
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {activeItem.description}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 rounded-full bg-[#FAF9F6] px-3 py-1 font-mono text-xs text-muted dark:bg-bg">
                  {(activeIndex ?? 0) + 1} / {validItems.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
