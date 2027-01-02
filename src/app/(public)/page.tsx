import Link from 'next/link';
import { CertificateGrid } from '@/components/public/certificate-grid';
import { CinematicHeroSlider } from '@/components/public/cinematic-hero-slider';
import { ContactGrid } from '@/components/public/contact-grid';
import { GalleryGrid } from '@/components/public/gallery-grid';
import { ScrollProjects } from '@/components/public/scroll-projects';
import { LanyardProfileCard } from '@/components/public/lanyard-profile-card';
import { SkillsMarquee } from '@/components/public/skills-marquee';
import { T } from '@/components/shared/language-provider';
import {
  ParallaxLayer,
  ParallaxTextBand,
  ScrollReveal,
} from '@/components/shared/parallax';
import { TypingText } from '@/components/shared/typing-text';
import { PillCta } from '@/components/ui/pill-cta';
import {
  getAchievements,
  getExperiences,
  getFeaturedProjects,
  getGallery,
  getHeroSlides,
  getProfile,
  getProjects,
  getSettings,
  getSkills,
  getSocialLinks,
} from '@/lib/api';
import { formatDateRange } from '@/lib/utils';

export default async function HomePage() {
  const [
    profile,
    featuredProjects,
    allProjectsResult,
    skills,
    experiences,
    achievements,
    galleryItems,
    heroSlides,
    settings,
    socialLinks,
  ] = await Promise.all([
    getProfile(),
    getFeaturedProjects(),
    getProjects({ page: 1, limit: 6 }),
    getSkills(),
    getExperiences(),
    getAchievements(),
    getGallery(),
    getHeroSlides(),
    getSettings(),
    getSocialLinks(),
  ]);

  const allPublished = allProjectsResult.data;
  const projectsToShow =
    featuredProjects.length > 0 ? featuredProjects.slice(0, 4) : allPublished.slice(0, 4);
  const orbitProjects =
    allPublished.length > 0 ? allPublished.slice(0, 6) : projectsToShow;
  const horizontalProjects =
    allPublished.length > 0 ? allPublished : projectsToShow;

  const displayName = profile?.name || 'NATH';
  const displayBio =
    profile?.bio ||
    'Saya merancang dan membangun produk web yang cepat, andal, serta mudah digunakan dari arsitektur sistem hingga detail antarmuka.';

  return (
    <div className="overflow-x-clip">
      {/* 1. BERANDA — Hero Full-Screen */}
      <CinematicHeroSlider
        profile={profile}
        projects={orbitProjects}
        heroBgUrl={settings.hero_bg_url}
        slides={heroSlides}
      />

      <ParallaxTextBand direction="left" travel={560} text="PORTOFOLIO NATH" />

      {/* 2. TENTANG — Profil & Potret */}
      <section
        id="tentang"
        className="relative z-20 overflow-x-clip border-t border-border bg-[#FAF9F6] py-16 dark:bg-bg md:py-24"
      >
        <div className="container relative z-10 grid items-center gap-12 lg:grid-cols-12">
          <ParallaxLayer speed={0.07} maxOffset={36} className="relative z-10 lg:col-span-6">
            <ScrollReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                <T id="About" en="About" />
              </p>
              <h2 className="mt-2 font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-text sm:text-5xl">
                <TypingText text="Full-Stack Developer" speed={42} />
              </h2>
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
                {displayBio}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <PillCta
                  href="/about"
                  label={<T id="Selengkapnya" en="Read more" />}
                  variant="dark"
                />
                <Link
                  href="/education"
                  className="text-xs font-semibold text-text underline decoration-border underline-offset-4 hover:text-accent"
                >
                  <T id="Riwayat Pendidikan" en="Education" />
                </Link>
              </div>
            </ScrollReveal>
          </ParallaxLayer>

          <div className="relative z-20 lg:col-span-6 lg:-mt-24">
            <LanyardProfileCard
              name={displayName}
              headline={profile?.headline}
              photoUrl={profile?.photoUrl}
              accentColor={settings.accent_color}
              defaultColor={settings.lanyard_color}
            />
          </div>
        </div>
      </section>

      {/* 3. PROYEK — Proyek Unggulan */}
      <section
        id="proyek"
        className="relative overflow-x-clip border-t border-border bg-white py-0 dark:bg-[#101014]"
      >
        <div className="container relative z-10">
          <ScrollProjects
            projects={horizontalProjects}
            header={
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    <T id="Proyek" en="Projects" />
                  </p>
                  <h2 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight text-text sm:text-4xl lg:text-[42px]">
                    <TypingText text="Karya Pilihan" speed={42} />
                  </h2>
                </div>
                <PillCta
                  href="/projects"
                  label={<T id="Lihat semua proyek" en="View all projects" />}
                  variant="view"
                />
              </div>
            }
          />
        </div>
      </section>

      {/* 4. KEAHLIAN — Kompetensi & Perangkat */}
      <section
        id="keahlian"
        className="relative overflow-hidden border-t border-border bg-[#FAF9F6] py-16 dark:bg-bg md:py-24"
      >
        <div className="container relative z-10">
          <ParallaxLayer speed={0.045} maxOffset={22}>
            <ScrollReveal>
              <div className="mb-12">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                  <T id="Keahlian" en="Skills" />
                </p>
                <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-text sm:text-5xl">
                  <TypingText text="Kemampuan & Teknologi" speed={42} />
                </h2>
              </div>
            </ScrollReveal>
          </ParallaxLayer>

          <SkillsMarquee skills={skills} />
        </div>
      </section>

      <ParallaxTextBand direction="right" travel={560} text="PORTOFOLIO NATH" />

      {/* 5. PENGALAMAN — Linimasa Karier & Kolaborasi */}
      <section
        id="pengalaman"
        className="relative overflow-hidden border-t border-border bg-white py-16 dark:bg-[#101014] md:py-24"
      >
        <div className="container relative z-10">
          <ParallaxLayer speed={0.045} maxOffset={22}>
            <ScrollReveal>
              <div className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    <T id="Pengalaman" en="Experience" />
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-extrabold leading-tight tracking-tight text-text sm:text-5xl">
                    <TypingText text="Karier & Kolaborasi" speed={42} />
                  </h2>
                </div>
                <div className="flex flex-col items-start justify-between gap-4 lg:col-span-6 lg:flex-row lg:items-end">
                  <p className="max-w-sm text-xs leading-relaxed text-muted sm:text-sm">
                    <T
                      id="Rekam jejak peran engineering, pengembangan produk, dan kontribusi di komunitas teknologi."
                      en="Track record of engineering roles, product development, and tech community contributions."
                    />
                  </p>
                  <PillCta
                    href="/experience"
                    label={<T id="Linimasa" en="Timeline" />}
                    variant="view"
                  />
                </div>
              </div>
            </ScrollReveal>
          </ParallaxLayer>

          {experiences.length > 0 ? (
            <div className="divide-y divide-border border-y border-border">
              {experiences.slice(0, 4).map((exp, idx) => (
                <ScrollReveal key={exp.id} delay={idx * 60}>
                  <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold text-accent">{exp.organization}</p>
                      <h3 className="mt-1 font-heading text-xl font-bold tracking-tight text-text sm:text-2xl">
                        {exp.position}
                      </h3>
                      {exp.description ? (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
                          {exp.description}
                        </p>
                      ) : null}
                    </div>

                    <span className="self-start shrink-0 rounded-full border border-border bg-[#FAF9F6] px-4 py-1.5 text-xs font-semibold text-text dark:bg-surface sm:self-center">
                      {formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
                    </span>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-border bg-[#FAF9F6] p-10 text-center text-sm text-muted dark:bg-surface">
              <T
                id="Riwayat pengalaman belum ditambahkan."
                en="Experience history has not been added yet."
              />
            </div>
          )}
        </div>
      </section>

      {/* 6. PRESTASI — Penghargaan & Sertifikasi */}
      <section
        id="prestasi"
        className="relative overflow-hidden border-t border-border bg-[#FAF9F6] py-16 dark:bg-bg md:py-24"
      >
        <div className="container relative z-10">
          <ParallaxLayer speed={0.045} maxOffset={22}>
            <ScrollReveal>
              <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    <T id="Prestasi" en="Achievements" />
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-text sm:text-5xl">
                    <TypingText text="Penghargaan & Sertifikasi" speed={42} />
                  </h2>
                </div>
                <PillCta
                  href="/achievements"
                  label={<T id="Lihat semua" en="View all" />}
                  variant="view"
                />
              </div>
            </ScrollReveal>
          </ParallaxLayer>

          {achievements.length > 0 ? (
            <CertificateGrid items={achievements.slice(0, 3)} cardBg="white" />
          ) : (
            <div className="rounded-[24px] border border-border bg-white p-10 text-center text-sm text-muted dark:bg-surface">
              <T
                id="Belum ada data prestasi atau sertifikat."
                en="No achievements or certificates added yet."
              />
            </div>
          )}
        </div>
      </section>

      {/* 7. GALERI — Dokumentasi & Visual */}
      <section
        id="galeri"
        className="relative overflow-hidden border-t border-border bg-white py-16 dark:bg-[#101014] md:py-24"
      >
        <div className="container relative z-10">
          <ParallaxLayer speed={0.045} maxOffset={22}>
            <ScrollReveal>
              <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    <T id="Galeri" en="Gallery" />
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-text sm:text-5xl">
                    <TypingText text="Dokumentasi & Visual" speed={42} />
                  </h2>
                </div>
                <PillCta
                  href="/gallery"
                  label={<T id="Lihat semua galeri" en="View full gallery" />}
                  variant="view"
                />
              </div>
            </ScrollReveal>
          </ParallaxLayer>

          <GalleryGrid items={galleryItems} />
        </div>
      </section>

      {/* 8. KONTAK — Hubungi Saya */}
      <section
        id="kontak"
        className="relative scroll-mt-20 overflow-hidden border-t border-border bg-[#FAF9F6] py-16 dark:bg-bg md:py-24"
      >
        <div className="container relative z-10">
          <ParallaxLayer speed={0.045} maxOffset={22}>
            <ScrollReveal>
              <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    <T id="Kontak" en="Contact" />
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-text sm:text-5xl">
                    <TypingText text="Hubungi Saya" speed={42} />
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                    <T
                      id="Isi formulir di bawah ini untuk mendiskusikan proyek, tawaran kerja, atau kolaborasi."
                      en="Fill out the form below to discuss projects, job opportunities, or collaborations."
                    />
                  </p>
                </div>
                <PillCta
                  href="/contact"
                  label={<T id="Halaman kontak" en="Contact page" />}
                  variant="view"
                />
              </div>
            </ScrollReveal>
          </ParallaxLayer>

          <ContactGrid profile={profile} socialLinks={socialLinks} />
        </div>
      </section>
    </div>
  );
}
