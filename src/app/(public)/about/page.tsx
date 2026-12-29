import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Download, Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/public/page-hero';
import { T } from '@/components/shared/language-provider';
import { ScrollReveal } from '@/components/shared/parallax';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PillCta } from '@/components/ui/pill-cta';
import { getProfile, getSocialLinks } from '@/lib/api';
import { isValidHttpUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Tentang',
  description: 'Biodata, latar belakang profesional, dan informasi kontak.',
};

export default async function AboutPage() {
  const [profile, socialLinks] = await Promise.all([getProfile(), getSocialLinks()]);

  return (
    <div>
      <PageHero
        eyebrow={<T id="Profil" en="Profile" />}
        title="Tentang"
        subtitle={<T id="Sosok di Balik Karya" en="The Person Behind the Work" />}
        description={
          profile?.headline || (
            <T
              id="Merancang perangkat lunak dengan tujuan, kejelasan, dan karakter."
              en="Building software with purpose, clarity, and character."
            />
          )
        }
        photoUrl={profile?.photoUrl}
      />

      <div className="container py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-4">
            <div className="group relative aspect-square w-full bg-transparent">
              {isValidHttpUrl(profile?.photoUrl) ? (
                <Image
                  src={profile!.photoUrl!}
                  alt={profile?.name || 'Foto profil'}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 350px"
                  className="object-contain object-center grayscale transition-[filter,transform] duration-500 ease-out group-hover:scale-[1.01] group-hover:grayscale-0"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-heading text-5xl font-extrabold text-text">
                  {(profile?.name || 'NA').slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <Card className="rounded-[24px] p-5">
              <div className="space-y-3 text-sm">
                {profile?.location ? (
                  <div className="flex items-center gap-2.5 text-muted">
                    <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>{profile.location}</span>
                  </div>
                ) : null}
                {profile?.email ? (
                  <div className="flex items-center gap-2.5 text-muted">
                    <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                    <a href={`mailto:${profile.email}`} className="hover:text-text">
                      {profile.email}
                    </a>
                  </div>
                ) : null}
                {profile?.phone ? (
                  <div className="flex items-center gap-2.5 text-muted">
                    <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>{profile.phone}</span>
                  </div>
                ) : null}
              </div>

              {isValidHttpUrl(profile?.cvUrl) ? (
                <a
                  href={profile!.cvUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: 'primary', className: 'mt-5 w-full rounded-full' })}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>
                    <T id="Unduh CV (PDF)" en="Download CV (PDF)" />
                  </span>
                </a>
              ) : null}
            </Card>
          </div>

          <div className="space-y-8 lg:col-span-8">
            <ScrollReveal>
              <Card className="rounded-[24px] p-8">
                <p className="text-xs font-semibold tracking-wide text-accent">
                  <T id="Siapa Saya" en="Who I Am" />
                </p>
                <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                  <T
                    id="Membangun dengan Tujuan dan Presisi"
                    en="Building with Purpose and Precision"
                  />
                </h2>
                <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted">
                  {profile?.bio || (
                    <T id="Belum ada deskripsi profil." en="Profile bio has not been added yet." />
                  )}
                </p>
                <div className="mt-6">
                  <PillCta
                    href="/contact"
                    label={<T id="Mari berkolaborasi" en="Let's collaborate" />}
                    variant="accent"
                  />
                </div>
              </Card>
            </ScrollReveal>

            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                href="/experience"
                className="group flex items-center justify-between rounded-[24px] border border-border bg-surface p-6 transition-colors hover:border-accent"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    <T id="Karier" en="Career" />
                  </p>
                  <p className="mt-1 font-heading text-lg font-bold text-text">
                    <T id="Pengalaman Kerja" en="Experience" />
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </Link>

              <Link
                href="/education"
                className="group flex items-center justify-between rounded-[24px] border border-border bg-surface p-6 transition-colors hover:border-accent"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    <T id="Akademik" en="Academic" />
                  </p>
                  <p className="mt-1 font-heading text-lg font-bold text-text">
                    <T id="Riwayat Pendidikan" en="Education" />
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </Link>
            </div>

            {socialLinks.length > 0 ? (
              <Card className="rounded-[24px]">
                <h2 className="font-heading text-lg font-bold text-text">
                  <T id="Media Sosial" en="Social Media" />
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses({ variant: 'outline', size: 'sm', className: 'rounded-full' })}
                    >
                      <span>{social.platform}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
