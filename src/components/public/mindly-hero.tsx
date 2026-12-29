import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Download,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { HeroProjectOrbit } from '@/components/public/hero-project-orbit';
import { ParallaxLayer } from '@/components/shared/parallax';
import { isValidHttpUrl } from '@/lib/utils';
import type { Profile, Project } from '@/types/api';

interface MindlyHeroProps {
  profile: Profile | null;
  featuredProjects: Project[];
}

export function MindlyHero({ profile, featuredProjects }: MindlyHeroProps) {
  const displayName = profile?.name || 'NATH';

  return (
    <section
      id="beranda"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#FAF9F6] pb-4 pt-20 sm:pb-6 sm:pt-24"
    >
      {/* Stamp Melingkar di Kanan Atas (seperti badge Gambar 1) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-24 hidden h-24 w-24 items-center justify-center opacity-75 md:flex lg:right-14 lg:top-28"
      >
        <svg viewBox="0 0 120 120" className="h-full w-full text-text">
          <defs>
            <path
              id="hero-stamp-circle"
              d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
            />
          </defs>
          <text className="fill-current font-mono text-[9.5px] font-semibold uppercase tracking-[0.26em]">
            <textPath href="#hero-stamp-circle" startOffset="0%">
              FULL-STACK • KREATIF • {displayName.toUpperCase()} •
            </textPath>
          </text>
        </svg>
        <Sparkles className="absolute h-4 w-4 text-text" />
      </div>

      {/* Bagian Atas: Judul Serif Tengah + Deskripsi + Dual CTA Pill */}
      <div className="container relative z-20 text-center">
        <ParallaxLayer speed={-0.04} maxOffset={20}>
          <h1 className="mx-auto max-w-3xl font-serif text-5xl font-semibold leading-[1.03] tracking-tight text-[#111111] sm:text-6xl lg:text-[74px]">
            Kode yang jernih
            <br />
            <span className="italic font-medium">untuk karya bermakna.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {displayName} membantu merancang ide, membangun arsitektur rapi, dan menghadirkan
            pengalaman web cepat — semuanya dalam satu ruang digital.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#26262b] sm:text-sm"
            >
              <span>Jelajahi Proyek</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            {isValidHttpUrl(profile?.cvUrl) ? (
              <a
                href={profile!.cvUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-xs font-semibold text-text shadow-sm transition-all hover:-translate-y-0.5 hover:border-text/30 sm:text-sm"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#111111] text-white">
                  <Download className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <span>Unduh CV</span>
              </a>
            ) : (
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-xs font-semibold text-text shadow-sm transition-all hover:-translate-y-0.5 hover:border-text/30 sm:text-sm"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#111111] text-white">
                  <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                </span>
                <span>Lihat Profil</span>
              </Link>
            )}
          </div>
        </ParallaxLayer>
      </div>

      {/* Bagian Tengah-Bawah: Komposisi Visual Monokrom + Kartu Kaca Mengorbit + Kartu Samping Miring */}
      <div className="container relative z-10 mt-6 flex-1 sm:mt-8">
        {/* Garis Penghubung Lengkung Halus (Desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 420"
          fill="none"
          className="pointer-events-none absolute inset-x-0 top-4 hidden h-full w-full lg:block"
        >
          <path
            d="M 175 95 C 210 245, 360 285, 480 250"
            stroke="#D6D4CC"
            strokeWidth="1.2"
          />
          <path
            d="M 1030 115 C 990 255, 845 290, 725 250"
            stroke="#D6D4CC"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative mx-auto flex max-w-5xl flex-col items-center justify-end lg:min-h-[410px]">
          {/* Kartu Mengambang Kiri (Miring -3deg) */}
          <ParallaxLayer
            speed={-0.1}
            maxOffset={32}
            className="left-0 top-2 z-20 hidden lg:absolute lg:block"
          >
            <div className="w-[210px] -rotate-3 rounded-[24px] border border-white bg-white/95 p-5 shadow-[0_18px_45px_rgba(17,17,17,0.08)]">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-text">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-3 font-heading text-sm font-bold leading-snug text-text">
                Ubah ide menjadi progres nyata.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Rancang, bangun, dan luncurkan lebih cepat.
              </p>
            </div>
          </ParallaxLayer>

          {/* Kartu Mengambang Kanan (Miring +3deg) */}
          <ParallaxLayer
            speed={0.11}
            maxOffset={32}
            className="right-0 top-10 z-20 hidden lg:absolute lg:block"
          >
            <div className="w-[215px] rotate-3 rounded-[24px] border border-white bg-white/95 p-5 shadow-[0_18px_45px_rgba(17,17,17,0.08)]">
              <div className="flex items-center -space-x-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#111111] text-[10px] font-bold text-white">
                  N
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-accent text-[10px] font-bold text-white">
                  JS
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-surface text-text">
                  <Plus className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-heading text-sm font-bold leading-snug text-text">
                Responsif di segala perangkat.
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Cepat diakses dan dikelola lewat CMS dinamis.
              </p>
            </div>
          </ParallaxLayer>

          {/* Komposisi Tengah: Potret Transparan + Carousel Proyek Mengorbit 3D */}
          <div className="relative flex w-full items-end justify-center pt-2">
            <HeroProjectOrbit
              profile={profile}
              displayName={displayName}
              projects={featuredProjects}
            />
          </div>
        </div>

        {/* Anotasi Mikro Kiri Bawah & Kanan Bawah (seperti Gambar 1) */}
        <div className="mt-6 flex flex-col justify-between gap-6 border-t border-border/60 pt-5 sm:flex-row sm:items-end lg:mt-2 lg:border-t-0 lg:pt-0">
          <div>
            <div className="mb-2 hidden h-px w-8 bg-border lg:block" />
            <p className="text-xs font-medium text-muted">
              Dipercaya dalam berbagai proyek &amp; kolaborasi tim.
            </p>
            <div className="mt-2.5 flex items-center -space-x-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF9F6] bg-[#111111] text-[10px] font-bold text-white">
                FE
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF9F6] bg-[#3f3f46] text-[10px] font-bold text-white">
                BE
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF9F6] bg-accent text-[10px] font-bold text-white">
                DB
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF9F6] bg-white text-text shadow-sm">
                <Plus className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="sm:text-right">
            <Sparkles className="mb-2 h-4 w-4 text-text sm:ml-auto" aria-hidden="true" />
            <div className="mb-2 hidden h-px w-8 bg-border sm:ml-auto lg:block" />
            <p className="text-xs font-medium text-text">Lebih terstruktur.</p>
            <p className="text-xs text-muted">Lebih berdampak.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
