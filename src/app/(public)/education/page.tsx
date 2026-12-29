import type { Metadata } from 'next';
import { GraduationCap } from 'lucide-react';
import { PageHero } from '@/components/public/page-hero';
import { T } from '@/components/shared/language-provider';
import { ScrollReveal } from '@/components/shared/parallax';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getEducations } from '@/lib/api';
import { formatDateRange } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Pendidikan',
  description: 'Riwayat pendidikan formal dan program studi.',
};

export default async function EducationPage() {
  const educations = await getEducations();

  return (
    <div>
      <PageHero
        eyebrow={<T id="Akademik" en="Academic" />}
        title="Pendidikan"
        subtitle={<T id="Fondasi & Pembelajaran" en="Foundation & Learning" />}
        description={
          <T
            id="Latar belakang pendidikan, program studi, dan fokus akademik."
            en="Educational background, degree program, and academic focus."
          />
        }
      />

      <div className="container py-12 md:py-16">
        {educations.length > 0 ? (
          <div className="space-y-6">
            {educations.map((edu, idx) => (
              <ScrollReveal key={edu.id} delay={idx * 70}>
                <Card className="rounded-[24px] p-7">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-accent">
                        <GraduationCap className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="font-heading text-xl font-bold text-text">{edu.institution}</h2>
                        <p className="mt-0.5 text-sm font-medium text-accent">{edu.major}</p>
                      </div>
                    </div>

                    <Badge variant={edu.isCurrent ? 'accent' : 'outline'} className="self-start">
                      {formatDateRange(edu.startDate, edu.endDate, edu.isCurrent)}
                    </Badge>
                  </div>

                  {edu.description ? (
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted sm:pl-15 sm:text-base">
                      {edu.description}
                    </p>
                  ) : null}
                </Card>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <Card className="rounded-[24px] py-16 text-center">
            <p className="text-base text-muted">
              <T
                id="Belum ada riwayat pendidikan yang ditambahkan."
                en="No education history has been added yet."
              />
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
