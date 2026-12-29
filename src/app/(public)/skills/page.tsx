import type { Metadata } from 'next';
import { PageHero } from '@/components/public/page-hero';
import { SkillsMarquee } from '@/components/public/skills-marquee';
import { T } from '@/components/shared/language-provider';
import { getSkills } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Keahlian',
  description: 'Daftar keahlian dan teknologi yang saya kuasai.',
};

export default async function SkillsPage() {
  const skills = await getSkills();

  return (
    <div>
      <PageHero
        eyebrow={<T id="Kompetensi" en="Expertise" />}
        title="Keahlian"
        subtitle={<T id="Perangkat, Framework & Sistem" en="Tools, Frameworks & Systems" />}
        description={
          <T
            id="Daftar bahasa pemrograman, framework, database, dan tools yang saya kuasai."
            en="Programming languages, frameworks, databases, and tools I work with."
          />
        }
      />

      <div className="container py-12 md:py-16">
        <SkillsMarquee skills={skills} />
      </div>
    </div>
  );
}
