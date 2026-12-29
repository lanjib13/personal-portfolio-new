'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProjectCard } from '@/components/public/project-card';
import { useLanguage } from '@/components/shared/language-provider';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/api';

interface HorizontalProjectsProps {
  projects: Project[];
}

export function HorizontalProjects({ projects }: HorizontalProjectsProps) {
  const { t } = useLanguage();
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const isPointerDownRef = React.useRef(false);
  const startXRef = React.useRef(0);
  const startScrollLeftRef = React.useRef(0);
  const didDragRef = React.useRef(false);

  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(projects.length > 1);
  const [progress, setProgress] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
    setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  }, []);

  React.useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return;

    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [projects.length, updateScrollState]);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Biarkan touch menggunakan native momentum scroll
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;

    isPointerDownRef.current = true;
    didDragRef.current = false;
    startXRef.current = e.clientX;
    startScrollLeftRef.current = el.scrollLeft;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;

    const dx = e.clientX - startXRef.current;
    if (!didDragRef.current && Math.abs(dx) > 8) {
      didDragRef.current = true;
      setIsDragging(true);
    }

    if (didDragRef.current) {
      el.scrollLeft = startScrollLeftRef.current - dx;
    }
  };

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
    setIsDragging(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  };

  if (projects.length === 0) {
    return (
      <div className="rounded-[24px] border border-border bg-[#FAF9F6] p-12 text-center text-sm text-muted dark:bg-surface">
        {t('Belum ada proyek yang dipublikasikan.', 'No projects have been published yet.')}
      </div>
    );
  }

  return (
    <div>
      <div
        ref={scrollerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClickCapture={handleClickCapture}
        className={cn(
          'flex gap-6 overflow-x-auto pb-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
        )}
      >
        {projects.map((project) => (
          <div
            key={project.id}
            className="w-[88vw] shrink-0 snap-start sm:w-[460px] lg:w-[540px]"
          >
            <ProjectCard project={project} />
          </div>
        ))}
      </div>

      {/* Bar Kontrol Scroll Horizontal */}
      <div className="mt-8 flex items-center gap-4">
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            disabled={!canScrollLeft}
            aria-label={t('Geser proyek ke kiri', 'Scroll projects left')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-surface"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            disabled={!canScrollRight}
            aria-label={t('Geser proyek ke kanan', 'Scroll projects right')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-surface"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
          />
        </div>

        <span className="hidden text-xs font-medium text-muted sm:inline">
          {t('Geser ke samping', 'Swipe sideways')}
        </span>
      </div>
    </div>
  );
}
