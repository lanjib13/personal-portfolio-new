'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Download } from 'lucide-react';
import { TypingText } from '@/components/shared/typing-text';
import { isValidHttpUrl } from '@/lib/utils';
import type { HeroSlide, Profile, Project } from '@/types/api';

interface CinematicHeroSliderProps {
  profile: Profile | null;
  projects: Project[];
  heroBgUrl?: string | null;
  slides?: HeroSlide[];
}

export function CinematicHeroSlider({ profile }: CinematicHeroSliderProps) {
  const ownerName = (profile?.name || 'NATH').trim();
  const hasCv = isValidHttpUrl(profile?.cvUrl);
  const subtitle = 'Moh Nurul Lanjib · Software Developer';
  const shortBio =
    'Mahasiswa Informatika UNU Yogyakarta yang berfokus pada pengembangan Web dan Mobile dengan antarmuka responsif serta arsitektur bersih.';

  const heroTextRef = React.useRef<HTMLDivElement | null>(null);
  const heroPhotoRef = React.useRef<HTMLDivElement | null>(null);
  const heroBottomRef = React.useRef<HTMLDivElement | null>(null);

  // 3-Layer Depth Parallax independen frame-rate:
  // teks raksasa turun pelan + sedikit mengecil, foto bergerak naik berlawanan,
  // dan info/CTA bawah bergerak lebih cepat sambil memudar halus.
  React.useEffect(() => {
    let currentY = 0;
    let animId = 0;
    let lastTime = 0;

    const getTarget = () => Math.min(window.scrollY, window.innerHeight * 1.15);

    const apply = (sy: number) => {
      const vh = window.innerHeight || 800;
      if (heroTextRef.current) {
        const textScale = Math.max(0.9, 1 - sy * 0.0001);
        heroTextRef.current.style.transform = `translate3d(0, ${(sy * 0.28).toFixed(2)}px, 0) scale(${textScale.toFixed(4)})`;
      }
      if (heroPhotoRef.current) {
        const photoScale = 1 + sy * 0.00011;
        heroPhotoRef.current.style.transform = `translate3d(0, ${(-sy * 0.09).toFixed(2)}px, 0) scale(${photoScale.toFixed(4)})`;
      }
      if (heroBottomRef.current) {
        const bottomOpacity = Math.max(0.15, Math.min(1, 1 - sy / (vh * 0.85)));
        heroBottomRef.current.style.transform = `translate3d(0, ${(-sy * 0.14).toFixed(2)}px, 0)`;
        heroBottomRef.current.style.opacity = bottomOpacity.toFixed(3);
      }
    };

    const animate = (now: number) => {
      animId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetY = getTarget();
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.05) {
        currentY = targetY;
        apply(currentY);
        lastTime = 0;
        return;
      }
      const factor = 1 - Math.exp(-10 * dt);
      currentY += diff * factor;
      apply(currentY);
      animId = requestAnimationFrame(animate);
    };

    const onScroll = () => {
      if (animId === 0) {
        lastTime = 0;
        animId = requestAnimationFrame(animate);
      }
    };

    currentY = getTarget();
    apply(currentY);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (animId !== 0) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <section
      id="beranda"
      aria-label="Sorotan Beranda"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-white text-text dark:bg-[#0B0B0D]"
    >
      {/* Layer 1: Tulisan Raksasa PORTOFOLIO NATH di Belakang Foto */}
      <div
        ref={heroTextRef}
        className="pointer-events-none select-none absolute inset-x-0 top-[18%] z-10 flex flex-col items-center justify-center px-4 text-center will-change-transform sm:top-[17%] lg:top-[16%]"
      >
        <h1 className="font-heading uppercase">
          <TypingText
            text={'PORTOFOLIO\nNATH'}
            speed={70}
            startImmediately
            replayOnView={false}
            lineClassNames={[
              'text-[13vw] font-extrabold leading-[0.88] tracking-[-0.04em] text-[#111111] dark:text-white sm:text-[12.5vw] lg:text-[11.5vw]',
              'text-[19vw] font-extrabold leading-[0.84] tracking-[-0.04em] text-accent sm:text-[17.5vw] lg:text-[16vw]',
            ]}
          />
        </h1>
      </div>

      {/* Layer 2: Foto Setengah Badan Transparan di Tengah (tangan & kopi terlihat jelas) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[68px] z-20 flex items-end justify-center sm:top-[76px]">
        <div
          ref={heroPhotoRef}
          className="relative aspect-[55/94] h-[74svh] max-w-[90vw] overflow-hidden will-change-transform sm:h-[80svh] lg:h-[84svh]"
          style={{
            maskImage: 'linear-gradient(to bottom, black 0%, black 76%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 76%, transparent 100%)',
          }}
        >
          <Image
            src="/images/hero-nath.png"
            alt={ownerName}
            fill
            priority
            unoptimized
            sizes="(max-width: 768px) 85vw, 480px"
            className="object-cover object-top"
          />
        </div>
      </div>

      {/* Gradasi putih halus hanya di area pinggang bawah (adaptif Dark Mode) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-white from-20% via-white/75 via-60% to-transparent dark:from-[#0B0B0D] dark:from-20% dark:via-[#0B0B0D]/75 dark:via-60% dark:to-transparent sm:h-36"
      />

      {/* Layer 3: Info Singkat (Kiri Bawah) & Tombol Aksi Utama (Kanan Bawah) */}
      <div
        ref={heroBottomRef}
        className="relative z-30 mt-auto w-full px-6 pb-8 pt-6 will-change-[transform,opacity] sm:px-10 sm:pb-10 lg:px-14 lg:pb-12 xl:px-16"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xs">
            <div className="h-[3px] w-7 rounded-full bg-accent" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-text sm:text-sm">
              {subtitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{shortBio}</p>
          </div>

          <div className="flex items-center gap-3">
            {hasCv ? (
              <a
                href={profile!.cvUrl!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Unduh CV"
                title="Unduh CV"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href="/about"
                aria-label="About"
                title="About"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}

            <Link
              href="/projects"
              className="inline-flex items-center justify-center rounded-full border border-[#111111] bg-white/90 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#111111] backdrop-blur-sm transition-all hover:bg-[#111111] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:border-white/70 dark:bg-white/5 dark:text-white dark:hover:bg-white dark:hover:text-[#111111]"
            >
              JELAJAHI PROYEK
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
