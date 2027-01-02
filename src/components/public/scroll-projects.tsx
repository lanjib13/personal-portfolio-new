'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ExternalLink, Github } from 'lucide-react';
import { T, useLanguage } from '@/components/shared/language-provider';
import { smoothScrollTo } from '@/components/shared/smooth-scroll';
import { PillCta } from '@/components/ui/pill-cta';
import { cn, isValidHttpUrl } from '@/lib/utils';
import type { Project } from '@/types/api';

interface ScrollProjectsProps {
  projects: Project[];
  header?: React.ReactNode;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function formatIndex(num: number): string {
  return String(num).padStart(2, '0');
}

function ProjectShowcaseCard({
  project,
  seqLabel,
  totalLabel,
  isInteractive,
}: {
  project: Project;
  seqLabel: string;
  totalLabel: string;
  isInteractive: boolean;
}) {
  const hasThumbnail = isValidHttpUrl(project.thumbnailUrl);
  const quickGithubUrl = isValidHttpUrl(project.githubUrl)
    ? project.githubUrl
    : isValidHttpUrl(project.githubFrontendUrl)
      ? project.githubFrontendUrl
      : isValidHttpUrl(project.githubBackendUrl)
        ? project.githubBackendUrl
        : null;
  const tabIndex = isInteractive ? 0 : -1;

  return (
    <div className="flex h-full flex-col lg:grid lg:grid-cols-12">
      {/* Thumbnail HD kiri — utuh tanpa terpotong */}
      <Link
        href={`/projects/${project.slug}`}
        tabIndex={tabIndex}
        className="group/img relative block aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-border bg-[#0B0B0D] lg:col-span-7 lg:aspect-auto lg:h-full lg:border-b-0 lg:border-r"
      >
        {hasThumbnail ? (
          <Image
            src={project.thumbnailUrl!}
            alt={project.title}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-contain object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#0B0B0D] via-[#17171d] to-accent/30 p-7 text-white">
            <span className="font-mono text-xs uppercase tracking-widest text-white/60">
              {project.category || 'Proyek'}
            </span>
            <span className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
              {project.title}
            </span>
          </div>
        )}
      </Link>

      {/* Detail editorial kanan */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-6 lg:col-span-5 lg:p-7 xl:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">
              PROYEK {seqLabel} / {totalLabel}
            </p>
            {project.category ? (
              <span className="rounded-full border border-border bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-muted dark:bg-bg">
                {project.category}
              </span>
            ) : null}
          </div>

          <Link
            href={`/projects/${project.slug}`}
            tabIndex={tabIndex}
            className="mt-2 inline-block sm:mt-3"
          >
            <h3 className="line-clamp-2 font-heading text-xl font-extrabold leading-tight tracking-tight text-text transition-colors hover:text-accent sm:text-2xl lg:text-3xl">
              {project.title}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted sm:mt-3 sm:text-sm lg:text-base">
            {project.summary}
          </p>

          {project.technologies.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
              {project.technologies.slice(0, 5).map(({ technology }) => (
                <span
                  key={technology.id}
                  className="rounded-full border border-border bg-white px-3 py-1 text-[11px] font-semibold text-text dark:bg-bg"
                >
                  {technology.name}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3.5 sm:mt-5 sm:pt-4">
          {isInteractive ? (
            <PillCta
              href={`/projects/${project.slug}`}
              label={<T id="Lihat Detail" en="View Details" />}
              variant="view"
            />
          ) : (
            <span className="inline-flex items-center rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted">
              <T id="Lihat Detail" en="View Details" />
            </span>
          )}

          <div className="flex items-center gap-1.5 text-muted">
            {quickGithubUrl ? (
              <a
                href={quickGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={tabIndex}
                aria-label={`Repositori GitHub untuk ${project.title}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-accent hover:text-accent dark:bg-bg"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {isValidHttpUrl(project.demoUrl) ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={tabIndex}
                aria-label={`Demo langsung untuk ${project.title}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-accent hover:text-accent dark:bg-bg"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Showcase proyek satu-per-satu berbasis scroll (sticky runway) dengan
 * transisi halus independen frame-rate dan navigasi step bernomor.
 */
export function ScrollProjects({ projects, header }: ScrollProjectsProps) {
  const { t } = useLanguage();
  const runwayRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const progressBarRef = React.useRef<HTMLDivElement>(null);
  const activeIndexRef = React.useRef(0);

  const [activeIndex, setActiveIndex] = React.useState(0);

  const count = projects.length;
  const totalLabel = formatIndex(count);

  React.useEffect(() => {
    if (count <= 1) return;

    const runway = runwayRef.current;
    if (!runway) return;

    let current = 0;
    let target = 0;
    let rafId = 0;
    let lastTime = 0;

    const computeTarget = () => {
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / scrollable, 0, 1);
      return raw * (count - 1);
    };

    const applyFrame = () => {
      if (progressBarRef.current) {
        const ratio = count > 1 ? current / (count - 1) : 1;
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      for (let i = 0; i < count; i += 1) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const delta = i - current;
        const absDelta = Math.abs(delta);
        const opacity = clamp(1 - absDelta * 1.55, 0, 1);
        const translateY = delta * 52;
        const scale = 1 - Math.min(1, absDelta) * 0.04;

        card.style.opacity = opacity.toFixed(3);
        card.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        card.style.zIndex = opacity > 0.01 ? String(20 - Math.round(absDelta * 5)) : '0';
      }

      const nextIdx = clamp(Math.round(current), 0, count - 1);
      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const diff = target - current;
      if (Math.abs(diff) < 0.001) {
        current = target;
        applyFrame();
        lastTime = 0;
        return;
      }

      const factor = 1 - Math.exp(-11 * dt);
      current += diff * factor;
      applyFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeTarget();
      if (rafId === 0) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    target = computeTarget();
    current = target;
    applyFrame();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [count]);

  const scrollToProject = React.useCallback(
    (index: number) => {
      const runway = runwayRef.current;
      if (!runway || count <= 1) return;
      const targetIndex = clamp(index, 0, count - 1);
      const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetScrollY = runwayTop + (targetIndex / (count - 1)) * scrollable;
      smoothScrollTo(targetScrollY);
    },
    [count]
  );

  if (count === 0) {
    return (
      <div className="py-16 md:py-24">
        {header ? <div className="mb-8">{header}</div> : null}
        <div className="rounded-[24px] border border-border bg-[#FAF9F6] p-12 text-center text-sm text-muted dark:bg-surface">
          {t('Belum ada proyek yang dipublikasikan.', 'No projects have been published yet.')}
        </div>
      </div>
    );
  }

  if (count === 1) {
    return (
      <div className="py-16 md:py-24">
        {header ? <div className="mb-8">{header}</div> : null}
        <article
          data-scroll-projects="true"
          className="h-[470px] overflow-hidden rounded-none border border-border bg-[#FAF9F6] shadow-sm dark:bg-surface sm:h-[520px] lg:h-[335px] xl:h-[385px] 2xl:h-[410px]"
        >
          <ProjectShowcaseCard
            project={projects[0]}
            seqLabel="01"
            totalLabel="01"
            isInteractive
          />
        </article>
      </div>
    );
  }

  return (
    <div
      ref={runwayRef}
      data-scroll-projects="true"
      className="relative w-full"
      style={{ height: `calc(${(count - 1) * 78}vh + 100svh)` }}
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[600px] flex-col justify-center py-5 sm:py-7 lg:py-8">
        {/* Judul section tetap terlihat dalam satu layar */}
        {header ? <div className="mb-4 shrink-0 sm:mb-5">{header}</div> : null}

        {/* Strip progres & penghitung atas */}
        <div className="mb-3 flex shrink-0 items-center justify-between gap-6 sm:mb-4">
          <div className="flex shrink-0 items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-text">
              {formatIndex(activeIndex + 1)} / {totalLabel}
            </span>
          </div>

          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-border">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left rounded-full bg-accent will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <span className="hidden shrink-0 text-xs font-medium text-muted sm:inline">
            {t('Scroll untuk ganti proyek', 'Scroll to switch projects')}
          </span>
        </div>

        {/* Area kartu tunggal — rasio selaras dengan screenshot 16:9 */}
        <div className="relative h-[470px] w-full shrink-0 sm:h-[520px] lg:h-[335px] xl:h-[385px] 2xl:h-[410px]">
          {projects.map((project, idx) => {
            const isCurrent = idx === activeIndex;
            const seqLabel = formatIndex(idx + 1);

            return (
              <article
                key={project.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                aria-hidden={!isCurrent}
                style={{
                  opacity: idx === 0 ? 1 : 0,
                  transform:
                    idx === 0
                      ? 'translate3d(0, 0, 0) scale(1)'
                      : 'translate3d(0, 52px, 0) scale(0.96)',
                  zIndex: idx === 0 ? 20 : 0,
                }}
                className={cn(
                  'absolute inset-0 overflow-hidden rounded-none border border-border bg-[#FAF9F6] shadow-sm will-change-[transform,opacity] dark:bg-surface',
                  isCurrent ? 'pointer-events-auto' : 'pointer-events-none'
                )}
              >
                <ProjectShowcaseCard
                  project={project}
                  seqLabel={seqLabel}
                  totalLabel={totalLabel}
                  isInteractive={isCurrent}
                />
              </article>
            );
          })}
        </div>

        {/* Navigasi step bernomor di bawah */}
        <div className="mt-4 flex shrink-0 flex-wrap items-center justify-between gap-4 sm:mt-5">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih proyek">
            {projects.map((p, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Lihat proyek ${p.title}`}
                  onClick={() => scrollToProject(idx)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider transition-all duration-300',
                    selected
                      ? 'border-accent bg-accent text-white shadow-sm'
                      : 'border-border bg-white text-muted hover:border-text hover:text-text dark:bg-surface'
                  )}
                >
                  {formatIndex(idx + 1)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToProject(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label={t('Proyek sebelumnya', 'Previous project')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35 dark:bg-surface"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToProject(activeIndex + 1)}
              disabled={activeIndex >= count - 1}
              aria-label={t('Proyek berikutnya', 'Next project')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-text transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35 dark:bg-surface"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
