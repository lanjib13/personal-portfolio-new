import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/public/page-hero';
import { ProjectCard } from '@/components/public/project-card';
import { T } from '@/components/shared/language-provider';
import { ScrollReveal } from '@/components/shared/parallax';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getProjects } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Proyek',
  description: 'Kumpulan proyek perangkat lunak lengkap dengan teknologi, studi kasus, dan demo.',
};

interface ProjectsPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const { data: projects, meta } = await getProjects({ page, limit: 9 });

  const buildPageHref = (nextPage: number) => {
    const qs = new URLSearchParams();
    qs.set('page', String(nextPage));
    return `/projects?${qs.toString()}`;
  };

  return (
    <div>
      <PageHero
        eyebrow={<T id="Karya Pilihan" en="Selected Works" />}
        title="Proyek"
        subtitle={<T id="Daftar Karya & Studi Kasus" en="Works & Case Studies" />}
        description={
          <T
            id="Kumpulan proyek perangkat lunak, sistem informasi, dan aplikasi web yang telah saya bangun."
            en="A collection of software projects, information systems, and web applications I have built."
          />
        }
      />

      <div className="container py-12 md:py-16">
        {projects.length > 0 ? (
          <>
            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
              {projects.map((project, idx) => (
                <ScrollReveal key={project.id} delay={idx * 65}>
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>

            {meta.totalPages > 1 ? (
              <nav
                aria-label="Navigasi halaman"
                className="mt-14 flex items-center justify-center gap-3"
              >
                {meta.page > 1 ? (
                  <Link
                    href={buildPageHref(meta.page - 1)}
                    className={buttonClasses({ variant: 'outline', size: 'sm', className: 'rounded-full' })}
                  >
                    <T id="Sebelumnya" en="Previous" />
                  </Link>
                ) : null}

                <span className="px-3 text-sm text-muted">
                  <T id="Halaman" en="Page" /> {meta.page} <T id="dari" en="of" /> {meta.totalPages}
                </span>

                {meta.page < meta.totalPages ? (
                  <Link
                    href={buildPageHref(meta.page + 1)}
                    className={buttonClasses({ variant: 'outline', size: 'sm', className: 'rounded-full' })}
                  >
                    <T id="Berikutnya" en="Next" />
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </>
        ) : (
          <Card className="rounded-[24px] py-16 text-center">
            <p className="text-base font-medium text-text">
              <T id="Belum ada proyek yang dipublikasikan." en="No projects have been published yet." />
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
