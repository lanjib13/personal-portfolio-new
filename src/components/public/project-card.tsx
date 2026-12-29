import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, Github } from 'lucide-react';
import { T } from '@/components/shared/language-provider';
import { PillCta } from '@/components/ui/pill-cta';
import { isValidHttpUrl } from '@/lib/utils';
import type { Project } from '@/types/api';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const hasThumbnail = isValidHttpUrl(project.thumbnailUrl);
  const quickGithubUrl = isValidHttpUrl(project.githubUrl)
    ? project.githubUrl
    : isValidHttpUrl(project.githubFrontendUrl)
      ? project.githubFrontendUrl
      : isValidHttpUrl(project.githubBackendUrl)
        ? project.githubBackendUrl
        : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-none border border-border bg-[#FAF9F6] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-md dark:bg-surface">
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/8.5] w-full overflow-hidden border-b border-border/70 bg-[#0B0B0D]"
      >
        {hasThumbnail ? (
          <Image
            src={project.thumbnailUrl!}
            alt={project.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 560px"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#0B0B0D] via-[#17171d] to-accent/30 p-7 text-white">
            <span className="font-mono text-xs uppercase tracking-widest text-white/60">
              {project.category || 'Proyek'}
            </span>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {project.title}
            </span>
          </div>
        )}

        {project.category ? (
          <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            {project.category}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <Link href={`/projects/${project.slug}`} className="inline-block">
            <h3 className="font-heading text-xl font-bold tracking-tight text-text transition-colors group-hover:text-accent sm:text-2xl">
              {project.title}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
            {project.summary}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <PillCta
            href={`/projects/${project.slug}`}
            label={<T id="Lihat" en="View" />}
            variant="view"
          />

          <div className="flex items-center gap-2 text-muted">
            {project.technologies.slice(0, 2).map(({ technology }) => (
              <span
                key={technology.id}
                className="hidden rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium sm:inline-block"
              >
                {technology.name}
              </span>
            ))}
            {quickGithubUrl ? (
              <a
                href={quickGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Repositori GitHub untuk ${project.title}`}
                className="rounded-full p-1.5 transition-colors hover:bg-surface hover:text-text"
              >
                <Github className="h-4 w-4" />
              </a>
            ) : null}
            {isValidHttpUrl(project.demoUrl) ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Demo langsung untuk ${project.title}`}
                className="rounded-full p-1.5 transition-colors hover:bg-surface hover:text-text"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
