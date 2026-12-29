import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, ExternalLink, Github, Link2 } from 'lucide-react';
import { ProjectGallery } from '@/components/public/project-gallery';
import { T } from '@/components/shared/language-provider';
import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getProjectBySlug } from '@/lib/api';
import { formatMonthYear, isValidHttpUrl } from '@/lib/utils';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

interface ResolvedProjectLink {
  key: string;
  label: string;
  url: string;
  kind: 'demo' | 'github' | 'extra';
}

function getDisplayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return { title: 'Proyek Tidak Ditemukan' };
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: isValidHttpUrl(project.thumbnailUrl)
      ? { images: [project.thumbnailUrl] }
      : undefined,
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const projectLinks: ResolvedProjectLink[] = [];
  if (isValidHttpUrl(project.demoUrl)) {
    projectLinks.push({
      key: 'demo',
      label: 'Demo Langsung',
      url: project.demoUrl,
      kind: 'demo',
    });
  }
  if (isValidHttpUrl(project.githubFrontendUrl)) {
    projectLinks.push({
      key: 'github-fe',
      label: 'GitHub Frontend',
      url: project.githubFrontendUrl,
      kind: 'github',
    });
  }
  if (isValidHttpUrl(project.githubBackendUrl)) {
    projectLinks.push({
      key: 'github-be',
      label: 'GitHub Backend',
      url: project.githubBackendUrl,
      kind: 'github',
    });
  }
  if (
    isValidHttpUrl(project.githubUrl) &&
    project.githubUrl !== project.githubFrontendUrl &&
    project.githubUrl !== project.githubBackendUrl
  ) {
    projectLinks.push({
      key: 'github-repo',
      label: 'GitHub Repository',
      url: project.githubUrl,
      kind: 'github',
    });
  }
  if (Array.isArray(project.extraLinks)) {
    project.extraLinks.forEach((extra, idx) => {
      if (extra?.label?.trim() && isValidHttpUrl(extra.url)) {
        projectLinks.push({
          key: `extra-${idx}`,
          label: extra.label.trim(),
          url: extra.url,
          kind: 'extra',
        });
      }
    });
  }

  const renderLinkIcon = (kind: ResolvedProjectLink['kind'], className: string) => {
    if (kind === 'demo') return <ExternalLink className={className} aria-hidden="true" />;
    if (kind === 'github') return <Github className={className} aria-hidden="true" />;
    return <Link2 className={className} aria-hidden="true" />;
  };

  return (
    <article className="container pb-16 pt-24 sm:pb-20 sm:pt-28">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-text"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>
          <T id="Kembali ke daftar proyek" en="Back to projects" />
        </span>
      </Link>

      <header className="mt-8 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2.5">
          {project.category ? <Badge variant="accent">{project.category}</Badge> : null}
          {project.isFeatured ? (
            <Badge variant="outline">
              <T id="Unggulan" en="Featured" />
            </Badge>
          ) : null}
          <span className="text-xs text-muted">
            <T id="Diperbarui" en="Updated" /> {formatMonthYear(project.updatedAt)}
          </span>
        </div>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-text sm:text-5xl">
          {project.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted">{project.summary}</p>

        {projectLinks.length > 0 ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {projectLinks.map((link) => (
              <a
                key={link.key}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: link.kind === 'demo' ? 'primary' : 'outline',
                  className: 'rounded-full',
                })}
              >
                {renderLinkIcon(link.kind, 'h-4 w-4')}
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        ) : null}
      </header>

      {isValidHttpUrl(project.thumbnailUrl) ? (
        <div className="mt-10 overflow-hidden rounded-none border border-border bg-[#0B0B0D]">
          <Image
            src={project.thumbnailUrl!}
            alt={project.title}
            width={1400}
            height={740}
            priority
            unoptimized
            className="block h-auto w-full"
          />
        </div>
      ) : null}

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Card className="rounded-[24px] p-7 sm:p-9">
            <h2 className="font-heading text-2xl font-bold text-text">
              <T id="Ringkasan Proyek" en="Project Overview" />
            </h2>
            <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted">
              {project.description}
            </div>
          </Card>

          <ProjectGallery images={project.images} projectTitle={project.title} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <Card className="rounded-[24px]">
            <h2 className="font-heading text-base font-bold text-text">
              <T id="Tautan Proyek" en="Project Links" />
            </h2>
            {projectLinks.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {projectLinks.map((link) => (
                  <li key={`side-${link.key}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-bg px-4 py-3 transition-colors hover:border-accent"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-text shadow-sm group-hover:text-accent dark:bg-surface">
                          {renderLinkIcon(link.kind, 'h-4 w-4')}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text">
                            {link.label}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {getDisplayHost(link.url)}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                <T
                  id="Belum ada tautan proyek yang ditambahkan."
                  en="No project links have been added yet."
                />
              </p>
            )}
          </Card>

          <Card className="rounded-[24px]">
            <h2 className="font-heading text-base font-bold text-text">
              <T id="Teknologi" en="Technologies" />
            </h2>
            {project.technologies.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map(({ technology }) => (
                  <span
                    key={technology.id}
                    className="rounded-xl border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text"
                  >
                    {technology.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">Belum ada teknologi yang ditautkan.</p>
            )}
          </Card>
        </aside>
      </div>
    </article>
  );
}
