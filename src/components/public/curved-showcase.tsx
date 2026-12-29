'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { isValidHttpUrl } from '@/lib/utils';
import type { Project } from '@/types/api';

interface ShowcaseSlide {
  id: string;
  title: string;
  slug: string;
  imageUrl: string | null;
  category: string | null;
}

interface CurvedShowcaseProps {
  projects: Project[];
}

/**
 * Strip galeri 3D melengkung khas referensi ("Curious What Else I've Created?")
 * dengan pergeseran horizontal halus saat user melakukan scroll vertikal.
 */
export function CurvedShowcase({ projects }: CurvedShowcaseProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);

  const slides: ShowcaseSlide[] = React.useMemo(() => {
    const collected: ShowcaseSlide[] = [];
    for (const project of projects) {
      collected.push({
        id: `thumb-${project.id}`,
        title: project.title,
        slug: project.slug,
        imageUrl: project.thumbnailUrl,
        category: project.category,
      });
      for (const img of project.images.slice(0, 1)) {
        collected.push({
          id: `img-${img.id}`,
          title: project.title,
          slug: project.slug,
          imageUrl: img.imageUrl,
          category: project.category,
        });
      }
    }
    return collected.slice(0, 7);
  }, [projects]);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      const shift = (clamped - 0.5) * -56;
      el.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`;
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (slides.length === 0) return null;

  const mid = (slides.length - 1) / 2;

  return (
    <div className="relative overflow-hidden py-8" style={{ perspective: '1100px' }}>
      <div
        ref={trackRef}
        className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-4 will-change-transform sm:gap-4"
      >
        {slides.map((slide, idx) => {
          const offsetFromMid = idx - mid;
          const absDist = Math.abs(offsetFromMid);
          const rotateY = -offsetFromMid * 6.5;
          const scale = 0.88 + absDist * 0.045;
          const translateZ = absDist * 14;

          return (
            <Link
              key={slide.id}
              href={`/projects/${slide.slug}`}
              style={{
                transform: `rotateY(${rotateY.toFixed(1)}deg) translateZ(${translateZ}px) scale(${scale.toFixed(3)})`,
              }}
              className="group relative aspect-[3/4] w-[140px] shrink-0 overflow-hidden rounded-[22px] border border-border bg-[#0B0B0D] shadow-md transition-all duration-300 hover:border-accent sm:w-[175px] md:w-[190px]"
            >
              {isValidHttpUrl(slide.imageUrl) ? (
                <Image
                  src={slide.imageUrl}
                  alt={slide.title}
                  fill
                  sizes="200px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-end bg-gradient-to-br from-[#141418] to-accent/35 p-4">
                  <span className="font-heading text-xs font-bold text-white">{slide.title}</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="truncate font-heading text-xs font-bold text-white">{slide.title}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
