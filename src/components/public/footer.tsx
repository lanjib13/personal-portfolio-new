import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { T } from '@/components/shared/language-provider';
import { TypingText } from '@/components/shared/typing-text';
import { PillCta } from '@/components/ui/pill-cta';
import type { SocialLink } from '@/types/api';

interface FooterProps {
  brandName: string;
  headline?: string;
  socialLinks: SocialLink[];
}

export function Footer({ brandName, headline, socialLinks }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 rounded-t-[32px] bg-[#0B0B0D] text-white dark:border-t dark:border-border/70">
      <div className="container py-14 sm:py-16">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              <T id="Terbuka untuk kolaborasi" en="Open for collaboration" />
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              <TypingText text="Mari bangun sesuatu yang berkesan bersama." speed={40} />
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/65">
              {headline || (
                <T
                  id="Merancang pengalaman web yang bersih, cepat, dan andal dari arsitektur hingga detail antarmuka."
                  en="Crafting clean, fast, and reliable web experiences from architecture to interface details."
                />
              )}
            </p>
          </div>
          <div className="flex md:col-span-5 md:justify-end">
            <PillCta
              href="/contact"
              label={<T id="Hubungi Saya" en="Contact Me" />}
              variant="light"
            />
          </div>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-heading text-xl font-extrabold tracking-tight text-white"
            >
              <span>{brandName}</span>
            </Link>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-white/55">
              <T
                id="Portofolio personal yang menampilkan karya pilihan, pengalaman, prestasi, serta eksplorasi pengembangan perangkat lunak."
                en="Personal portfolio showcasing selected works, experiences, achievements, and software engineering explorations."
              />
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
              <T id="Halaman" en="Pages" />
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
              <li>
                <Link href="/about" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Tentang" en="About" />
                </Link>
              </li>
              <li>
                <Link href="/skills" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Keahlian" en="Skills" />
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Proyek" en="Projects" />
                </Link>
              </li>
              <li>
                <Link href="/experience" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Pengalaman" en="Experience" />
                </Link>
              </li>
              <li>
                <Link href="/education" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Pendidikan" en="Education" />
                </Link>
              </li>
              <li>
                <Link href="/achievements" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Prestasi" en="Achievements" />
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Galeri" en="Gallery" />
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/75 transition-colors hover:text-accent">
                  <T id="Kontak" en="Contact" />
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-white/75 transition-colors hover:text-accent"
                >
                  <T id="Kebijakan Privasi" en="Privacy Policy" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
              <T id="Terhubung" en="Connect" />
            </h3>
            {socialLinks.length > 0 ? (
              <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                {socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 text-white/75 transition-colors hover:text-accent"
                    >
                      <span>{social.platform}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-white/60">
                <Link href="/contact" className="underline decoration-white/20 hover:text-accent">
                  <T id="Kirim pesan" en="Send a message" />
                </Link>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>
            © {year} {brandName}. <T id="Hak cipta dilindungi." en="All rights reserved." />
          </p>
          <p>
            <T
              id="Dirancang dengan fokus pada kualitas & detail."
              en="Crafted with focus on quality & detail."
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
