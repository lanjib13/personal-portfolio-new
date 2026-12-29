'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, FolderKanban, Layers, Sparkles } from 'lucide-react';
import { isValidHttpUrl } from '@/lib/utils';
import type { Profile, Project } from '@/types/api';

interface HeroProjectOrbitProps {
  profile: Profile | null;
  displayName: string;
  projects: Project[];
}

const ORBIT_SLOTS = 6;
const Y_OFFSETS = [-72, 48, -14, -76, 46, 18];
const BADGE_BG = ['bg-[#D9F99D]', 'bg-[#DDD6FE]', 'bg-[#FED7AA]'];
const BADGE_ICONS = [FolderKanban, Sparkles, Layers];

export function HeroProjectOrbit({ profile, displayName, projects }: HeroProjectOrbitProps) {
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = React.useRef(false);

  const deck = React.useMemo(() => {
    if (projects.length === 0) return [];
    return Array.from({ length: ORBIT_SLOTS }, (_, index) => projects[index % projects.length]);
  }, [projects]);

  React.useEffect(() => {
    if (deck.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0.38;
    let velocity = 0.26;
    let lastTime = performance.now();
    let rafId = 0;

    const applyPositions = (currentAngle: number) => {
      const isMobile = window.innerWidth < 640;
      const radiusX = isMobile ? 125 : 215;
      const yScale = isMobile ? 0.72 : 1;

      for (let i = 0; i < ORBIT_SLOTS; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const theta = currentAngle + (i * Math.PI * 2) / ORBIT_SLOTS;
        const sinT = Math.sin(theta);
        const depth = Math.cos(theta); // +1 = frontmost, -1 = backmost
        const depthNorm = (depth + 1) / 2;

        const x = sinT * radiusX;
        const y = Y_OFFSETS[i] * yScale + Math.sin(theta + 0.5) * 14 * yScale;
        const scale = 0.74 + depthNorm * 0.34;
        const rotateY = sinT * -42;
        const rotateZ = depth * -3.8;
        const opacity = 0.3 + depthNorm * 0.7;
        const zIndex = depth >= 0 ? Math.round(26 + depth * 20) : Math.round(5 + (depth + 1) * 10);
        const blurPx = depth < -0.2 ? Math.min(1.8, (-depth - 0.2) * 2.2) : 0;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(950px) rotateY(${rotateY.toFixed(1)}deg) rotateZ(${rotateZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      }
    };

    applyPositions(angle);
    if (prefersReducedMotion) return;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetVelocity = pausedRef.current ? 0 : 0.26;
      velocity += (targetVelocity - velocity) * Math.min(1, dt * 6);
      angle += velocity * dt;

      applyPositions(angle);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const handleResize = () => applyPositions(angle);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [deck.length]);

  return (
    <div
      className="relative mx-auto flex h-[350px] w-full max-w-[740px] items-end justify-center sm:h-[420px]"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
    >
      {/* Garis Orbit Lengkung Halus di Sekitar Kepala (Seperti Referensi Gambar 2) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 740 220"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 opacity-80"
      >
        <path
          d="M 15 95 C 165 170, 575 170, 725 95"
          stroke="#D4D2CA"
          strokeWidth="1.1"
        />
      </svg>

      {/* Potret Transparan Tengah High-Contrast Monochrome (z-20 di antara orbit depan & belakang) */}
      <div className="pointer-events-none relative z-20 w-[300px] sm:w-[395px] lg:w-[425px]">
        <div className="relative aspect-[4/4.35] w-full bg-transparent">
          {isValidHttpUrl(profile?.photoUrl) ? (
            <Image
              src={profile!.photoUrl!}
              alt={displayName}
              fill
              priority
              sizes="(max-width: 640px) 300px, (max-width: 1024px) 395px, 425px"
              className="object-contain object-bottom grayscale contrast-[1.22] brightness-[1.03]"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/50 to-transparent"
          />
        </div>
      </div>

      {/* 6 Kartu Proyek Mengorbit 3D Mengelilingi Potret */}
      {deck.map((project, idx) => {
        const isFrostedInfo = idx % 2 === 0;
        const badgeIndex = Math.floor(idx / 2) % BADGE_BG.length;
        const BadgeIcon = BADGE_ICONS[badgeIndex];

        return (
          <div
            key={`${project.id}-slot-${idx}`}
            ref={(node) => {
              cardRefs.current[idx] = node;
            }}
            style={{
              left: '50%',
              top: '50%',
              willChange: 'transform, opacity',
            }}
            className="pointer-events-auto absolute"
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              {isFrostedInfo ? (
                <Link
                  href={`/projects/${project.slug}`}
                  className="group block w-[166px] rounded-[20px] border border-white/95 bg-gradient-to-br from-white/90 via-white/75 to-white/55 p-3.5 shadow-[0_18px_44px_rgba(0,0,0,0.11)] backdrop-blur-xl transition-colors hover:border-accent/50 hover:from-white hover:to-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-[214px] sm:p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#111111] shadow-sm ${BADGE_BG[badgeIndex]}`}
                      >
                        <BadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate font-heading text-xs font-bold text-text sm:text-sm">
                        {project.title}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-[11px] font-medium text-muted">
                    {project.category || project.summary}
                  </p>
                </Link>
              ) : (
                <Link
                  href={`/projects/${project.slug}`}
                  className="group relative block h-[108px] w-[150px] overflow-hidden rounded-[20px] border border-white/85 bg-white/85 shadow-[0_18px_42px_rgba(0,0,0,0.16)] backdrop-blur-sm transition-colors hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-[136px] sm:w-[196px]"
                >
                  {isValidHttpUrl(project.thumbnailUrl) ? (
                    <Image
                      src={project.thumbnailUrl!}
                      alt={project.title}
                      fill
                      sizes="(max-width: 640px) 150px, 196px"
                      className="object-cover grayscale contrast-125 transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0"
                    />
                  ) : (
                    <div className="h-full w-full bg-[#1a1a1d]" />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-2.5 pt-6">
                    <p className="truncate font-heading text-[11px] font-semibold text-white sm:text-xs">
                      {project.title}
                    </p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
