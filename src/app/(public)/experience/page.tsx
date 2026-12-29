import type { Metadata } from 'next';
import { PageHero } from '@/components/public/page-hero';
import { T } from '@/components/shared/language-provider';
import { ScrollReveal } from '@/components/shared/parallax';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getExperiences } from '@/lib/api';
import { formatDateRange } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Pengalaman',
  description: 'Riwayat pengalaman kerja, peran engineering, dan keterlibatan organisasi.',
};

export default async function ExperiencePage() {
  const experiences = await getExperiences();

  return (
    <div>
      <PageHero
        eyebrow={<T id="Karier" en="Career" />}
        title="Pengalaman"
        subtitle={<T id="Karier & Kolaborasi" en="Career & Collaboration" />}
        description={
          <T
            id="Perjalanan profesional, peran teknis, dan kontribusi di berbagai tim serta organisasi."
            en="My journey across technical roles, teams, and campus organizations."
          />
        }
      />

      <div className="container py-12 md:py-16">
        {experiences.length > 0 ? (
          <div className="divide-y divide-border border-y border-border">
            {experiences.map((exp, idx) => (
              <ScrollReveal key={exp.id} delay={idx * 70}>
                <div className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-start">
                  <div className="max-w-3xl">
                    <p className="text-xs font-semibold text-accent">{exp.organization}</p>
                    <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-text">
                      {exp.position}
                    </h2>
                    {exp.description ? (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
                        {exp.description}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant={exp.isCurrent ? 'accent' : 'outline'} className="self-start shrink-0">
                    {formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
                  </Badge>
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <Card className="rounded-[24px] py-16 text-center">
            <p className="text-base text-muted">
              <T
                id="Belum ada riwayat pengalaman yang ditambahkan."
                en="No experience history has been added yet."
              />
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
