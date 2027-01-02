import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/public/contact-form';
import { T } from '@/components/shared/language-provider';
import { ScrollReveal } from '@/components/shared/parallax';
import { Card } from '@/components/ui/card';
import type { Profile, SocialLink } from '@/types/api';

interface ContactGridProps {
  profile: Profile | null;
  socialLinks: SocialLink[];
}

export function ContactGrid({ profile, socialLinks }: ContactGridProps) {
  const hasDirectContact = Boolean(profile?.email || profile?.phone || profile?.location);

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
      <ScrollReveal className="h-full">
        <ContactForm />
      </ScrollReveal>

      <ScrollReveal delay={80} className="h-full">
        <Card className="flex h-full flex-col justify-between rounded-[24px] border border-border bg-white p-7 dark:bg-surface sm:p-8">
          <div>
            <h3 className="font-heading text-xl font-bold text-text">
              <T id="Kontak Langsung" en="Direct Contact" />
            </h3>
            <p className="mt-1.5 text-sm text-muted">
              <T
                id="Atau hubungi saya secara langsung melalui informasi berikut."
                en="Or reach out to me directly using the details below."
              />
            </p>

            <div className="mt-6 space-y-3.5 text-sm">
              {profile?.email ? (
                <a
                  href={`mailto:${profile.email}`}
                  className="group flex items-center gap-3.5 rounded-2xl border border-border bg-[#FAF9F6] px-4 py-3.5 transition-colors hover:border-accent dark:bg-[#0B0B0D]"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-[#FAF9F6] text-accent dark:bg-bg">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Email
                    </p>
                    <p className="truncate font-medium text-text group-hover:text-accent">
                      {profile.email}
                    </p>
                  </div>
                </a>
              ) : null}

              {profile?.phone ? (
                <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-[#FAF9F6] px-4 py-3.5 dark:bg-[#0B0B0D]">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-[#FAF9F6] text-accent dark:bg-bg">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <T id="Telepon" en="Phone" />
                    </p>
                    <p className="truncate font-medium text-text">{profile.phone}</p>
                  </div>
                </div>
              ) : null}

              {profile?.location ? (
                <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-[#FAF9F6] px-4 py-3.5 dark:bg-[#0B0B0D]">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-[#FAF9F6] text-accent dark:bg-bg">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <T id="Lokasi" en="Location" />
                    </p>
                    <p className="truncate font-medium text-text">{profile.location}</p>
                  </div>
                </div>
              ) : null}

              {!hasDirectContact ? (
                <div className="rounded-2xl border border-border bg-[#FAF9F6] px-4 py-5 text-sm text-muted dark:bg-[#0B0B0D]">
                  <T
                    id="Informasi kontak langsung belum ditambahkan."
                    en="Direct contact information has not been added yet."
                  />
                </div>
              ) : null}
            </div>
          </div>

          {socialLinks.length > 0 ? (
            <div className="mt-6 border-t border-border pt-6">
              <h4 className="font-heading text-sm font-bold text-text">
                <T id="Media Sosial" en="Social Media" />
              </h4>
              <ul className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-2xl border border-border bg-[#FAF9F6] px-4 py-3 text-sm font-medium text-text transition-colors hover:border-accent dark:bg-[#0B0B0D]"
                    >
                      <span className="truncate">{social.platform}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      </ScrollReveal>
    </div>
  );
}
